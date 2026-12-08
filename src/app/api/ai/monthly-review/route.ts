import { NextResponse } from "next/server";
import { z } from "zod";
import { PeriodSchema } from "@/lib/validations/budget";
import { loadMonthlyWorkspaceData } from "@/lib/data/finance-queries";
import { generateMonthlyFinancialReview } from "@/lib/ai/client";
import { createAdminClient } from "@/lib/supabase/admin";
import type { AiMonthlyReportRow } from "@/types/domain";

export const runtime = "nodejs";

const RequestBodySchema = z.object({
  period: PeriodSchema,
  force: z.boolean().optional().default(false),
  modelTier: z.enum(["flash", "pro"]).optional().default("flash"),
});

const MONTHLY_FREE_QUOTA = 3;

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const parsed = RequestBodySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Parameter periode tidak valid.",
      },
      { status: 400 }
    );
  }

  const { period, force, modelTier } = parsed.data;
  const { supabase, user, periodTransactions, summary, aiReport, customBuckets } =
    await loadMonthlyWorkspaceData(period);

  if (periodTransactions.length === 0) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Belum ada transaksi pada periode ini. Catat minimal 1 pemasukan atau pengeluaran sebelum menjalankan analisis AI.",
      },
      { status: 400 }
    );
  }

  // Return cached report without consuming quota if data snapshot has not changed
  if (
    !force &&
    aiReport &&
    aiReport.analysis_result &&
    aiReport.snapshot_hash === summary.snapshotHash
  ) {
    return NextResponse.json({
      ok: true,
      cached: true,
      report: aiReport,
    });
  }

  // REQ-07: Atomic quota reservation BEFORE calling external LLM API
  const { data: reservedCount, error: rpcError } = await supabase.rpc(
    "reserve_ai_report_quota",
    {
      p_period: period,
      p_max_quota: MONTHLY_FREE_QUOTA,
    }
  );

  if (rpcError) {
    return NextResponse.json(
      { ok: false, error: `Gagal memverifikasi kuota AI: ${rpcError.message}` },
      { status: 500 }
    );
  }

  if (typeof reservedCount !== "number" || reservedCount < 0) {
    return NextResponse.json(
      {
        ok: false,
        error: `Kuota analisis AI untuk periode ${period} sudah mencapai batas (${MONTHLY_FREE_QUOTA}/${MONTHLY_FREE_QUOTA}).`,
      },
      { status: 429 }
    );
  }

  try {
    const { result, modelName } = await generateMonthlyFinancialReview(
      summary.aiInputPayload,
      modelTier,
      customBuckets
    );

    const nowIso = new Date().toISOString();
    const { data: updatedReport, error: saveError } = await supabase
      .from("ai_monthly_reports")
      .update({
        snapshot_hash: summary.snapshotHash,
        input_snapshot: summary.aiInputPayload,
        analysis_result: result,
        model_name: modelName,
        generated_at: nowIso,
      })
      .eq("user_id", user.id)
      .eq("period", period)
      .select("*")
      .single<AiMonthlyReportRow>();

    if (saveError) {
      throw new Error(saveError.message);
    }

    return NextResponse.json({
      ok: true,
      cached: false,
      report: updatedReport,
    });
  } catch (err) {
    // Attempt server-only rollback of reserved quota slot on upstream error
    try {
      const admin = createAdminClient();
      await admin.rpc("release_ai_report_quota", {
        p_user_id: user.id,
        p_period: period,
      });
    } catch {
      // Ignore rollback failure if service_role key is omitted in local dev
    }

    const message =
      err instanceof Error
        ? err.message
        : "Gagal menghasilkan analisis AI. Silakan coba beberapa saat lagi.";

    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}

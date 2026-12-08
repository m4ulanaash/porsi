"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  MonthlyBudgetInputSchema,
  PeriodSchema,
  RatioAllocationSchema,
} from "@/lib/validations/budget";
import { allocateIncomeByPercentages, toSafeIntegerIdr } from "@/lib/domain/money";
import type { BucketId, MonthlyBudget, UserSettings } from "@/types/domain";

export interface CustomBucketItem {
  id: string;
  name: string;
  pct: number;
  coreBucket: BucketId;
}

const CustomBucketPlanSchema = z
  .object({
    period: PeriodSchema,
    planned_income: z.number().int().min(0).max(1_000_000_000_000),
    buckets: z
      .array(
        z.object({
          id: z.string().min(1).max(40),
          name: z.string().trim().min(1, "Nama pos tidak boleh kosong.").max(40),
          pct: z.number().int().min(0).max(100),
          coreBucket: z.enum(["needs", "wants", "savings", "emergency"]),
        })
      )
      .min(2, "Minimal harus ada 2 pos alokasi.")
      .max(12, "Maksimal 12 pos alokasi."),
  })
  .superRefine((val, ctx) => {
    const sum = val.buckets.reduce((acc, b) => acc + b.pct, 0);
    if (sum !== 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["buckets"],
        message: `Total persentase semua pos wajib tepat 100% (saat ini ${sum}%, selisih ${
          100 - sum
        }%).`,
      });
    }
  });

export async function saveCustomBucketPlanAction(
  rawInput: unknown
): Promise<BudgetActionResponse> {
  const parsed = CustomBucketPlanSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Konfigurasi pos tidak valid.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Sesi berakhir. Silakan login kembali." };
  }

  const { period, planned_income, buckets } = parsed.data;

  // Roll up custom N-buckets into the 4 core buckets so Dashboard, Readiness & AI stay 100% synced
  const pctTotals: Record<BucketId, number> = {
    needs: 0,
    wants: 0,
    savings: 0,
    emergency: 0,
  };
  for (const b of buckets) {
    pctTotals[b.coreBucket] += b.pct;
  }

  const allocated = allocateIncomeByPercentages(planned_income, {
    needsPct: pctTotals.needs,
    wantsPct: pctTotals.wants,
    savingsPct: pctTotals.savings,
    emergencyPct: pctTotals.emergency,
  });

  const [{ error: budgetErr }, { error: metaErr }, { error: settingsErr }] =
    await Promise.all([
      supabase.from("monthly_budgets").upsert(
        {
          user_id: user.id,
          period,
          planned_income,
          needs_budget: allocated.needs,
          wants_budget: allocated.wants,
          savings_target: allocated.savings,
          emergency_target: allocated.emergency,
        },
        { onConflict: "user_id,period" }
      ),
      supabase.auth.updateUser({
        data: {
          porsi_custom_buckets: buckets,
        },
      }),
      supabase
        .from("user_settings")
        .update({
          default_needs_pct: pctTotals.needs,
          default_wants_pct: pctTotals.wants,
          default_savings_pct: pctTotals.savings,
          default_emergency_pct: pctTotals.emergency,
        })
        .eq("user_id", user.id),
    ]);

  if (budgetErr) {
    return { ok: false, error: budgetErr.message };
  }
  if (metaErr) {
    return { ok: false, error: metaErr.message };
  }
  if (settingsErr) {
    return { ok: false, error: settingsErr.message };
  }

  revalidatePath("/", "layout");
  return {
    ok: true,
    message: `Alokasi ${buckets.length} pos berhasil disimpan untuk periode ${period}.`,
  };
}

export interface BudgetActionResponse {
  ok: boolean;
  error?: string;
  message?: string;
}

export async function upsertMonthlyBudgetAction(
  rawInput: unknown
): Promise<BudgetActionResponse> {
  const parsed = MonthlyBudgetInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data alokasi budget tidak valid.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Sesi berakhir. Silakan login kembali." };
  }

  const { error } = await supabase.from("monthly_budgets").upsert(
    {
      user_id: user.id,
      period: parsed.data.period,
      planned_income: parsed.data.planned_income,
      needs_budget: parsed.data.needs_budget,
      wants_budget: parsed.data.wants_budget,
      savings_target: parsed.data.savings_target,
      emergency_target: parsed.data.emergency_target,
    },
    { onConflict: "user_id,period" }
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return { ok: true, message: "Alokasi budget 4 pos berhasil disimpan." };
}

/**
 * Edge Case #2: Auto-allocates updated/additional monthly income proportionally across the 4 buckets.
 */
export async function autoAllocateIncomeSurplusAction(
  period: string,
  actualIncome: number
): Promise<BudgetActionResponse> {
  const periodCheck = PeriodSchema.safeParse(period);
  if (!periodCheck.success) {
    return { ok: false, error: "Periode bulan tidak valid." };
  }
  const safeIncome = Math.max(0, toSafeIntegerIdr(actualIncome));
  if (safeIncome <= 0) {
    return { ok: false, error: "Belum ada pemasukan untuk dialokasikan." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Sesi berakhir. Silakan login kembali." };
  }

  const [{ data: existingBudget }, { data: settings }] = await Promise.all([
    supabase
      .from("monthly_budgets")
      .select("*")
      .eq("user_id", user.id)
      .eq("period", period)
      .maybeSingle<MonthlyBudget>(),
    supabase
      .from("user_settings")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle<UserSettings>(),
  ]);

  let ratios = {
    needsPct: settings?.default_needs_pct ?? 50,
    wantsPct: settings?.default_wants_pct ?? 20,
    savingsPct: settings?.default_savings_pct ?? 20,
    emergencyPct: settings?.default_emergency_pct ?? 10,
  };

  if (existingBudget && existingBudget.planned_income > 0) {
    const sumExisting =
      toSafeIntegerIdr(existingBudget.needs_budget) +
      toSafeIntegerIdr(existingBudget.wants_budget) +
      toSafeIntegerIdr(existingBudget.savings_target) +
      toSafeIntegerIdr(existingBudget.emergency_target);

    if (sumExisting > 0) {
      const n = Math.round(
        (toSafeIntegerIdr(existingBudget.needs_budget) / sumExisting) * 100
      );
      const w = Math.round(
        (toSafeIntegerIdr(existingBudget.wants_budget) / sumExisting) * 100
      );
      const s = Math.round(
        (toSafeIntegerIdr(existingBudget.savings_target) / sumExisting) * 100
      );
      const e = Math.max(0, 100 - (n + w + s));
      if (n + w + s + e === 100) {
        ratios = { needsPct: n, wantsPct: w, savingsPct: s, emergencyPct: e };
      }
    }
  }

  const allocated = allocateIncomeByPercentages(safeIncome, ratios);

  const { error } = await supabase.from("monthly_budgets").upsert(
    {
      user_id: user.id,
      period,
      planned_income: safeIncome,
      needs_budget: allocated.needs,
      wants_budget: allocated.wants,
      savings_target: allocated.savings,
      emergency_target: allocated.emergency,
    },
    { onConflict: "user_id,period" }
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return {
    ok: true,
    message: "Seluruh pemasukan bulan ini berhasil dialokasikan otomatis ke 4 pos.",
  };
}

const ApplyAiRatioSchema = RatioAllocationSchema.and(
  z.object({
    target_period: PeriodSchema,
    baseline_income: z.number().int().min(0).max(1_000_000_000_000),
    update_default_settings: z.boolean().default(true),
  })
);

export async function applyRecommendedRatioToPeriodAction(
  rawInput: unknown
): Promise<BudgetActionResponse> {
  const parsed = ApplyAiRatioSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Rekomendasi rasio tidak valid.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Sesi berakhir. Silakan login kembali." };
  }

  const {
    target_period,
    baseline_income,
    needs_pct,
    wants_pct,
    savings_pct,
    emergency_pct,
    update_default_settings,
  } = parsed.data;

  const allocated = allocateIncomeByPercentages(baseline_income, {
    needsPct: needs_pct,
    wantsPct: wants_pct,
    savingsPct: savings_pct,
    emergencyPct: emergency_pct,
  });

  const { error: budgetErr } = await supabase.from("monthly_budgets").upsert(
    {
      user_id: user.id,
      period: target_period,
      planned_income: baseline_income,
      needs_budget: allocated.needs,
      wants_budget: allocated.wants,
      savings_target: allocated.savings,
      emergency_target: allocated.emergency,
    },
    { onConflict: "user_id,period" }
  );

  if (budgetErr) {
    return { ok: false, error: budgetErr.message };
  }

  if (update_default_settings) {
    await supabase
      .from("user_settings")
      .update({
        default_needs_pct: needs_pct,
        default_wants_pct: wants_pct,
        default_savings_pct: savings_pct,
        default_emergency_pct: emergency_pct,
      })
      .eq("user_id", user.id);
  }

  revalidatePath("/", "layout");
  return {
    ok: true,
    message: `Saran alokasi ${needs_pct}/${wants_pct}/${savings_pct}/${emergency_pct} berhasil diterapkan ke periode ${target_period}.`,
  };
}

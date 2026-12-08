import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getPeriodDateRange, isValidPeriod } from "@/lib/domain/period";
import { BUCKET_METADATA, toSafeIntegerIdr } from "@/lib/domain/money";
import type { Category, TransactionRecord, TransactionType } from "@/types/domain";

const TYPE_LABEL_ID: Record<TransactionType, string> = {
  income: "Pemasukan",
  expense: "Pengeluaran",
  saving_deposit: "Setor Tabungan",
  saving_withdraw: "Tarik Tabungan",
  emergency_deposit: "Setor Dana Darurat",
  emergency_withdraw: "Tarik Dana Darurat",
};

/**
 * Escapes CSV cells safely according to RFC-4180 and neutralizes CSV spreadsheet formula injection.
 */
function escapeCsvCell(raw: string | number): string {
  if (typeof raw === "number") {
    return String(raw);
  }
  let text = raw.replace(/\r?\n/g, " ").trim();
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  if (/[",]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { ok: false, error: "Tidak terautentikasi." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const period = searchParams.get("period") ?? "all";

  let txQuery = supabase
    .from("transactions")
    .select(
      "id, user_id, type, amount, bucket_id, category_id, transaction_date, note, created_at"
    )
    .eq("user_id", user.id)
    .order("transaction_date", { ascending: false })
    .order("created_at", { ascending: false });

  let filenameSuffix = "semua-periode";
  if (period !== "all" && isValidPeriod(period)) {
    const { startDate, endDate } = getPeriodDateRange(period);
    txQuery = txQuery
      .gte("transaction_date", startDate)
      .lte("transaction_date", endDate);
    filenameSuffix = period;
  }

  const [{ data: categories }, { data: txRows, error: txErr }] =
    await Promise.all([
      supabase
        .from("categories")
        .select("id, name, bucket_id, tx_kind")
        .eq("user_id", user.id),
      txQuery,
    ]);

  if (txErr) {
    return NextResponse.json(
      { ok: false, error: txErr.message },
      { status: 500 }
    );
  }

  const categoryMap = new Map(
    ((categories ?? []) as Pick<Category, "id" | "name">[]).map((c) => [
      c.id,
      c.name,
    ])
  );

  const header = [
    "Tanggal",
    "Tipe",
    "Pos",
    "Kategori",
    "Nominal_IDR",
    "Catatan",
  ].join(",");

  const lines = ((txRows ?? []) as TransactionRecord[]).map((tx) => {
    const posLabel = tx.bucket_id
      ? BUCKET_METADATA[tx.bucket_id]?.name ?? tx.bucket_id
      : "Kas Masuk";
    const catName = categoryMap.get(tx.category_id) ?? "Kategori";
    const amountInt = toSafeIntegerIdr(tx.amount);

    return [
      escapeCsvCell(tx.transaction_date),
      escapeCsvCell(TYPE_LABEL_ID[tx.type] ?? tx.type),
      escapeCsvCell(posLabel),
      escapeCsvCell(catName),
      escapeCsvCell(amountInt),
      escapeCsvCell(tx.note ?? ""),
    ].join(",");
  });

  // UTF-8 BOM ensures Indonesian Microsoft Excel opens columns & UTF-8 cleanly
  const csvWithBom = `\uFEFF${[header, ...lines].join("\r\n")}\r\n`;

  return new NextResponse(csvWithBom, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="porsi-transaksi-${filenameSuffix}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

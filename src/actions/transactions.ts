"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  TransactionInputSchema,
  type TransactionInput,
} from "@/lib/validations/transaction";
import { getAccumulatedBucketBalance } from "@/lib/domain/finance-calculator";
import { formatRupiah, toSafeIntegerIdr } from "@/lib/domain/money";
import type { Category, TransactionRecord } from "@/types/domain";

export interface TransactionActionResponse {
  ok: boolean;
  error?: string;
}

async function verifyCategoryAndWithdrawalBalance(params: {
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string;
  input: TransactionInput;
  excludeTransactionId?: string;
}): Promise<string | null> {
  const { supabase, userId, input, excludeTransactionId } = params;

  const { data: category } = await supabase
    .from("categories")
    .select("id, user_id, bucket_id, tx_kind, is_archived")
    .eq("id", input.category_id)
    .eq("user_id", userId)
    .maybeSingle<Category>();

  if (!category) {
    return "Kategori tidak ditemukan atau bukan milik akun Anda.";
  }

  if (input.type === "income" && category.tx_kind !== "income") {
    return "Pilih kategori pemasukan untuk transaksi uang masuk.";
  }
  if (
    input.type === "expense" &&
    (category.tx_kind !== "expense" || category.bucket_id !== input.bucket_id)
  ) {
    return "Kategori pengeluaran tidak sesuai dengan pos yang dipilih.";
  }
  if (
    (input.type === "saving_deposit" || input.type === "saving_withdraw") &&
    (category.tx_kind !== "transfer" || category.bucket_id !== "savings")
  ) {
    return "Pilih kategori pos Tabungan untuk setoran/penarikan tabungan.";
  }
  if (
    (input.type === "emergency_deposit" || input.type === "emergency_withdraw") &&
    (category.tx_kind !== "transfer" || category.bucket_id !== "emergency")
  ) {
    return "Pilih kategori pos Dana Darurat untuk setoran/penarikan darurat.";
  }

  // REQ-05: Prevent negative accumulated balance on withdrawals
  if (
    input.type === "saving_withdraw" ||
    input.type === "emergency_withdraw"
  ) {
    const targetBucket =
      input.type === "saving_withdraw" ? "savings" : "emergency";
    const relevantTypes =
      targetBucket === "savings"
        ? ["saving_deposit", "saving_withdraw"]
        : ["emergency_deposit", "emergency_withdraw"];

    const { data: historyRows, error: histErr } = await supabase
      .from("transactions")
      .select("id, type, amount, transaction_date")
      .eq("user_id", userId)
      .in("type", relevantTypes);

    if (histErr) {
      return "Gagal memeriksa saldo pos akumulasi.";
    }

    const normalizedRows = ((historyRows ?? []) as Pick<
      TransactionRecord,
      "id" | "type" | "amount" | "transaction_date"
    >[]).map((r) => ({
      ...r,
      amount: toSafeIntegerIdr(r.amount),
    }));

    const available = getAccumulatedBucketBalance(normalizedRows, targetBucket, {
      excludeTransactionId,
    });

    if (input.amount > available) {
      const label = targetBucket === "savings" ? "Tabungan" : "Dana Darurat";
      return `Penarikan melebihi saldo ${label} yang tersedia (maksimal dapat ditarik: ${formatRupiah(
        Math.max(0, available)
      )}).`;
    }
  }

  return null;
}

export async function createTransactionAction(
  rawInput: unknown
): Promise<TransactionActionResponse> {
  const parsed = TransactionInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data transaksi tidak valid.",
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

  const domainError = await verifyCategoryAndWithdrawalBalance({
    supabase,
    userId: user.id,
    input: parsed.data,
  });
  if (domainError) {
    return { ok: false, error: domainError };
  }

  const { error } = await supabase.from("transactions").insert({
    user_id: user.id,
    type: parsed.data.type,
    amount: parsed.data.amount,
    bucket_id: parsed.data.bucket_id,
    category_id: parsed.data.category_id,
    transaction_date: parsed.data.transaction_date,
    note: parsed.data.note,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function updateTransactionAction(
  transactionId: string,
  rawInput: unknown
): Promise<TransactionActionResponse> {
  if (!transactionId) {
    return { ok: false, error: "ID transaksi tidak valid." };
  }

  const parsed = TransactionInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data transaksi tidak valid.",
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

  const domainError = await verifyCategoryAndWithdrawalBalance({
    supabase,
    userId: user.id,
    input: parsed.data,
    excludeTransactionId: transactionId,
  });
  if (domainError) {
    return { ok: false, error: domainError };
  }

  const { error } = await supabase
    .from("transactions")
    .update({
      type: parsed.data.type,
      amount: parsed.data.amount,
      bucket_id: parsed.data.bucket_id,
      category_id: parsed.data.category_id,
      transaction_date: parsed.data.transaction_date,
      note: parsed.data.note,
    })
    .eq("id", transactionId)
    .eq("user_id", user.id);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteTransactionAction(
  transactionId: string
): Promise<TransactionActionResponse> {
  if (!transactionId) {
    return { ok: false, error: "ID transaksi tidak valid." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Sesi berakhir. Silakan login kembali." };
  }

  // Prevent deleting a deposit if doing so would drop accumulated balance below zero
  const { data: targetTx } = await supabase
    .from("transactions")
    .select("id, type, amount, transaction_date")
    .eq("id", transactionId)
    .eq("user_id", user.id)
    .maybeSingle<Pick<TransactionRecord, "id" | "type" | "amount" | "transaction_date">>();

  if (
    targetTx &&
    (targetTx.type === "saving_deposit" || targetTx.type === "emergency_deposit")
  ) {
    const bucket = targetTx.type === "saving_deposit" ? "savings" : "emergency";
    const relevantTypes =
      bucket === "savings"
        ? ["saving_deposit", "saving_withdraw"]
        : ["emergency_deposit", "emergency_withdraw"];

    const { data: historyRows } = await supabase
      .from("transactions")
      .select("id, type, amount, transaction_date")
      .eq("user_id", user.id)
      .in("type", relevantTypes);

    const normalized = ((historyRows ?? []) as Pick<
      TransactionRecord,
      "id" | "type" | "amount" | "transaction_date"
    >[]).map((r) => ({ ...r, amount: toSafeIntegerIdr(r.amount) }));

    const balanceAfterDelete = getAccumulatedBucketBalance(normalized, bucket, {
      excludeTransactionId: transactionId,
    });

    if (balanceAfterDelete < 0) {
      return {
        ok: false,
        error:
          "Setoran ini tidak bisa dihapus karena sebagian saldonya sudah ditarik pada transaksi penarikan.",
      };
    }
  }

  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", transactionId)
    .eq("user_id", user.id);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return { ok: true };
}

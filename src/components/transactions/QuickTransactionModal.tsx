"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Loader2,
  PiggyBank,
  RotateCcw,
  X,
} from "lucide-react";
import {
  createTransactionAction,
  updateTransactionAction,
} from "@/actions/transactions";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { useToast } from "@/components/ui/ToastProvider";
import { BUCKET_METADATA, formatRupiah } from "@/lib/domain/money";
import type {
  BucketId,
  Category,
  TransactionRecord,
  TransactionType,
} from "@/types/domain";

type EntryMode = "expense" | "income" | "deposit" | "withdraw";

function deriveModeFromType(type: TransactionType): EntryMode {
  if (type === "income") return "income";
  if (type === "expense") return "expense";
  if (type === "saving_deposit" || type === "emergency_deposit") return "deposit";
  return "withdraw";
}

export function QuickTransactionModal({
  open,
  onClose,
  categories,
  defaultDate,
  savingsBalance,
  emergencyBalance,
  editingTransaction = null,
}: {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  defaultDate: string;
  savingsBalance: number;
  emergencyBalance: number;
  editingTransaction?: TransactionRecord | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const [mode, setMode] = useState<EntryMode>("expense");
  const [selectedBucket, setSelectedBucket] = useState<BucketId>("needs");
  const [categoryId, setCategoryId] = useState<string>("");
  const [amount, setAmount] = useState<number>(0);
  const [txDate, setTxDate] = useState<string>(defaultDate);
  const [note, setNote] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const activeCategories = useMemo(
    () =>
      categories.filter(
        (c) => !c.is_archived || c.id === editingTransaction?.category_id
      ),
    [categories, editingTransaction?.category_id]
  );

  useEffect(() => {
    if (!open) return;
    setError(null);

    if (editingTransaction) {
      const m = deriveModeFromType(editingTransaction.type);
      setMode(m);
      if (editingTransaction.bucket_id) {
        setSelectedBucket(editingTransaction.bucket_id);
      } else {
        setSelectedBucket("needs");
      }
      setCategoryId(editingTransaction.category_id);
      setAmount(editingTransaction.amount);
      setTxDate(editingTransaction.transaction_date);
      setNote(editingTransaction.note ?? "");
    } else {
      setMode("expense");
      setSelectedBucket("needs");
      setAmount(0);
      setTxDate(defaultDate);
      setNote("");
      const firstNeeds = activeCategories.find(
        (c) => c.tx_kind === "expense" && c.bucket_id === "needs"
      );
      setCategoryId(firstNeeds?.id ?? "");
    }
  }, [open, editingTransaction, defaultDate, activeCategories]);

  const filteredCategories = useMemo(() => {
    if (mode === "income") {
      return activeCategories.filter((c) => c.tx_kind === "income");
    }
    if (mode === "expense") {
      return activeCategories.filter(
        (c) => c.tx_kind === "expense" && c.bucket_id === selectedBucket
      );
    }
    return activeCategories.filter(
      (c) => c.tx_kind === "transfer" && c.bucket_id === selectedBucket
    );
  }, [activeCategories, mode, selectedBucket]);

  useEffect(() => {
    if (!open) return;
    const stillValid = filteredCategories.some((c) => c.id === categoryId);
    if (!stillValid) {
      setCategoryId(filteredCategories[0]?.id ?? "");
    }
  }, [filteredCategories, categoryId, open]);

  if (!open) return null;

  function switchMode(nextMode: EntryMode) {
    setMode(nextMode);
    setError(null);
    if (nextMode === "expense") {
      setSelectedBucket("needs");
    } else if (nextMode === "deposit" || nextMode === "withdraw") {
      setSelectedBucket("savings");
    }
  }

  function resolveTransactionType(): TransactionType {
    if (mode === "income") return "income";
    if (mode === "expense") return "expense";
    if (mode === "deposit") {
      return selectedBucket === "emergency"
        ? "emergency_deposit"
        : "saving_deposit";
    }
    return selectedBucket === "emergency"
      ? "emergency_withdraw"
      : "saving_withdraw";
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (amount <= 0) {
      setError("Masukkan nominal lebih dari Rp0.");
      return;
    }
    if (!categoryId) {
      setError("Pilih salah satu kategori.");
      return;
    }

    const txType = resolveTransactionType();
    const bucketId = txType === "income" ? null : selectedBucket;

    startTransition(async () => {
      const payload = {
        type: txType,
        amount,
        bucket_id: bucketId,
        category_id: categoryId,
        transaction_date: txDate,
        note,
      };
      const res = editingTransaction
        ? await updateTransactionAction(editingTransaction.id, payload)
        : await createTransactionAction(payload);

      if (!res.ok) {
        const msg = res.error ?? "Gagal menyimpan transaksi.";
        setError(msg);
        toast.error(msg);
        return;
      }
      toast.success(
        editingTransaction
          ? "Perubahan transaksi berhasil disimpan!"
          : `Transaksi ${formatRupiah(amount)} berhasil dicatat!`
      );
      onClose();
      router.refresh();
    });
  }

  const maxWithdrawAvailable =
    selectedBucket === "savings" ? savingsBalance : emergencyBalance;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-tx-title"
    >
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="quick-tx-title" className="text-lg font-bold text-brand-ink">
            {editingTransaction ? "Edit Transaksi" : "Catat Transaksi Cepat"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 4 Quick Mode Tabs */}
        <div className="mb-4 grid grid-cols-4 gap-1.5 rounded-xl bg-slate-100 p-1">
          {[
            { id: "expense" as const, label: "Keluar", icon: ArrowUpRight },
            { id: "income" as const, label: "Masuk", icon: ArrowDownLeft },
            { id: "deposit" as const, label: "Setor Pos", icon: PiggyBank },
            { id: "withdraw" as const, label: "Tarik Pos", icon: RotateCcw },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchMode(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition sm:flex-row sm:gap-1.5 ${
                  active
                    ? "bg-white text-brand-indigo shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {error ? (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-xl border border-brand-indigo/30 bg-brand-indigo/10 p-3 text-xs font-semibold text-brand-ink dark:border-brand-cyan/40 dark:bg-brand-indigo/40 dark:text-white"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-indigo dark:text-brand-cyan" />
            <span>{error}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Amount Input */}
          <div>
            <label
              htmlFor="tx-amount"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Nominal (Rupiah)
            </label>
            <CurrencyInput
              id="tx-amount"
              value={amount}
              onChange={setAmount}
              autoFocus
              required
              placeholder="25.000"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[15_000, 25_000, 50_000, 100_000, 500_000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount((prev) => prev + preset)}
                  className="money-nums rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:border-brand-cyan hover:bg-brand-cyan/15-light hover:text-brand-indigo"
                >
                  +{formatRupiah(preset)}
                </button>
              ))}
            </div>
          </div>

          {/* Bucket Selector (when not income) */}
          {mode === "expense" ? (
            <div>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Pos Pengeluaran
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(["needs", "wants"] as const).map((bId) => (
                  <button
                    key={bId}
                    type="button"
                    onClick={() => setSelectedBucket(bId)}
                    className={`rounded-xl border px-3 py-2 text-left transition ${
                      selectedBucket === bId
                        ? "border-brand-indigo bg-brand-indigo/5 ring-1 ring-brand-indigo"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="text-xs font-bold text-brand-ink">
                      {BUCKET_METADATA[bId].name}
                    </div>
                    <div className="line-clamp-1 text-[11px] text-slate-500">
                      {bId === "needs" ? "Wajib & rutin" : "Gaya hidup & fleksibel"}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {mode === "deposit" || mode === "withdraw" ? (
            <div>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                {mode === "deposit"
                  ? "Setor ke Pos Akumulasi (Bukan Pengeluaran Boros)"
                  : "Tarik dari Pos Akumulasi"}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(["savings", "emergency"] as const).map((bId) => {
                  const bal = bId === "savings" ? savingsBalance : emergencyBalance;
                  return (
                    <button
                      key={bId}
                      type="button"
                      onClick={() => setSelectedBucket(bId)}
                      className={`rounded-xl border px-3 py-2 text-left transition ${
                        selectedBucket === bId
                          ? "border-brand-indigo bg-brand-indigo/5 ring-1 ring-brand-indigo"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="text-xs font-bold text-brand-ink">
                        {BUCKET_METADATA[bId].name}
                      </div>
                      <div className="money-nums text-[11px] text-slate-500">
                        Saldo: {formatRupiah(bal)}
                      </div>
                    </button>
                  );
                })}
              </div>
              {mode === "withdraw" ? (
                <p className="money-nums mt-1.5 text-xs text-slate-500">
                  Maksimal saldo tersedia untuk ditarik:{" "}
                  <strong className="text-brand-ink">
                    {formatRupiah(Math.max(0, maxWithdrawAvailable))}
                  </strong>
                </p>
              ) : null}
            </div>
          ) : null}

          {/* Category Chips */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Kategori
            </span>
            {filteredCategories.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                Belum ada kategori aktif untuk pilihan ini. Tambahkan di menu Pengaturan.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {filteredCategories.map((cat) => {
                  const active = categoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryId(cat.id)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "border-brand-indigo bg-brand-indigo text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Date & Note */}
          <div className="grid gap-3 sm:grid-cols-5">
            <div className="sm:col-span-2">
              <label
                htmlFor="tx-date"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                Tanggal
              </label>
              <input
                id="tx-date"
                type="date"
                required
                value={txDate}
                onChange={(e) => setTxDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-brand-ink focus:border-brand-cyan focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="tx-note"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                Catatan Singkat (Opsional)
              </label>
              <input
                id="tx-note"
                type="text"
                maxLength={140}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: Makan siang warteg / kopi susu"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-cyan focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={isPending}
              onClick={onClose}
              className="rounded-full px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="porsi-btn-interactive inline-flex items-center gap-2 rounded-full bg-[#272D73] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#1A1F54] disabled:opacity-60 dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
            >
              <span className={isPending ? "inline-flex" : "hidden"}>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              </span>
              <span>
                {isPending
                  ? "Menyimpan..."
                  : editingTransaction
                    ? "Simpan Perubahan"
                    : "Simpan Transaksi"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

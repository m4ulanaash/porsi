"use client";

import { useMemo, useState, useTransition } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Download,
  Pencil,
  PiggyBank,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { deleteTransactionAction } from "@/actions/transactions";
import { useQuickTransaction } from "@/components/layout/AppShellClient";
import { useToast } from "@/components/ui/ToastProvider";
import { BUCKET_METADATA, formatRupiah } from "@/lib/domain/money";
import type { BucketId, TransactionRecord, TransactionType } from "@/types/domain";

const TYPE_BADGE: Record<
  TransactionType,
  { label: string; className: string; sign: "+" | "-" | "→" | "←" }
> = {
  income: {
    label: "Pemasukan",
    className: "bg-brand-cyan/15 text-brand-cyan",
    sign: "+",
  },
  expense: {
    label: "Pengeluaran",
    className: "bg-brand-ink/10 text-brand-ink",
    sign: "-",
  },
  saving_deposit: {
    label: "Setor Tabungan",
    className: "bg-cyan-100 text-cyan-900",
    sign: "→",
  },
  saving_withdraw: {
    label: "Tarik Tabungan",
    className: "bg-brand-indigo/10 text-brand-indigo",
    sign: "←",
  },
  emergency_deposit: {
    label: "Setor Darurat",
    className: "bg-indigo-100 text-indigo-900",
    sign: "→",
  },
  emergency_withdraw: {
    label: "Tarik Darurat",
    className: "bg-brand-indigo/10 text-brand-indigo",
    sign: "←",
  },
};

export function TransactionsView({
  activePeriod,
  transactions,
}: {
  activePeriod: string;
  transactions: TransactionRecord[];
}) {
  const { openNewTransaction, openEditTransaction } = useQuickTransaction();
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [bucketFilter, setBucketFilter] = useState<"all" | BucketId>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | TransactionType>("all");
  const [actionError, setActionError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (bucketFilter !== "all" && tx.bucket_id !== bucketFilter) {
        return false;
      }
      if (typeFilter !== "all" && tx.type !== typeFilter) {
        return false;
      }
      if (q) {
        const noteMatch = tx.note.toLowerCase().includes(q);
        const catMatch = (tx.category?.name ?? "").toLowerCase().includes(q);
        if (!noteMatch && !catMatch) return false;
      }
      return true;
    });
  }, [transactions, search, bucketFilter, typeFilter]);

  function handleDelete(tx: TransactionRecord) {
    setActionError(null);
    const confirmed = window.confirm(
      `Hapus transaksi "${tx.category?.name ?? tx.type}" sebesar ${formatRupiah(
        tx.amount
      )}?`
    );
    if (!confirmed) return;

    startTransition(async () => {
      const res = await deleteTransactionAction(tx.id);
      if (!res.ok) {
        const msg = res.error ?? "Gagal menghapus transaksi.";
        setActionError(msg);
        toast.error(msg);
      } else {
        toast.success("Transaksi berhasil dihapus.");
      }
    });
  }

  return (
    <div className="space-y-4">
      {/* Filter & Actions Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari catatan atau nama kategori..."
            className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-cyan focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter pos"
            value={bucketFilter}
            onChange={(e) => setBucketFilter(e.target.value as "all" | BucketId)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-brand-cyan focus:outline-none"
          >
            <option value="all">Semua Pos</option>
            <option value="needs">Pos Kebutuhan</option>
            <option value="wants">Pos Keinginan</option>
            <option value="savings">Pos Tabungan</option>
            <option value="emergency">Pos Dana Darurat</option>
          </select>

          <select
            aria-label="Filter tipe transaksi"
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as "all" | TransactionType)
            }
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-brand-cyan focus:outline-none"
          >
            <option value="all">Semua Tipe</option>
            <option value="expense">Pengeluaran</option>
            <option value="income">Pemasukan</option>
            <option value="saving_deposit">Setor Tabungan</option>
            <option value="saving_withdraw">Tarik Tabungan</option>
            <option value="emergency_deposit">Setor Darurat</option>
            <option value="emergency_withdraw">Tarik Darurat</option>
          </select>

          <a
            href={`/api/export/csv?period=${encodeURIComponent(activePeriod)}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/12 bg-[#FFFFFF]/90 px-4 py-2 text-xs font-medium text-[#111827] transition hover:border-[#272D73]/40 dark:border-white/15 dark:bg-[#111827]/80 dark:text-slate-200 dark:hover:border-[#06B6D4]/50"
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </a>

          <button
            type="button"
            onClick={openNewTransaction}
            className="porsi-btn-interactive inline-flex items-center gap-1.5 rounded-full bg-[#272D73] px-4 py-2 text-xs font-medium text-white hover:bg-[#1A1F54] dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
          >
            <Plus className="h-3.5 w-3.5" />
            Transaksi
          </button>
        </div>
      </div>

      {actionError ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-300 bg-red-50 p-3.5 text-xs font-medium text-red-700 dark:border-red-500/40 dark:bg-red-950/60 dark:text-red-200"
        >
          {actionError}
        </div>
      ) : null}

      {/* Transactions List */}
      {filtered.length === 0 ? (
        <div className="card-modern rounded-3xl border-dashed p-10 text-center">
          <p className="text-sm font-semibold text-[#111827] dark:text-white">
            Belum ada transaksi yang cocok di periode ini
          </p>
          <p className="mt-1 text-xs text-black/55 dark:text-slate-400">
            Catat uang masuk, pengeluaran harian, atau setoran tabungan dalam hitungan detik.
          </p>
          <button
            type="button"
            onClick={openNewTransaction}
            className="porsi-btn-interactive mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#272D73] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#1A1F54] dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
          >
            <Plus className="h-4 w-4" />
            Catat Transaksi Pertama
          </button>
        </div>
      ) : (
        <div className="card-modern overflow-hidden rounded-3xl">
          <ul className="divide-y divide-slate-100">
            {filtered.map((tx) => {
              const badge = TYPE_BADGE[tx.type];
              const bucketName = tx.bucket_id
                ? BUCKET_METADATA[tx.bucket_id].name
                : "Kas Masuk";

              return (
                <li
                  key={tx.id}
                  className="flex flex-col gap-2.5 p-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${badge.className}`}
                    >
                      {tx.type === "income" ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : tx.type === "expense" ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : tx.type.endsWith("_deposit") ? (
                        <PiggyBank className="h-4 w-4" />
                      ) : (
                        <RotateCcw className="h-4 w-4" />
                      )}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-bold text-brand-ink">
                          {tx.category?.name ?? "Kategori"}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                          {bucketName}
                        </span>
                      </div>
                      {tx.note ? (
                        <p className="mt-0.5 text-xs text-slate-600">
                          {tx.note}
                        </p>
                      ) : null}
                      <p className="money-nums mt-0.5 text-[11px] text-slate-400">
                        {tx.transaction_date}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span
                      className={`money-nums text-sm font-extrabold sm:text-base ${
                        tx.type === "income"
                          ? "text-brand-cyan"
                          : tx.type === "expense"
                            ? "text-brand-ink"
                            : "text-brand-indigo"
                      }`}
                    >
                      {badge.sign} {formatRupiah(tx.amount)}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => openEditTransaction(tx)}
                        aria-label="Edit transaksi"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-indigo"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(tx)}
                        aria-label="Hapus transaksi"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-brand-ink hover:text-brand-ink"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

import type { Metadata } from "next";
import { loadMonthlyWorkspaceData } from "@/lib/data/finance-queries";
import { PeriodSwitcher } from "@/components/layout/PeriodSwitcher";
import { TransactionsView } from "@/components/transactions/TransactionsView";
import { formatRupiah } from "@/lib/domain/money";

export const metadata: Metadata = {
  title: "Transaksi",
};

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const params = await searchParams;
  const { activePeriod, periodTransactions, summary } =
    await loadMonthlyWorkspaceData(params.period);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-brand-ink">
            Catatan Transaksi
          </h1>
          <p className="money-nums mt-0.5 text-sm text-slate-600">
            {periodTransactions.length} transaksi bulan ini · Masuk{" "}
            <strong className="text-brand-cyan">
              {formatRupiah(summary.incomeTotal)}
            </strong>{" "}
            · Keluar{" "}
            <strong className="text-brand-ink">
              {formatRupiah(summary.expenseTotal)}
            </strong>
          </p>
        </div>
        <PeriodSwitcher activePeriod={activePeriod} />
      </div>

      <TransactionsView
        activePeriod={activePeriod}
        transactions={periodTransactions}
      />
    </div>
  );
}

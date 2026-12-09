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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-medium text-[#0891B2] dark:text-[#22D3EE]">
            Arus Kas Bulanan
          </p>
          <h1
            className="text-3xl font-medium leading-tight text-[#111827] dark:text-white"
            style={{ letterSpacing: "-0.03em" }}
          >
            Catatan Transaksi
          </h1>
          <p className="money-nums mt-1 text-sm text-black/60 dark:text-slate-400">
            {periodTransactions.length} transaksi bulan ini · Masuk{" "}
            <strong className="font-semibold text-[#0891B2] dark:text-[#22D3EE]">
              {formatRupiah(summary.incomeTotal)}
            </strong>{" "}
            · Keluar{" "}
            <strong className="font-semibold text-[#111827] dark:text-white">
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

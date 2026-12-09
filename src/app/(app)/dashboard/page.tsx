import type { Metadata } from "next";
import { loadMonthlyWorkspaceData } from "@/lib/data/finance-queries";
import { PeriodSwitcher } from "@/components/layout/PeriodSwitcher";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const params = await searchParams;
  const { activePeriod, summary, periodTransactions, customBuckets } =
    await loadMonthlyWorkspaceData(params.period);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-medium text-[#0891B2] dark:text-[#22D3EE]">
            Dashboard Keuangan
          </p>
          <h1
            className="text-3xl font-medium leading-tight text-[#111827] dark:text-white"
            style={{ letterSpacing: "-0.03em" }}
          >
            Ringkasan Porsi Bulanan
          </h1>
          <p className="mt-1 text-sm text-black/60 dark:text-slate-400">
            Pantau sisa jatah {customBuckets.length} pos aktif, progres Dana Darurat, dan kesiapan investasi Anda secara real-time.
          </p>
        </div>
        <PeriodSwitcher activePeriod={activePeriod} />
      </div>

      <DashboardOverview
        summary={summary}
        recentTransactions={periodTransactions}
        customBuckets={customBuckets}
      />
    </div>
  );
}

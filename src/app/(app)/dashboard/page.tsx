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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-brand-ink">
            Ringkasan Porsi Bulanan
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Pantau sisa jatah {customBuckets.length} pos, progres Dana Darurat, dan kesiapan investasi Anda secara real-time.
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

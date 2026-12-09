import type { Metadata } from "next";
import { loadMonthlyWorkspaceData } from "@/lib/data/finance-queries";
import { PeriodSwitcher } from "@/components/layout/PeriodSwitcher";
import { BudgetAllocationForm } from "@/components/budget/BudgetAllocationForm";
import type { CustomBucketItem } from "@/actions/budgets";

export const metadata: Metadata = {
  title: "Alokasi Pos Budget",
};

export default async function BudgetPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const params = await searchParams;
  const { user, activePeriod, settings, monthlyBudget, summary } =
    await loadMonthlyWorkspaceData(params.period);

  const savedCustomBuckets = Array.isArray(
    user.user_metadata?.porsi_custom_buckets
  )
    ? (user.user_metadata.porsi_custom_buckets as CustomBucketItem[])
    : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-medium text-[#0891B2] dark:text-[#22D3EE]">
            Pos Fleksibel
          </p>
          <h1
            className="text-3xl font-medium leading-tight text-[#111827] dark:text-white"
            style={{ letterSpacing: "-0.03em" }}
          >
            Alokasi Pos Budget
          </h1>
          <p className="mt-1 text-sm text-black/60 dark:text-slate-400">
            Pilih preset 3, 4, 5, atau 6 pos — atau tambah &amp; atur jumlah pos bebas sesuai gaya keuangan Anda.
          </p>
        </div>
        <PeriodSwitcher activePeriod={activePeriod} />
      </div>

      <BudgetAllocationForm
        period={activePeriod}
        settings={settings}
        existingBudget={monthlyBudget}
        actualIncomeMonth={summary.incomeTotal}
        initialCustomBuckets={savedCustomBuckets}
      />
    </div>
  );
}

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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-brand-ink">
            Alokasi Budget Pos Bulanan
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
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

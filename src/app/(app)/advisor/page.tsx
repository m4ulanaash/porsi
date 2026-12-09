import type { Metadata } from "next";
import { loadMonthlyWorkspaceData } from "@/lib/data/finance-queries";
import { PeriodSwitcher } from "@/components/layout/PeriodSwitcher";
import { MonthlyAdvisorView } from "@/components/advisor/MonthlyAdvisorView";
import type { AiMonthlyReportRow } from "@/types/domain";

export const metadata: Metadata = {
  title: "Rekap & AI Monthly Advisor",
};

export default async function AdvisorPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const params = await searchParams;
  const {
    supabase,
    user,
    activePeriod,
    periodTransactions,
    summary,
    aiReport,
    customBuckets,
  } = await loadMonthlyWorkspaceData(params.period);

  const { data: historyRows } = await supabase
    .from("ai_monthly_reports")
    .select("period, generated_at, analysis_result, generation_count")
    .eq("user_id", user.id)
    .neq("period", activePeriod)
    .not("analysis_result", "is", null)
    .order("period", { ascending: false })
    .limit(6);

  const pastReports = (historyRows ?? []) as Array<
    Pick<
      AiMonthlyReportRow,
      "period" | "generated_at" | "analysis_result" | "generation_count"
    >
  >;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-medium text-[#0891B2] dark:text-[#22D3EE]">
            Gemini AI Monthly Advisor
          </p>
          <h1
            className="text-3xl font-medium leading-tight text-[#111827] dark:text-white"
            style={{ letterSpacing: "-0.03em" }}
          >
            Rekap Bulanan &amp; AI Advisor
          </h1>
          <p className="mt-1 text-sm text-black/60 dark:text-slate-400">
            Evaluasi pengeluaran per pos, top 5 kategori terbesar, serta saran spesifik dari Gemini AI.
          </p>
        </div>
        <PeriodSwitcher activePeriod={activePeriod} />
      </div>

      <MonthlyAdvisorView
        summary={summary}
        initialReport={aiReport}
        hasTransactions={periodTransactions.length > 0}
        pastReports={pastReports}
        customBuckets={customBuckets}
      />
    </div>
  );
}

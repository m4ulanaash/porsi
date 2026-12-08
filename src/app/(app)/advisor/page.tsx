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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-brand-ink">
            Rekap Bulanan &amp; AI Advisor
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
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

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  History,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  applyRecommendedRatioToPeriodAction,
  type CustomBucketItem,
} from "@/actions/budgets";
import { useToast } from "@/components/ui/ToastProvider";
import { BUCKET_METADATA, formatRupiah } from "@/lib/domain/money";
import { formatPeriodLabelId, getNextPeriod } from "@/lib/domain/period";
import type {
  AiMonthlyReportRow,
  MonthlyFinancialSummary,
} from "@/types/domain";

const MONTHLY_QUOTA_MAX = 3;

const VERDICT_STYLE: Record<string, string> = {
  aman: "bg-brand-cyan/15 text-brand-cyan",
  tercapai: "bg-brand-cyan/15 text-brand-cyan",
  waspada: "bg-brand-indigo/10 text-brand-indigo",
  kurang_setoran: "bg-brand-indigo/10 text-brand-indigo",
  jebol: "bg-brand-ink/10 text-brand-ink",
};

export function MonthlyAdvisorView({
  summary,
  initialReport,
  hasTransactions,
  pastReports,
  customBuckets,
}: {
  summary: MonthlyFinancialSummary;
  initialReport: AiMonthlyReportRow | null;
  hasTransactions: boolean;
  pastReports: Array<
    Pick<
      AiMonthlyReportRow,
      "period" | "generated_at" | "analysis_result" | "generation_count"
    >
  >;
  customBuckets: CustomBucketItem[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [report, setReport] = useState<AiMonthlyReportRow | null>(initialReport);
  const [modelTier, setModelTier] = useState<"flash" | "pro">("flash");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ratioMessage, setRatioMessage] = useState<string | null>(null);
  const [isApplyingRatio, startRatioTransition] = useTransition();

  const usedCount = report?.generation_count ?? 0;
  const remainingQuota = Math.max(0, MONTHLY_QUOTA_MAX - usedCount);
  const analysis = report?.analysis_result ?? null;

  // REQ-08: Stale detection comparing live SHA-256 snapshotHash vs saved report's snapshot_hash
  const isStale = Boolean(
    analysis &&
      report?.snapshot_hash &&
      report.snapshot_hash !== summary.snapshotHash
  );

  const nextPeriod = getNextPeriod(summary.period);

  async function handleGenerate(forceRegenerate = false) {
    setError(null);
    setRatioMessage(null);
    setIsGenerating(true);

    try {
      const response = await fetch("/api/ai/monthly-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          period: summary.period,
          force: forceRegenerate,
          modelTier,
        }),
      });
      const json = (await response.json()) as {
        ok: boolean;
        error?: string;
        report?: AiMonthlyReportRow;
      };

      if (!response.ok || !json.ok || !json.report) {
        const msg = json.error ?? "Gagal menghasilkan analisis AI.";
        setError(msg);
        toast.error(msg);
      } else {
        setReport(json.report);
        toast.success("Analisis AI bulanan berhasil dibuat!");
        router.refresh();
      }
    } catch {
      const msg = "Koneksi terputus saat memanggil AI Advisor. Coba lagi.";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsGenerating(false);
    }
  }

  function handleApplyRecommendation() {
    if (!analysis) return;
    setError(null);
    setRatioMessage(null);
    const rec = analysis.next_month_allocation_recommendation;

    startRatioTransition(async () => {
      const res = await applyRecommendedRatioToPeriodAction({
        target_period: nextPeriod,
        baseline_income:
          summary.incomeTotal > 0 ? summary.incomeTotal : summary.plannedIncome,
        needs_pct: rec.needs_pct,
        wants_pct: rec.wants_pct,
        savings_pct: rec.savings_pct,
        emergency_pct: rec.emergency_pct,
        update_default_settings: true,
      });

      if (!res.ok) {
        const msg = res.error ?? "Gagal menerapkan rekomendasi rasio.";
        setError(msg);
        toast.error(msg);
      } else {
        const msg =
          res.message ??
          `Rekomendasi berhasil diterapkan untuk ${formatPeriodLabelId(
            nextPeriod
          )}.`;
        setRatioMessage(msg);
        toast.success(msg);
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Visual Charts Section: 4 Pos Comparison & Top 5 Expense Categories */}
      <section className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-7">
          <h2 className="text-base font-bold text-brand-ink">
            Realisasi vs Target {customBuckets.length} Pos ({formatPeriodLabelId(summary.period)})
          </h2>
          <p className="text-xs text-slate-500">
            Perbandingan rencana alokasi dengan transaksi aktual sesuai pos aktif Anda
          </p>

          <div className="mt-4 space-y-4">
            {customBuckets.map((cb) => {
              const core = summary.buckets[cb.coreBucket];
              const plannedBase =
                summary.plannedIncome > 0
                  ? summary.plannedIncome
                  : summary.incomeTotal;
              const planned = Math.floor((plannedBase * cb.pct) / 100);
              const sameCorePctSum = customBuckets
                .filter((x) => x.coreBucket === cb.coreBucket)
                .reduce((acc, x) => acc + x.pct, 0);
              const shareFactor =
                sameCorePctSum > 0 ? cb.pct / sameCorePctSum : 1;
              const actual = Math.round(core.actual * shareFactor);
              const maxRef = Math.max(planned, actual, 1);
              const plannedWidth = Math.round((planned / maxRef) * 100);
              const actualWidth = Math.round((actual / maxRef) * 100);

              return (
                <div key={cb.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-brand-ink">
                      {cb.name}{" "}
                      <span className="money-nums font-semibold text-brand-cyan-dark">
                        ({cb.pct}%)
                      </span>
                    </span>
                    <span className="money-nums text-slate-600">
                      Aktual{" "}
                      <strong className="text-brand-ink">
                        {formatRupiah(actual)}
                      </strong>{" "}
                      / Target {formatRupiah(planned)}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-slate-300"
                        style={{ width: `${plannedWidth}%` }}
                      />
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          core.tone === "danger"
                            ? "bg-brand-ink"
                            : core.tone === "warning"
                              ? "bg-brand-indigo"
                              : "bg-brand-cyan"
                        }`}
                        style={{ width: `${actualWidth}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {summary.previousMonthComparison ? (
            <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
              <div>
                <span className="text-slate-500">Total Keluar vs Bln Lalu</span>
                <div className="money-nums font-bold text-brand-ink">
                  {(summary.previousMonthComparison.expense_delta_pct ?? 0) > 0
                    ? "+"
                    : ""}
                  {summary.previousMonthComparison.expense_delta_pct ?? 0}%
                </div>
              </div>
              <div>
                <span className="text-slate-500">Kebutuhan vs Bln Lalu</span>
                <div className="money-nums font-bold text-brand-ink">
                  {(summary.previousMonthComparison.needs_delta_pct ?? 0) > 0
                    ? "+"
                    : ""}
                  {summary.previousMonthComparison.needs_delta_pct ?? 0}%
                </div>
              </div>
              <div>
                <span className="text-slate-500">Keinginan vs Bln Lalu</span>
                <div className="money-nums font-bold text-brand-ink">
                  {(summary.previousMonthComparison.wants_delta_pct ?? 0) > 0
                    ? "+"
                    : ""}
                  {summary.previousMonthComparison.wants_delta_pct ?? 0}%
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
              Ini adalah periode tanpa histori transaksi bulan sebelumnya — perbandingan antar-bulan akan aktif otomatis mulai bulan kedua.
            </p>
          )}
        </div>

        {/* Top 5 Expense Categories */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5">
          <h2 className="text-base font-bold text-brand-ink">
            Top 5 Kategori Pengeluaran
          </h2>
          <p className="text-xs text-slate-500">
            Sumber pengeluaran konsumtif terbesar bulan ini
          </p>

          {summary.topExpenseCategories.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              Belum ada pengeluaran konsumtif tercatat di bulan ini.
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {summary.topExpenseCategories.map((cat, idx) => (
                <li key={cat.categoryId} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="truncate pr-2">
                      <span className="mr-1.5 font-extrabold text-brand-indigo">
                        #{idx + 1}
                      </span>
                      <span className="font-bold text-brand-ink">
                        {cat.category}
                      </span>
                      <span className="ml-1.5 text-[11px] text-slate-400">
                        ({cat.txCount}x · {BUCKET_METADATA[cat.bucket].name})
                      </span>
                    </div>
                    <span className="money-nums shrink-0 font-bold text-brand-ink">
                      {formatRupiah(cat.total)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          cat.bucket === "wants"
                            ? "bg-brand-indigo"
                            : "bg-brand-indigo"
                        }`}
                        style={{
                          width: `${Math.min(100, cat.shareOfExpensePct)}%`,
                        }}
                      />
                    </div>
                    <span className="money-nums w-11 text-right text-[11px] font-semibold text-slate-500">
                      {cat.shareOfExpensePct}%
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* AI Monthly Advisor Header & Trigger */}
      <section className="rounded-2xl border border-brand-indigo/15 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-indigo px-3 py-1 text-xs font-semibold text-white">
                <Sparkles className="h-3.5 w-3.5 text-brand-cyan" />
                Gemini AI Monthly Advisor
              </span>
              <span className="money-nums rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-700">
                Sisa Kuota Bulan Ini: {remainingQuota}/{MONTHLY_QUOTA_MAX}
              </span>
            </div>
            <h2 className="mt-2 text-xl font-extrabold text-brand-ink">
              Evaluasi Akhir Bulan &amp; Rencana Perbaikan
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Semua angka dihitung di server terlebih dahulu (tanpa mengirim nama/email pribadi ke AI) agar akurat dan bebas salah hitung.
            </p>
          </div>

          <div className="flex flex-col items-stretch gap-2 sm:items-end">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => setModelTier("flash")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  modelTier === "flash"
                    ? "bg-white text-brand-indigo shadow-2xs"
                    : "text-slate-600 hover:text-brand-ink"
                }`}
              >
                Flash · Cepat
              </button>
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => setModelTier("pro")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  modelTier === "pro"
                    ? "bg-white text-brand-indigo shadow-2xs"
                    : "text-slate-600 hover:text-brand-ink"
                }`}
              >
                Pro · Mendalam
              </button>
            </div>

            <button
              type="button"
              disabled={
                isGenerating ||
                !hasTransactions ||
                (Boolean(analysis) && !isStale && remainingQuota === 0) ||
                (!analysis && remainingQuota === 0)
              }
              onClick={() => handleGenerate(Boolean(analysis))}
              className="porsi-btn-interactive inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#272D73] px-6 py-3 text-sm font-medium text-white hover:bg-[#1A1F54] disabled:opacity-50 dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
            >
              <span className={isGenerating ? "inline-flex" : "hidden"}>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              </span>
              <span className={!isGenerating && Boolean(analysis) ? "inline-flex" : "hidden"}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className={!isGenerating && !analysis ? "inline-flex" : "hidden"}>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                {isGenerating
                  ? "Menganalisis Data..."
                  : analysis
                    ? `Analisis Ulang (${remainingQuota} kuota tersisa)`
                    : "Generate Analisis AI"}
              </span>
            </button>
          </div>
        </div>

        {/* REQ-08 Stale Data Warning */}
        {isStale ? (
          <div className="mt-4 flex flex-col justify-between gap-2 rounded-xl border border-brand-indigo bg-brand-indigo p-3.5 text-xs text-brand-indigo sm:flex-row sm:items-center">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-brand-indigo" />
              <span>
                <strong>Data berubah sejak analisis terakhir dibuat.</strong>{" "}
                Ada transaksi atau target budget yang ditambah/diedit/dihapus. Klik{" "}
                <strong>Analisis Ulang</strong> bila ingin memperbarui evaluasi.
              </span>
            </div>
          </div>
        ) : null}

        {!hasTransactions ? (
          <p className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
            Catat minimal 1 transaksi pada bulan ini terlebih dahulu agar tombol{" "}
            <strong>Generate Analisis AI</strong> aktif.
          </p>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-brand-ink bg-brand-ink p-3.5 text-xs font-medium text-brand-ink"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-ink" />
            <span>{error}</span>
          </div>
        ) : null}

        {ratioMessage ? (
          <div
            role="status"
            className="mt-4 flex items-start gap-2 rounded-xl border border-brand-cyan bg-brand-cyan/15 p-3.5 text-xs font-semibold text-brand-cyan"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-cyan" />
            <span>{ratioMessage}</span>
          </div>
        ) : null}

        {/* Rendered AI Analysis Result */}
        {analysis ? (
          <div className="mt-6 space-y-6 border-t border-slate-100 pt-6">
            {/* 1. Health Score + Executive Summary */}
            <div className="flex flex-col gap-4 rounded-2xl bg-slate-50 p-5 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl bg-brand-indigo text-white shadow-xs">
                <span className="money-nums text-2xl font-extrabold text-brand-cyan">
                  {analysis.health_score}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-200">
                  / 100
                </span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-brand-indigo/10 px-2.5 py-0.5 text-xs font-extrabold text-brand-indigo">
                    {analysis.health_label}
                  </span>
                  {report?.generated_at ? (
                    <span className="text-[11px] text-slate-400">
                      Model: {report.model_name ?? "Gemini"} ·{" "}
                      {new Date(report.generated_at).toLocaleString("id-ID")}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-brand-ink">
                  {analysis.executive_summary}
                </p>
              </div>
            </div>

            {/* 2. Evaluasi Pos Aktif */}
            <div>
              <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-slate-500">
                Evaluasi {customBuckets.length} Pos Alokasi
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {customBuckets.map((cb) => {
                  const ev = analysis.bucket_evaluations.find(
                    (item) => item.bucket_id === cb.coreBucket
                  );
                  if (!ev) return null;
                  return (
                    <div
                      key={cb.id}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-brand-ink">
                          {cb.name}{" "}
                          <span className="money-nums text-xs font-semibold text-brand-cyan-dark">
                            ({cb.pct}%)
                          </span>
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                            VERDICT_STYLE[ev.verdict] ??
                            "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {ev.verdict.replace("_", " ")}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        {ev.insight}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. Temuan Pola & Kebocoran */}
            <div>
              <h3 className="mb-2.5 text-sm font-extrabold uppercase tracking-wide text-slate-500">
                Temuan Pola &amp; Kebocoran Bulan Ini
              </h3>
              <ul className="space-y-2">
                {analysis.spending_patterns.map((pattern, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700"
                  >
                    <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-brand-cyan/15-dark" />
                    <span>{pattern}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 4. 3-5 Saran Konkret Terukur */}
            <div>
              <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-slate-500">
                Langkah Perbaikan Konkret Bulan Depan
              </h3>
              <div className="grid gap-3">
                {analysis.action_items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="text-sm font-bold text-brand-ink">
                        {idx + 1}. {item.title}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {item.concrete_step}
                      </p>
                    </div>
                    {item.estimated_monthly_impact_idr > 0 ? (
                      <span className="money-nums shrink-0 self-start rounded-xl bg-brand-cyan/15 px-3 py-1.5 text-xs font-extrabold text-brand-cyan sm:self-center">
                        Potensi dampak:{" "}
                        {formatRupiah(item.estimated_monthly_impact_idr)}/bln
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            {/* 5. Panduan Kesiapan Investasi + 6. Rekomendasi Alokasi Bulan Depan */}
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 p-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-brand-ink">
                  <TrendingUp className="h-4 w-4 text-brand-cyan-dark" />
                  Panduan Kesiapan Investasi AI
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  {analysis.investment_guidance.readiness_summary}
                </p>
                <p className="mt-2 rounded-xl bg-brand-cyan/15-light p-3 text-xs leading-relaxed text-slate-800">
                  {analysis.investment_guidance.recommended_allocation_note}
                </p>
                <p className="mt-2 flex items-start gap-1.5 text-[11px] text-slate-500">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>{analysis.investment_guidance.caution_note}</span>
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-brand-indigo/20 bg-brand-indigo/4 p-5">
                <div>
                  <h3 className="text-sm font-bold text-brand-ink">
                    Saran Porsi Bulan Depan ({formatPeriodLabelId(nextPeriod)})
                  </h3>
                  <div
                    className={`money-nums mt-3 grid gap-2 text-center ${
                      customBuckets.length <= 3
                        ? "grid-cols-3"
                        : customBuckets.length === 4
                          ? "grid-cols-4"
                          : "grid-cols-2 sm:grid-cols-3"
                    }`}
                  >
                    {customBuckets.map((cb) => {
                      const rec = analysis.next_month_allocation_recommendation;
                      const coreRecPct =
                        cb.coreBucket === "needs"
                          ? rec.needs_pct
                          : cb.coreBucket === "wants"
                            ? rec.wants_pct
                            : cb.coreBucket === "savings"
                              ? rec.savings_pct
                              : rec.emergency_pct;
                      const sameCorePctSum = customBuckets
                        .filter((x) => x.coreBucket === cb.coreBucket)
                        .reduce((acc, x) => acc + x.pct, 0);
                      const recVal =
                        sameCorePctSum > 0
                          ? Math.round((coreRecPct * cb.pct) / sameCorePctSum)
                          : coreRecPct;

                      return (
                        <div
                          key={cb.id}
                          className="rounded-xl bg-white p-2.5 shadow-2xs"
                        >
                          <div className="text-base font-extrabold text-brand-indigo">
                            {recVal}%
                          </div>
                          <div className="truncate text-[11px] text-slate-500">
                            {cb.name}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-700">
                    {analysis.next_month_allocation_recommendation.rationale}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isApplyingRatio}
                  onClick={handleApplyRecommendation}
                  className="porsi-btn-interactive mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#272D73] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#1A1F54] disabled:opacity-60 dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
                >
                  <span className={isApplyingRatio ? "inline-flex" : "hidden"}>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  </span>
                  <span>
                    {isApplyingRatio
                      ? "Menerapkan..."
                      : `Terapkan Rasio Ini ke ${formatPeriodLabelId(nextPeriod)}`}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* Historical AI Reports Archive */}
      {pastReports.length > 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="flex items-center gap-2 text-sm font-bold text-brand-ink">
            <History className="h-4 w-4 text-brand-cyan-dark" />
            Arsip Evaluasi AI Bulan Lainnya
          </h3>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {pastReports.map((item) => (
              <Link
                key={item.period}
                href={`/advisor?period=${encodeURIComponent(item.period)}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 transition hover:border-brand-indigo"
              >
                <div>
                  <div className="text-sm font-bold text-brand-ink">
                    {formatPeriodLabelId(item.period)}
                  </div>
                  <div className="text-xs text-slate-500">
                    {item.analysis_result?.health_label ?? "Tersimpan"}
                  </div>
                </div>
                {item.analysis_result ? (
                  <span className="money-nums rounded-xl bg-brand-indigo/10 px-2.5 py-1 text-sm font-extrabold text-brand-indigo">
                    {item.analysis_result.health_score}/100
                  </span>
                ) : null}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

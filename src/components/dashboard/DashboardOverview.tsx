"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Coffee,
  Home,
  Loader2,
  PiggyBank,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  autoAllocateIncomeSurplusAction,
  type CustomBucketItem,
} from "@/actions/budgets";
import { useQuickTransaction } from "@/components/layout/AppShellClient";
import { useToast } from "@/components/ui/ToastProvider";
import { formatRupiah } from "@/lib/domain/money";
import type {
  BucketId,
  MonthlyFinancialSummary,
  TransactionRecord,
} from "@/types/domain";

/**
 * Strict 3-Color Palette (Neutral Slate/White + Midnight Indigo/Ink + Electric Cyan).
 * Status tiers are differentiated by luminance, fill weight, and labels — zero rainbow clutter.
 */
const TONE_CLASSES = {
  safe: {
    bar: "bg-brand-cyan/15",
    badge: "bg-brand-cyan/15-light text-brand-cyan-dark ring-1 ring-brand-cyan/30",
  },
  warning: {
    bar: "bg-brand-indigo",
    badge: "bg-brand-indigo/10 text-brand-indigo ring-1 ring-brand-indigo/20",
  },
  danger: {
    bar: "bg-brand-ink",
    badge: "bg-brand-ink text-white",
  },
};

const BUCKET_ICON: Record<BucketId, typeof Home> = {
  needs: Home,
  wants: Coffee,
  savings: PiggyBank,
  emergency: ShieldCheck,
};

const RISK_LABEL = {
  conservative: "Konservatif",
  moderate: "Moderat",
  aggressive: "Agresif",
};

export function DashboardOverview({
  summary,
  recentTransactions,
  customBuckets,
}: {
  summary: MonthlyFinancialSummary;
  recentTransactions: TransactionRecord[];
  customBuckets: CustomBucketItem[];
}) {
  const { openNewTransaction } = useQuickTransaction();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  function handleAutoAllocate() {
    setBannerMessage(null);
    startTransition(async () => {
      const res = await autoAllocateIncomeSurplusAction(
        summary.period,
        summary.incomeTotal
      );
      if (res.ok) {
        const msg =
          res.message ?? "Surplus pemasukan berhasil dialokasikan otomatis!";
        setBannerMessage(msg);
        toast.success(msg);
      } else {
        toast.error(res.error ?? "Gagal mengalokasikan surplus pemasukan.");
      }
    });
  }

  const readiness = summary.investmentReadiness;
  const totalAccumulatedAssets =
    summary.accumulatedSavingsBalance + summary.accumulatedEmergencyBalance;

  const readinessStepIndex =
    readiness.level === "active_ready"
      ? 3
      : readiness.level === "gradual_ready"
        ? 2
        : 1;

  return (
    <div className="space-y-7">
      {/* Unbudgeted Mid-Month Income Surplus Banner */}
      {summary.unbudgetedIncomeSurplus > 0 ? (
        <div className="card-modern flex flex-col justify-between gap-3 rounded-2xl border-brand-cyan/40 bg-brand-cyan/15-light/70 p-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold text-brand-indigo">
              Ada pemasukan tambahan{" "}
              <span className="money-nums text-brand-cyan-dark">
                +{formatRupiah(summary.unbudgetedIncomeSurplus)}
              </span>{" "}
              di atas rencana awal
            </p>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              Bagikan otomatis ke {customBuckets.length} pos aktif sesuai rasio agar target tabungan &amp; batas belanja tetap sinkron.
            </p>
          </div>
          <button
            type="button"
            disabled={isPending}
            onClick={handleAutoAllocate}
            className="porsi-btn-interactive inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#272D73] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#1A1F54] disabled:opacity-60 dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
          >
            {isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : null}
            Alokasikan Otomatis
          </button>
        </div>
      ) : null}

      {bannerMessage ? (
        <div className="flex items-center gap-2 rounded-xl border border-brand-cyan/30 bg-brand-cyan/15-light p-3 text-xs font-semibold text-brand-indigo">
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-brand-cyan-dark"
            aria-hidden="true"
          />
          <span>{bannerMessage}</span>
        </div>
      ) : null}

      {/* Hero Bento Cashflow & Assets Strip */}
      <section
        aria-label="Ringkasan kas bulan ini"
        className="grid gap-4 lg:grid-cols-12"
      >
        {/* Main Hero Card (Continuous Flowing 3-Color Gradient) */}
        <div className="hero-animated-gradient relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-brand-indigo/20 lg:col-span-5">
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-brand-cyan/20 blur-2xl" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-brand-cyan ring-1 ring-white/15">
                <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                Sisa Kas Bebas Dompet
              </span>
              <span className="text-[11px] font-medium text-slate-300">
                Periode {summary.period}
              </span>
            </div>

            <p className="money-nums mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {formatRupiah(summary.unallocatedFreeCash)}
            </p>
            <p className="mt-1 text-xs text-slate-300">
              Sisa kas setelah pengeluaran konsumtif &amp; setoran {customBuckets.length} pos
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
              <div>
                <p className="text-[11px] text-slate-300">Total Tabungan</p>
                <p className="money-nums mt-0.5 text-sm font-bold text-white">
                  {formatRupiah(summary.accumulatedSavingsBalance)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-300">Dana Darurat</p>
                <p className="money-nums mt-0.5 text-sm font-bold text-brand-cyan">
                  {formatRupiah(summary.accumulatedEmergencyBalance)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Crisp Metric Cards (Strict 3-Color System) */}
        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
          <div className="card-modern flex flex-col justify-between rounded-2xl p-5 transition duration-200 hover:border-brand-cyan/50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Pemasukan
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-cyan/15-light text-brand-cyan-dark">
                <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-4">
              <p className="money-nums text-xl font-extrabold text-brand-ink sm:text-2xl">
                {formatRupiah(summary.incomeTotal)}
              </p>
              <p className="money-nums mt-1 text-[11px] text-slate-500">
                Rencana {formatRupiah(summary.plannedIncome)}
              </p>
            </div>
          </div>

          <div className="card-modern flex flex-col justify-between rounded-2xl p-5 transition duration-200 hover:border-brand-indigo/40">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Pengeluaran
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-indigo/8 text-brand-indigo">
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-4">
              <p className="money-nums text-xl font-extrabold text-brand-ink sm:text-2xl">
                {formatRupiah(summary.expenseTotal)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Kebutuhan + Keinginan
              </p>
            </div>
          </div>

          <div className="card-modern flex flex-col justify-between rounded-2xl p-5 transition duration-200 hover:border-brand-cyan/50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Total Aset Pos
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-indigo text-brand-cyan">
                <PiggyBank className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-4">
              <p className="money-nums text-xl font-extrabold text-brand-indigo sm:text-2xl">
                {formatRupiah(totalAccumulatedAssets)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Akumulasi lintas bulan
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic N-Pos Progress Grid */}
      <section aria-label="Status Pos Alokasi Bulanan" className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-brand-ink">
              Status {customBuckets.length} Pos Bulan Ini
            </h2>
            <p className="text-xs text-slate-500">
              Otomatis sinkron dengan konfigurasi pos yang Anda atur di menu Pos Budget
            </p>
          </div>
          <Link
            href={`/budget?period=${encodeURIComponent(summary.period)}`}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-brand-indigo shadow-2xs transition duration-200 hover:border-brand-indigo"
          >
            Atur Porsi
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {customBuckets.map((cb) => {
            const coreSummary = summary.buckets[cb.coreBucket];
            const tone = TONE_CLASSES[coreSummary.tone];
            const Icon = BUCKET_ICON[cb.coreBucket];
            const plannedBase =
              summary.plannedIncome > 0
                ? summary.plannedIncome
                : summary.incomeTotal;
            const customPlanned = Math.floor((plannedBase * cb.pct) / 100);
            const sameCorePctSum = customBuckets
              .filter((x) => x.coreBucket === cb.coreBucket)
              .reduce((acc, x) => acc + x.pct, 0);
            const shareFactor =
              sameCorePctSum > 0 ? cb.pct / sameCorePctSum : 1;
            const customActual = Math.round(coreSummary.actual * shareFactor);
            const customRemaining = customPlanned - customActual;
            const customPctUsed =
              customPlanned > 0
                ? Number(((customActual / customPlanned) * 100).toFixed(1))
                : coreSummary.percentage;
            const clampedBarWidth = Math.min(100, Math.max(0, customPctUsed));

            return (
              <div
                key={cb.id}
                className="card-modern rounded-2xl p-5 transition duration-200 hover:border-brand-indigo/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-indigo/8 text-brand-indigo">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="text-sm font-extrabold text-brand-ink">
                        {cb.name}{" "}
                        <span className="money-nums text-xs font-bold text-brand-cyan-dark">
                          ({cb.pct}%)
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {coreSummary.kind === "expense"
                          ? "Batas Belanja"
                          : "Target Setoran"}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`money-nums rounded-full px-2.5 py-1 text-[11px] font-bold ${tone.badge}`}
                  >
                    {customPctUsed}% · {coreSummary.statusLabel}
                  </span>
                </div>

                <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${tone.bar}`}
                    style={{ width: `${clampedBarWidth}%` }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-500">
                      {coreSummary.kind === "expense" ? "Terpakai " : "Tersetor "}
                    </span>
                    <strong className="money-nums text-brand-ink">
                      {formatRupiah(customActual)}
                    </strong>
                    <span className="money-nums text-slate-400">
                      {" "}
                      / {formatRupiah(customPlanned)}
                    </span>
                  </div>

                  <div className="money-nums font-bold">
                    {coreSummary.kind === "expense" ? (
                      customRemaining >= 0 ? (
                        <span className="text-brand-cyan-dark">
                          Sisa {formatRupiah(customRemaining)}
                        </span>
                      ) : (
                        <span className="text-brand-ink underline decoration-brand-indigo decoration-2 underline-offset-2">
                          Lewat {formatRupiah(Math.abs(customRemaining))}
                        </span>
                      )
                    ) : customRemaining > 0 ? (
                      <span className="text-brand-indigo">
                        Kurang {formatRupiah(customRemaining)}
                      </span>
                    ) : (
                      <span className="text-brand-cyan-dark">Tercapai ✓</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Emergency Fund Progress + Investment Readiness Grid */}
      <section className="grid gap-4 lg:grid-cols-12">
        <div className="card-modern rounded-2xl p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-brand-ink">
              <ShieldCheck
                className="h-5 w-5 text-brand-cyan-dark"
                aria-hidden="true"
              />
              Pondasi Dana Darurat
            </h2>
            <span className="money-nums rounded-full bg-brand-cyan/15-light px-2.5 py-0.5 text-xs font-extrabold text-brand-cyan-dark">
              {readiness.emergencyCoveragePct}%
            </span>
          </div>

          <p className="money-nums mt-3 text-2xl font-extrabold text-brand-indigo">
            {formatRupiah(readiness.emergencyCurrent)}
          </p>
          <p className="money-nums text-xs text-slate-500">
            dari target ideal {formatRupiah(readiness.emergencyTarget)}
          </p>

          <div className="mt-3.5 h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-indigo to-brand-cyan transition-all duration-300"
              style={{
                width: `${Math.min(100, readiness.emergencyCoveragePct)}%`,
              }}
            />
          </div>

          <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <span>Saldo Akumulasi Tabungan</span>
              <strong className="money-nums text-brand-ink">
                {formatRupiah(summary.accumulatedSavingsBalance)}
              </strong>
            </div>
            <div className="flex items-center justify-between">
              <span>Profil Risiko Anda</span>
              <strong className="rounded-md bg-white px-2 py-0.5 text-brand-indigo ring-1 ring-slate-200">
                {RISK_LABEL[readiness.riskProfile]}
              </strong>
            </div>
          </div>
        </div>

        {/* Investment Readiness Engine Card with 3-Step Visual Level */}
        <div className="card-modern rounded-2xl p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-brand-ink">
              <TrendingUp
                className="h-5 w-5 text-brand-cyan-dark"
                aria-hidden="true"
              />
              Indikator Kesiapan Investasi
            </h2>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                readiness.level === "active_ready"
                  ? "bg-brand-cyan/15-light text-brand-cyan-dark ring-1 ring-brand-cyan/30"
                  : readiness.level === "gradual_ready"
                    ? "bg-brand-indigo/10 text-brand-indigo ring-1 ring-brand-indigo/20"
                    : "bg-brand-ink text-white"
              }`}
            >
              {readiness.label}
            </span>
          </div>

          {/* 3-Step Visual Stepper */}
          <div className="mt-3.5 grid grid-cols-3 gap-2">
            {[
              { step: 1, title: "1. Fokus Pondasi" },
              { step: 2, title: "2. Siap Bertahap" },
              { step: 3, title: "3. Investasi Aktif" },
            ].map((item) => {
              const reached = readinessStepIndex >= item.step;
              const current = readinessStepIndex === item.step;
              return (
                <div
                  key={item.step}
                  className={`rounded-xl px-2.5 py-1.5 text-center text-[11px] font-bold transition ${
                    current
                      ? "bg-brand-indigo text-white shadow-2xs"
                      : reached
                        ? "bg-brand-cyan/15-light text-brand-indigo"
                        : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {item.title}
                </div>
              );
            })}
          </div>

          <p className="mt-3 text-sm text-slate-700">{readiness.headline}</p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              <Wallet className="h-4 w-4 text-brand-indigo" aria-hidden="true" />
              Estimasi Uang Dingin Aman Bulan Ini
            </span>
            <span className="money-nums text-base font-extrabold text-brand-indigo">
              {formatRupiah(readiness.estimatedMonthlyInvestableSurplus)}
            </span>
          </div>

          {readiness.blockingFactors.length > 0 ? (
            <ul className="mt-3 space-y-1.5 text-xs text-brand-ink">
              {readiness.blockingFactors.map((factor) => (
                <li
                  key={factor}
                  className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2"
                >
                  <ShieldAlert
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-indigo"
                    aria-hidden="true"
                  />
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {readiness.assetMixGuidance.map((mix) => (
              <div
                key={mix.assetGroup}
                className="rounded-xl border border-slate-200/80 bg-white p-3"
              >
                <div className="money-nums text-xs font-extrabold text-brand-cyan-dark">
                  {mix.allocationRange}
                </div>
                <div className="mt-0.5 text-xs font-bold text-brand-ink">
                  {mix.assetGroup}
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-500">
                  {mix.examples}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-3 text-[11px] text-slate-400">
            *Edukasi alokasi kategori aset (bukan sinyal jual/beli atau nasihat investasi berlisensi). Gunakan uang dingin &amp; metode cicil rutin (DCA).
          </p>
        </div>
      </section>

      {/* Recent Transactions & AI Advisor CTA */}
      <section className="grid gap-4 lg:grid-cols-12">
        <div className="card-modern rounded-2xl p-5 lg:col-span-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-brand-ink">
              Transaksi Terbaru Bulan Ini
            </h2>
            <Link
              href={`/transactions?period=${encodeURIComponent(summary.period)}`}
              className="text-xs font-bold text-brand-indigo hover:text-brand-cyan-dark"
            >
              Lihat Semua →
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 py-9 text-center">
              <p className="text-xs font-semibold text-slate-600">
                Belum ada transaksi tercatat pada periode ini.
              </p>
              <button
                type="button"
                onClick={openNewTransaction}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-brand-indigo px-4 py-2 text-xs font-bold text-white shadow-sm transition duration-200 hover:bg-brand-indigo-dark"
              >
                <Plus className="h-3.5 w-3.5 text-brand-cyan" aria-hidden="true" />
                Catat Sekarang
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentTransactions.slice(0, 5).map((tx) => (
                <li
                  key={tx.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div className="min-w-0 pr-3">
                    <div className="truncate font-bold text-brand-ink">
                      {tx.category?.name ?? "Transaksi"}
                    </div>
                    <div className="truncate text-xs text-slate-500">
                      {tx.transaction_date}
                      {tx.note ? ` · ${tx.note}` : ""}
                    </div>
                  </div>
                  <span
                    className={`money-nums shrink-0 font-extrabold ${
                      tx.type === "income"
                        ? "text-brand-cyan-dark"
                        : tx.type === "expense"
                          ? "text-brand-ink"
                          : "text-brand-indigo"
                    }`}
                  >
                    {tx.type === "income"
                      ? "+"
                      : tx.type === "expense"
                        ? "-"
                        : ""}
                    {formatRupiah(tx.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="hero-animated-gradient relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 text-white shadow-lg shadow-brand-indigo/20 lg:col-span-4">
          <div className="pointer-events-none absolute -bottom-10 -right-10 h-36 w-36 rounded-full bg-brand-cyan/25 blur-2xl" />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-cyan ring-1 ring-white/15">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Gemini AI Monthly Advisor
            </span>
            <h2 className="mt-3 text-lg font-extrabold leading-snug text-white">
              Evaluasi Kebocoran &amp; Strategi Porsi Bulan Depan
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-200">
              Pilih mode <strong>Flash</strong> atau <strong>Pro</strong> untuk skor kesehatan, temuan pola belanja, dan 3–5 langkah penghematan konkret.
            </p>
          </div>

          <Link
            href={`/advisor?period=${encodeURIComponent(summary.period)}`}
            className="relative mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#06B6D4] px-4 py-3 text-xs font-extrabold text-[#111827] shadow-md transition duration-200 hover:bg-white"
          >
            Buka Rekap &amp; Analisis AI
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Loader2,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { completeOnboardingAction } from "@/actions/onboarding";
import type { CustomBucketItem } from "@/actions/budgets";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { formatRupiah } from "@/lib/domain/money";
import type { BucketId, RiskProfile, UserSettings } from "@/types/domain";

type PresetCount = 3 | 4 | 5 | 6;

const ONBOARDING_PRESETS: Record<
  PresetCount,
  Array<{ label: string; note: string; buckets: CustomBucketItem[] }>
> = {
  3: [
    {
      label: "50 / 30 / 20 (Klasik Seimbang)",
      note: "Simpel & populer untuk pemula",
      buckets: [
        { id: "needs", name: "Kebutuhan Pokok", pct: 50, coreBucket: "needs" },
        { id: "wants", name: "Keinginan", pct: 30, coreBucket: "wants" },
        { id: "savings", name: "Tabungan & Darurat", pct: 20, coreBucket: "savings" },
      ],
    },
    {
      label: "60 / 20 / 20 (Biaya Hidup Tinggi)",
      note: "Cocok untuk kota besar / sewa tinggi",
      buckets: [
        { id: "needs", name: "Kebutuhan Pokok", pct: 60, coreBucket: "needs" },
        { id: "wants", name: "Keinginan", pct: 20, coreBucket: "wants" },
        { id: "savings", name: "Tabungan & Darurat", pct: 20, coreBucket: "savings" },
      ],
    },
    {
      label: "40 / 20 / 40 (Akselerasi Nabung)",
      note: "Kejar target tabungan lebih cepat",
      buckets: [
        { id: "needs", name: "Kebutuhan Pokok", pct: 40, coreBucket: "needs" },
        { id: "wants", name: "Keinginan", pct: 20, coreBucket: "wants" },
        { id: "savings", name: "Tabungan & Investasi", pct: 40, coreBucket: "savings" },
      ],
    },
  ],
  4: [
    {
      label: "50 / 20 / 20 / 10 (Standar PORSI)",
      note: "Ideal untuk pekerja rutin & mahasiswa mandiri",
      buckets: [
        { id: "needs", name: "Kebutuhan", pct: 50, coreBucket: "needs" },
        { id: "wants", name: "Keinginan", pct: 20, coreBucket: "wants" },
        { id: "savings", name: "Tabungan", pct: 20, coreBucket: "savings" },
        { id: "emergency", name: "Dana Darurat", pct: 10, coreBucket: "emergency" },
      ],
    },
    {
      label: "60 / 15 / 15 / 10 (Hemat Rutin)",
      note: "Bila sewa/kebutuhan pokok cukup besar",
      buckets: [
        { id: "needs", name: "Kebutuhan", pct: 60, coreBucket: "needs" },
        { id: "wants", name: "Keinginan", pct: 15, coreBucket: "wants" },
        { id: "savings", name: "Tabungan", pct: 15, coreBucket: "savings" },
        { id: "emergency", name: "Dana Darurat", pct: 10, coreBucket: "emergency" },
      ],
    },
    {
      label: "40 / 20 / 30 / 10 (Fokus Investasi)",
      note: "Perbesar porsi tabungan & modal investasi",
      buckets: [
        { id: "needs", name: "Kebutuhan", pct: 40, coreBucket: "needs" },
        { id: "wants", name: "Keinginan", pct: 20, coreBucket: "wants" },
        { id: "savings", name: "Tabungan & Investasi", pct: 30, coreBucket: "savings" },
        { id: "emergency", name: "Dana Darurat", pct: 10, coreBucket: "emergency" },
      ],
    },
  ],
  5: [
    {
      label: "50 / 15 / 15 / 10 / 10 (+ Sedekah)",
      note: "Pisahkan pos berbagi & sosial rutin",
      buckets: [
        { id: "needs", name: "Kebutuhan Pokok", pct: 50, coreBucket: "needs" },
        { id: "wants", name: "Keinginan", pct: 15, coreBucket: "wants" },
        { id: "savings", name: "Tabungan & Investasi", pct: 15, coreBucket: "savings" },
        { id: "emergency", name: "Dana Darurat", pct: 10, coreBucket: "emergency" },
        { id: "giving", name: "Sedekah & Sosial", pct: 10, coreBucket: "wants" },
      ],
    },
    {
      label: "45 / 15 / 20 / 10 / 10 (+ Upgrade Skill)",
      note: "Sisihkan dana belajar, kursus & buku",
      buckets: [
        { id: "needs", name: "Kebutuhan Pokok", pct: 45, coreBucket: "needs" },
        { id: "wants", name: "Keinginan", pct: 15, coreBucket: "wants" },
        { id: "savings", name: "Tabungan & Investasi", pct: 20, coreBucket: "savings" },
        { id: "emergency", name: "Dana Darurat", pct: 10, coreBucket: "emergency" },
        { id: "skill", name: "Pendidikan & Skill", pct: 10, coreBucket: "needs" },
      ],
    },
    {
      label: "50 / 10 / 15 / 15 / 10 (Freelancer Aman)",
      note: "Darurat lebih tebal + cadangan alat/pajak",
      buckets: [
        { id: "needs", name: "Kebutuhan Pokok", pct: 50, coreBucket: "needs" },
        { id: "wants", name: "Keinginan", pct: 10, coreBucket: "wants" },
        { id: "savings", name: "Tabungan & Investasi", pct: 15, coreBucket: "savings" },
        { id: "emergency", name: "Dana Darurat", pct: 15, coreBucket: "emergency" },
        { id: "ops", name: "Cadangan Pajak & Alat", pct: 10, coreBucket: "needs" },
      ],
    },
  ],
  6: [
    {
      label: "55 / 10 / 10 / 10 / 10 / 5 (Jars Method)",
      note: "Metode 6 toples T. Harv Eker",
      buckets: [
        { id: "needs", name: "Kebutuhan Harian", pct: 55, coreBucket: "needs" },
        { id: "savings", name: "Investasi / Kebebasan", pct: 10, coreBucket: "savings" },
        { id: "edu", name: "Pendidikan & Skill", pct: 10, coreBucket: "needs" },
        { id: "play", name: "Hiburan & Self-Reward", pct: 10, coreBucket: "wants" },
        { id: "emergency", name: "Dana Darurat", pct: 10, coreBucket: "emergency" },
        { id: "give", name: "Berbagi & Sedekah", pct: 5, coreBucket: "wants" },
      ],
    },
    {
      label: "45 / 15 / 10 / 10 / 10 / 10 (Keluarga Muda)",
      note: "Rumah tangga, pendidikan & dana tujuan",
      buckets: [
        { id: "needs", name: "Kebutuhan Rumah Tangga", pct: 45, coreBucket: "needs" },
        { id: "goal", name: "Tabungan Tujuan Besar", pct: 15, coreBucket: "savings" },
        { id: "edu", name: "Dana Pendidikan", pct: 10, coreBucket: "savings" },
        { id: "play", name: "Rekreasi Keluarga", pct: 10, coreBucket: "wants" },
        { id: "emergency", name: "Dana Darurat", pct: 10, coreBucket: "emergency" },
        { id: "give", name: "Orang Tua & Sedekah", pct: 10, coreBucket: "wants" },
      ],
    },
    {
      label: "40 / 20 / 15 / 10 / 10 / 5 (Agresif FIRE)",
      note: "Maksimalkan investasi jangka panjang",
      buckets: [
        { id: "needs", name: "Kebutuhan Esensial", pct: 40, coreBucket: "needs" },
        { id: "invest", name: "Investasi Utama (DCA)", pct: 20, coreBucket: "savings" },
        { id: "goal", name: "Tabungan Menengah", pct: 15, coreBucket: "savings" },
        { id: "emergency", name: "Dana Darurat", pct: 10, coreBucket: "emergency" },
        { id: "play", name: "Hiburan & Hobi", pct: 10, coreBucket: "wants" },
        { id: "give", name: "Berbagi & Sosial", pct: 5, coreBucket: "wants" },
      ],
    },
  ],
};

const RISK_OPTIONS: Array<{
  id: RiskProfile;
  title: string;
  desc: string;
}> = [
  {
    id: "conservative",
    title: "Konservatif",
    desc: "Utamakan kestabilan nilai & likuiditas (Emas, RDPU, SBN). Hindari fluktuasi tajam.",
  },
  {
    id: "moderate",
    title: "Moderat",
    desc: "Seimbang antara pelindung nilai (Emas/Obligasi) dan pertumbuhan (Saham/Indeks).",
  },
  {
    id: "aggressive",
    title: "Agresif",
    desc: "Siap menghadapi volatilitas jangka pendek demi pertumbuhan jangka panjang (Saham + porsi terukur BTC).",
  },
];

export function OnboardingStepsForm({
  initialSettings,
  userEmail,
}: {
  initialSettings: UserSettings;
  userEmail?: string;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [presetCount, setPresetCount] = useState<PresetCount>(4);
  const [buckets, setBuckets] = useState<CustomBucketItem[]>(
    ONBOARDING_PRESETS[4][0].buckets
  );

  const [emergencyMonths, setEmergencyMonths] = useState(
    initialSettings.emergency_target_months || 6
  );
  const [plannedIncome, setPlannedIncome] = useState<number>(5_000_000);
  const [riskProfile, setRiskProfile] = useState<RiskProfile>(
    initialSettings.risk_profile || "moderate"
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const totalPct = buckets.reduce((acc, b) => acc + b.pct, 0);

  function addBucket() {
    if (buckets.length >= 12) return;
    setBuckets((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        name: `Pos Baru ${prev.length + 1}`,
        pct: Math.max(0, 100 - totalPct),
        coreBucket: "savings",
      },
    ]);
  }

  function removeBucket(id: string) {
    if (buckets.length <= 2) return;
    setBuckets((prev) => prev.filter((b) => b.id !== id));
  }

  function updateBucket(id: string, patch: Partial<CustomBucketItem>) {
    setBuckets((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...patch } : b))
    );
  }

  function handleFinish() {
    setError(null);
    if (totalPct !== 100) {
      setError(
        `Total porsi semua pos wajib tepat 100% (saat ini ${totalPct}%, selisih ${
          100 - totalPct
        }%).`
      );
      setStep(1);
      return;
    }

    const coreTotals: Record<BucketId, number> = {
      needs: 0,
      wants: 0,
      savings: 0,
      emergency: 0,
    };
    for (const b of buckets) {
      coreTotals[b.coreBucket] += b.pct;
    }

    startTransition(async () => {
      const res = await completeOnboardingAction({
        default_needs_pct: coreTotals.needs,
        default_wants_pct: coreTotals.wants,
        default_savings_pct: coreTotals.savings,
        default_emergency_pct: coreTotals.emergency,
        emergency_target_months: emergencyMonths,
        emergency_target_amount: null,
        risk_profile: riskProfile,
        timezone:
          Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Jakarta",
        initial_planned_income: plannedIncome,
        custom_buckets: buckets,
      });

      if (res && !res.ok) {
        setError(res.error ?? "Gagal menyimpan pengaturan onboarding.");
      }
    });
  }

  return (
    <div className="card-modern w-full max-w-2xl rounded-2xl p-6 sm:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-cyan-light px-3 py-1 text-xs font-semibold text-brand-cyan-dark">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Setup Awal &lt; 30 Detik
          </span>
          <h1 className="mt-2 text-2xl font-bold text-brand-ink">
            Atur Porsi Keuangan Anda
          </h1>
          {userEmail ? (
            <p className="mt-0.5 text-xs text-slate-500">Akun: {userEmail}</p>
          ) : null}
        </div>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3].map((s) => (
            <span
              key={s}
              className={`h-2.5 rounded-full transition-all ${
                step === s
                  ? "w-7 bg-brand-indigo"
                  : step > s
                    ? "w-2.5 bg-brand-cyan"
                    : "w-2.5 bg-slate-200"
              }`}
            />
          ))}
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-brand-indigo/30 bg-brand-indigo/10 p-3.5 text-sm font-semibold text-brand-ink dark:border-brand-cyan/40 dark:bg-brand-indigo/40 dark:text-white"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-indigo dark:text-brand-cyan" />
          <span>{error}</span>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-brand-ink">
                1. Pilih Jumlah &amp; Rasio Pos Bulanan
              </h2>
              <p className="text-sm text-slate-600">
                Pilih preset 3, 4, 5, atau 6 pos — atau tambah pos bebas.
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
              {([3, 4, 5, 6] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => {
                    setPresetCount(cnt);
                    setBuckets(
                      ONBOARDING_PRESETS[cnt][0].buckets.map((b) => ({ ...b }))
                    );
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    presetCount === cnt
                      ? "bg-brand-indigo text-white shadow-2xs"
                      : "text-slate-600 hover:text-brand-ink"
                  }`}
                >
                  {cnt} Pos
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-2">
            {ONBOARDING_PRESETS[presetCount].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  setBuckets(preset.buckets.map((b) => ({ ...b })))
                }
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-left transition hover:border-brand-cyan hover:bg-brand-cyan-light/30"
              >
                <div>
                  <div className="text-sm font-bold text-brand-ink">
                    {preset.label}
                  </div>
                  <div className="text-xs text-slate-500">{preset.note}</div>
                </div>
                <Check className="h-4 w-4 shrink-0 text-brand-cyan-dark" />
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-slate-600">
                Sesuaikan Pos ({buckets.length} Pos)
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={`money-nums rounded-full px-2.5 py-0.5 ${
                    totalPct === 100
                      ? "bg-brand-cyan-light text-brand-cyan-dark"
                      : "bg-brand-ink text-white"
                  }`}
                >
                  Total: {totalPct}%{" "}
                  {totalPct !== 100 ? `(Selisih ${100 - totalPct}%)` : "✓"}
                </span>
                <button
                  type="button"
                  onClick={addBucket}
                  className="inline-flex items-center gap-1 rounded-lg bg-brand-indigo px-2.5 py-1 text-[11px] font-bold text-white"
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  Pos
                </button>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {buckets.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2.5"
                >
                  <input
                    type="text"
                    value={item.name}
                    maxLength={40}
                    onChange={(e) =>
                      updateBucket(item.id, { name: e.target.value })
                    }
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold text-brand-ink focus:border-brand-cyan focus:outline-none"
                  />
                  <div className="relative w-16 shrink-0">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={item.pct}
                      onChange={(e) =>
                        updateBucket(item.id, {
                          pct: Math.min(
                            100,
                            Math.max(0, Number.parseInt(e.target.value || "0", 10))
                          ),
                        })
                      }
                      className="money-nums w-full rounded-lg border border-slate-300 py-1 pl-2 pr-5 text-right text-xs font-bold text-brand-ink focus:border-brand-cyan focus:outline-none"
                    />
                    <span className="pointer-events-none absolute right-1.5 top-1 text-[11px] text-slate-400">
                      %
                    </span>
                  </div>
                  {buckets.length > 2 ? (
                    <button
                      type="button"
                      onClick={() => removeBucket(item.id)}
                      aria-label={`Hapus ${item.name}`}
                      className="rounded-lg p-1 text-slate-400 hover:text-brand-indigo"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={totalPct !== 100}
              onClick={() => setStep(2)}
              className="porsi-btn-interactive inline-flex items-center gap-2 rounded-full bg-[#272D73] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#1A1F54] disabled:opacity-50 dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
            >
              <span>Lanjut ke Dana Darurat</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-5">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-brand-ink">
              <ShieldCheck
                className="h-5 w-5 text-brand-cyan-dark"
                aria-hidden="true"
              />
              2. Target Dana Darurat &amp; Estimasi Pemasukan Bulan Ini
            </h2>
            <p className="text-sm text-slate-600">
              Digunakan untuk menghitung sisa budget bulan berjalan dan kesiapan investasi.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Target Ideal Dana Darurat (kelipatan biaya Kebutuhan bulanan)
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { m: 3, desc: "Lajang / tanpa tanggungan" },
                { m: 6, desc: "Standar ideal (Rekomendasi)" },
                { m: 12, desc: "Keluarga / freelancer" },
              ].map((opt) => (
                <button
                  key={opt.m}
                  type="button"
                  onClick={() => setEmergencyMonths(opt.m)}
                  className={`rounded-xl border p-3 text-left transition ${
                    emergencyMonths === opt.m
                      ? "border-brand-indigo bg-brand-indigo/8 ring-1 ring-brand-indigo"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="money-nums text-base font-extrabold text-brand-indigo">
                    {opt.m}x Bulan
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="initialIncome"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Estimasi Pemasukan Bulan Ini (Opsional, bisa diubah nanti)
            </label>
            <CurrencyInput
              id="initialIncome"
              value={plannedIncome}
              onChange={setPlannedIncome}
              placeholder="5.000.000"
            />
            {totalPct === 100 && plannedIncome > 0 ? (
              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-3">
                {buckets.map((b) => (
                  <div key={b.id}>
                    <span className="block truncate text-slate-500">
                      {b.name} ({b.pct}%)
                    </span>
                    <div className="money-nums font-bold text-brand-ink">
                      {formatRupiah(Math.floor((plannedIncome * b.pct) / 100))}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-full px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
            >
              Kembali
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="porsi-btn-interactive inline-flex items-center gap-2 rounded-full bg-[#272D73] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#1A1F54] dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
            >
              <span>Lanjut ke Profil Risiko</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-5">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-brand-ink">
              <TrendingUp
                className="h-5 w-5 text-brand-cyan-dark"
                aria-hidden="true"
              />
              3. Pilih Profil Risiko Investasi Anda
            </h2>
            <p className="text-sm text-slate-600">
              Menentukan panduan kategori aset edukatif (Emas, SBN, Saham, hingga BTC) saat keuangan Anda siap.
            </p>
          </div>

          <div className="grid gap-3">
            {RISK_OPTIONS.map((opt) => {
              const selected = riskProfile === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRiskProfile(opt.id)}
                  className={`flex items-start justify-between gap-3 rounded-xl border p-4 text-left transition ${
                    selected
                      ? "border-brand-indigo bg-brand-indigo/8 ring-1 ring-brand-indigo"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold text-brand-ink">
                      {opt.title}
                    </div>
                    <div className="mt-1 text-xs leading-relaxed text-slate-600">
                      {opt.desc}
                    </div>
                  </div>
                  {selected ? (
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-indigo" />
                  ) : null}
                </button>
              );
            })}
          </div>

          <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <strong>Catatan Edukasi:</strong> PORSI bukan penasihat investasi berlisensi. Indikator investasi murni bertujuan membantu disiplin pondasi Dana Darurat &amp; alokasi uang dingin.
          </p>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={isPending}
              onClick={() => setStep(2)}
              className="rounded-full px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
            >
              Kembali
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={handleFinish}
              className="porsi-btn-interactive inline-flex items-center gap-2 rounded-full bg-[#272D73] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#1A1F54] disabled:opacity-60 dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
            >
              <span className={isPending ? "inline-flex" : "hidden"}>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              </span>
              <span>
                {isPending ? "Menyimpan..." : "Simpan & Masuk Dashboard"}
              </span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

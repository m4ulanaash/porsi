"use client";

import { useState, useTransition } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  RefreshCw,
  Sliders,
  Trash2,
} from "lucide-react";
import {
  saveCustomBucketPlanAction,
  type CustomBucketItem,
} from "@/actions/budgets";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { useToast } from "@/components/ui/ToastProvider";
import { formatRupiah } from "@/lib/domain/money";
import type { BucketId, MonthlyBudget, UserSettings } from "@/types/domain";

type PresetGroupKey = 3 | 4 | 5 | 6;

interface BucketPresetOption {
  id: string;
  label: string;
  subtitle: string;
  buckets: CustomBucketItem[];
}

const PRESETS_BY_COUNT: Record<PresetGroupKey, BucketPresetOption[]> = {
  3: [
    {
      id: "3-classic",
      label: "50 / 30 / 20 · Klasik Seimbang",
      subtitle: "Aturan populer Elizabeth Warren",
      buckets: [
        { id: "needs", name: "Kebutuhan Pokok", pct: 50, coreBucket: "needs" },
        { id: "wants", name: "Keinginan & Gaya Hidup", pct: 30, coreBucket: "wants" },
        { id: "savings", name: "Tabungan & Dana Darurat", pct: 20, coreBucket: "savings" },
      ],
    },
    {
      id: "3-high-cost",
      label: "60 / 20 / 20 · Biaya Hidup Tinggi",
      subtitle: "Ideal untuk kota besar / sewa tinggi",
      buckets: [
        { id: "needs", name: "Kebutuhan Pokok", pct: 60, coreBucket: "needs" },
        { id: "wants", name: "Keinginan", pct: 20, coreBucket: "wants" },
        { id: "savings", name: "Tabungan & Darurat", pct: 20, coreBucket: "savings" },
      ],
    },
    {
      id: "3-saver",
      label: "40 / 20 / 40 · Akselerasi Nabung",
      subtitle: "Kejar target tabungan & modal cepat",
      buckets: [
        { id: "needs", name: "Kebutuhan Pokok", pct: 40, coreBucket: "needs" },
        { id: "wants", name: "Keinginan", pct: 20, coreBucket: "wants" },
        { id: "savings", name: "Tabungan & Investasi", pct: 40, coreBucket: "savings" },
      ],
    },
  ],
  4: [
    {
      id: "4-porsi",
      label: "50 / 20 / 20 / 10 · Standar PORSI",
      subtitle: "Seimbang untuk pekerja & mahasiswa",
      buckets: [
        { id: "needs", name: "Kebutuhan", pct: 50, coreBucket: "needs" },
        { id: "wants", name: "Keinginan", pct: 20, coreBucket: "wants" },
        { id: "savings", name: "Tabungan", pct: 20, coreBucket: "savings" },
        { id: "emergency", name: "Dana Darurat", pct: 10, coreBucket: "emergency" },
      ],
    },
    {
      id: "4-tight",
      label: "60 / 15 / 15 / 10 · Hemat Rutin",
      subtitle: "Ruang lebih besar untuk kebutuhan wajib",
      buckets: [
        { id: "needs", name: "Kebutuhan", pct: 60, coreBucket: "needs" },
        { id: "wants", name: "Keinginan", pct: 15, coreBucket: "wants" },
        { id: "savings", name: "Tabungan", pct: 15, coreBucket: "savings" },
        { id: "emergency", name: "Dana Darurat", pct: 10, coreBucket: "emergency" },
      ],
    },
    {
      id: "4-invest",
      label: "40 / 20 / 30 / 10 · Fokus Investasi",
      subtitle: "Porsi tabungan/investasi lebih besar",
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
      id: "5-giving",
      label: "50 / 15 / 15 / 10 / 10 · + Sedekah",
      subtitle: "Pisahkan pos berbagi & sosial rutin",
      buckets: [
        { id: "needs", name: "Kebutuhan Pokok", pct: 50, coreBucket: "needs" },
        { id: "wants", name: "Keinginan", pct: 15, coreBucket: "wants" },
        { id: "savings", name: "Tabungan & Investasi", pct: 15, coreBucket: "savings" },
        { id: "emergency", name: "Dana Darurat", pct: 10, coreBucket: "emergency" },
        { id: "giving", name: "Sedekah & Sosial", pct: 10, coreBucket: "wants" },
      ],
    },
    {
      id: "5-skill",
      label: "45 / 15 / 20 / 10 / 10 · + Upgrade Skill",
      subtitle: "Sisihkan dana kursus, buku & sertifikasi",
      buckets: [
        { id: "needs", name: "Kebutuhan Pokok", pct: 45, coreBucket: "needs" },
        { id: "wants", name: "Keinginan", pct: 15, coreBucket: "wants" },
        { id: "savings", name: "Tabungan & Investasi", pct: 20, coreBucket: "savings" },
        { id: "emergency", name: "Dana Darurat", pct: 10, coreBucket: "emergency" },
        { id: "skill", name: "Pendidikan & Skill", pct: 10, coreBucket: "needs" },
      ],
    },
    {
      id: "5-freelancer",
      label: "50 / 10 / 15 / 15 / 10 · Freelancer Aman",
      subtitle: "Darurat lebih tebal + cadangan alat/pajak",
      buckets: [
        { id: "needs", name: "Kebutuhan Pokok", pct: 50, coreBucket: "needs" },
        { id: "wants", name: "Keinginan", pct: 10, coreBucket: "wants" },
        { id: "savings", name: "Tabungan & Investasi", pct: 15, coreBucket: "savings" },
        { id: "emergency", name: "Dana Darurat", pct: 15, coreBucket: "emergency" },
        { id: "ops", name: "Cadangan Pajak & Alat Kerja", pct: 10, coreBucket: "needs" },
      ],
    },
  ],
  6: [
    {
      id: "6-jars",
      label: "55 / 10 / 10 / 10 / 10 / 5 · Jars Method",
      subtitle: "Metode 6 toples T. Harv Eker",
      buckets: [
        { id: "needs", name: "Kebutuhan Harian", pct: 55, coreBucket: "needs" },
        { id: "savings", name: "Investasi / Kebebasan Finansial", pct: 10, coreBucket: "savings" },
        { id: "edu", name: "Pendidikan & Upgrade Skill", pct: 10, coreBucket: "needs" },
        { id: "play", name: "Hiburan & Self-Reward", pct: 10, coreBucket: "wants" },
        { id: "emergency", name: "Dana Darurat & Cadangan", pct: 10, coreBucket: "emergency" },
        { id: "give", name: "Berbagi & Sedekah", pct: 5, coreBucket: "wants" },
      ],
    },
    {
      id: "6-family",
      label: "45 / 15 / 10 / 10 / 10 / 10 · Keluarga Muda",
      subtitle: "Rumah tangga, pendidikan & dana tujuan",
      buckets: [
        { id: "needs", name: "Kebutuhan Rumah Tangga", pct: 45, coreBucket: "needs" },
        { id: "goal", name: "Tabungan Rumah / Tujuan Besar", pct: 15, coreBucket: "savings" },
        { id: "edu", name: "Dana Pendidikan / Anak", pct: 10, coreBucket: "savings" },
        { id: "play", name: "Rekreasi Keluarga", pct: 10, coreBucket: "wants" },
        { id: "emergency", name: "Dana Darurat Keluarga", pct: 10, coreBucket: "emergency" },
        { id: "give", name: "Orang Tua & Sedekah", pct: 10, coreBucket: "wants" },
      ],
    },
    {
      id: "6-fire",
      label: "40 / 20 / 15 / 10 / 10 / 5 · Agresif FIRE",
      subtitle: "Maksimalkan investasi jangka panjang",
      buckets: [
        { id: "needs", name: "Kebutuhan Esensial", pct: 40, coreBucket: "needs" },
        { id: "invest", name: "Investasi Utama (DCA)", pct: 20, coreBucket: "savings" },
        { id: "goal", name: "Tabungan Tujuan Menengah", pct: 15, coreBucket: "savings" },
        { id: "emergency", name: "Dana Darurat", pct: 10, coreBucket: "emergency" },
        { id: "play", name: "Hiburan & Hobi", pct: 10, coreBucket: "wants" },
        { id: "give", name: "Berbagi & Sosial", pct: 5, coreBucket: "wants" },
      ],
    },
  ],
};

const CORE_BUCKET_OPTIONS: Array<{ id: BucketId; label: string }> = [
  { id: "needs", label: "Kelompok: Kebutuhan (Pengeluaran)" },
  { id: "wants", label: "Kelompok: Keinginan (Pengeluaran)" },
  { id: "savings", label: "Kelompok: Tabungan (Akumulasi)" },
  { id: "emergency", label: "Kelompok: Dana Darurat (Akumulasi)" },
];

export function BudgetAllocationForm({
  period,
  settings,
  existingBudget,
  actualIncomeMonth,
  initialCustomBuckets,
}: {
  period: string;
  settings: UserSettings;
  existingBudget: MonthlyBudget | null;
  actualIncomeMonth: number;
  initialCustomBuckets?: CustomBucketItem[];
}) {
  const initialIncome =
    existingBudget?.planned_income ??
    (actualIncomeMonth > 0 ? actualIncomeMonth : 0);

  const defaultBuckets: CustomBucketItem[] =
    initialCustomBuckets && initialCustomBuckets.length >= 2
      ? initialCustomBuckets
      : [
          {
            id: "needs",
            name: "Kebutuhan",
            pct: settings.default_needs_pct,
            coreBucket: "needs",
          },
          {
            id: "wants",
            name: "Keinginan",
            pct: settings.default_wants_pct,
            coreBucket: "wants",
          },
          {
            id: "savings",
            name: "Tabungan",
            pct: settings.default_savings_pct,
            coreBucket: "savings",
          },
          {
            id: "emergency",
            name: "Dana Darurat",
            pct: settings.default_emergency_pct,
            coreBucket: "emergency",
          },
        ];

  const toast = useToast();
  const [plannedIncome, setPlannedIncome] = useState<number>(initialIncome);
  const [buckets, setBuckets] = useState<CustomBucketItem[]>(defaultBuckets);
  const [presetTab, setPresetTab] = useState<PresetGroupKey>(
    defaultBuckets.length === 3 ||
      defaultBuckets.length === 4 ||
      defaultBuckets.length === 5 ||
      defaultBuckets.length === 6
      ? (defaultBuckets.length as PresetGroupKey)
      : 4
  );
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const totalPct = buckets.reduce((acc, b) => acc + b.pct, 0);

  function applyPreset(presetBuckets: CustomBucketItem[]) {
    setError(null);
    setSuccess(null);
    setBuckets(presetBuckets.map((b) => ({ ...b })));
  }

  function addBucket() {
    if (buckets.length >= 12) return;
    const nextIdx = buckets.length + 1;
    setBuckets((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        name: `Pos Baru ${nextIdx}`,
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

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (totalPct !== 100) {
      setError(
        `Total persentase semua pos wajib tepat 100% (saat ini ${totalPct}%, selisih ${
          100 - totalPct
        }%).`
      );
      return;
    }

    startTransition(async () => {
      const res = await saveCustomBucketPlanAction({
        period,
        planned_income: plannedIncome,
        buckets,
      });

      if (!res.ok) {
        const msg = res.error ?? "Gagal menyimpan alokasi pos.";
        setError(msg);
        toast.error(msg);
      } else {
        const msg = res.message ?? "Alokasi pos berhasil disimpan!";
        setSuccess(msg);
        toast.success(msg);
      }
    });
  }

  return (
    <form
      onSubmit={handleSave}
      className="card-modern space-y-6 rounded-2xl p-6"
    >
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-brand-indigo/30 bg-brand-indigo/10 p-3.5 text-sm font-semibold text-brand-ink dark:border-brand-cyan/40 dark:bg-brand-indigo/40 dark:text-white"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-indigo dark:text-brand-cyan" />
          <span>{error}</span>
        </div>
      ) : null}

      {success ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-brand-cyan/40 bg-brand-cyan/15 p-3.5 text-sm font-semibold text-brand-ink dark:text-white"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-cyan-dark" />
          <span>{success}</span>
        </div>
      ) : null}

      {/* Planned Income */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="planned-income"
            className="text-sm font-bold text-brand-ink"
          >
            Target / Estimasi Pemasukan Bulan Ini
          </label>
          {actualIncomeMonth > 0 && actualIncomeMonth !== plannedIncome ? (
            <button
              type="button"
              onClick={() => setPlannedIncome(actualIncomeMonth)}
              className="money-nums inline-flex items-center gap-1.5 rounded-lg bg-brand-cyan-light px-2.5 py-1 text-xs font-semibold text-brand-cyan-dark transition hover:bg-brand-cyan/25"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Gunakan Realisasi Masuk ({formatRupiah(actualIncomeMonth)})
            </button>
          ) : null}
        </div>
        <CurrencyInput
          id="planned-income"
          value={plannedIncome}
          onChange={setPlannedIncome}
          placeholder="8.000.000"
        />
      </div>

      {/* 2-Level Multi-Pos Preset Selector (Tab 3/4/5/6 Pos -> 3 Preset each) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="block text-xs font-bold uppercase tracking-wide text-slate-500">
            Preset Berdasarkan Jumlah Pos
          </span>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
            {([3, 4, 5, 6] as const).map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setPresetTab(count)}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  presetTab === count
                    ? "bg-brand-indigo text-white shadow-2xs"
                    : "text-slate-600 hover:text-brand-ink"
                }`}
              >
                {count} Pos
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          {PRESETS_BY_COUNT[presetTab].map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.buckets)}
              className="rounded-xl border border-slate-200 bg-white p-3.5 text-left transition duration-200 hover:border-brand-cyan hover:bg-brand-cyan-light/40"
            >
              <div className="text-xs font-extrabold text-brand-indigo">
                {preset.label}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                {preset.subtitle}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic N-Bucket List */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
            Daftar Pos Aktif ({buckets.length} Pos — Wajib Total 100%)
          </span>
          <div className="flex items-center gap-2">
            <span
              className={`money-nums rounded-full px-3 py-1 text-xs font-bold ${
                totalPct === 100
                  ? "bg-brand-cyan-light text-brand-cyan-dark ring-1 ring-brand-cyan/30"
                  : "bg-brand-ink text-white"
              }`}
            >
              Total: {totalPct}%{" "}
              {totalPct !== 100 ? `(Selisih ${100 - totalPct}%)` : "✓"}
            </span>
            <button
              type="button"
              disabled={buckets.length >= 12}
              onClick={addBucket}
              className="inline-flex items-center gap-1 rounded-xl border border-brand-indigo/30 bg-brand-indigo/8 px-3 py-1.5 text-xs font-bold text-brand-indigo transition hover:bg-brand-indigo hover:text-white disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Tambah Pos
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {buckets.map((bucket) => {
            const targetRp = Math.floor((plannedIncome * bucket.pct) / 100);
            return (
              <div
                key={bucket.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-brand-indigo/30"
              >
                <div className="flex items-start gap-2">
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      required
                      maxLength={40}
                      value={bucket.name}
                      onChange={(e) =>
                        updateBucket(bucket.id, { name: e.target.value })
                      }
                      aria-label="Nama pos"
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-bold text-brand-ink focus:border-brand-cyan focus:outline-none"
                    />
                    <select
                      value={bucket.coreBucket}
                      onChange={(e) =>
                        updateBucket(bucket.id, {
                          coreBucket: e.target.value as BucketId,
                        })
                      }
                      aria-label="Kelompok inti pos"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 focus:border-brand-cyan focus:outline-none"
                    >
                      {CORE_BUCKET_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="relative w-20">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={bucket.pct}
                        onChange={(e) =>
                          updateBucket(bucket.id, {
                            pct: Math.min(
                              100,
                              Math.max(
                                0,
                                Number.parseInt(e.target.value || "0", 10)
                              )
                            ),
                          })
                        }
                        aria-label={`Persentase ${bucket.name}`}
                        className="money-nums w-full rounded-lg border border-slate-300 py-1.5 pl-2.5 pr-6 text-right text-sm font-bold text-brand-ink focus:border-brand-cyan focus:outline-none"
                      />
                      <span className="pointer-events-none absolute right-2 top-1.5 text-xs font-semibold text-slate-400">
                        %
                      </span>
                    </div>

                    {buckets.length > 2 ? (
                      <button
                        type="button"
                        onClick={() => removeBucket(bucket.id)}
                        aria-label={`Hapus ${bucket.name}`}
                        title="Hapus pos ini"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-brand-indigo"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                  <span className="text-slate-500">Target Rupiah:</span>
                  <span className="money-nums text-sm font-extrabold text-brand-cyan-dark">
                    {formatRupiah(targetRp)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-white/10">
        <button
          type="submit"
          disabled={isPending || totalPct !== 100}
          className="porsi-btn-interactive inline-flex items-center gap-2 rounded-full bg-[#272D73] px-7 py-3 text-sm font-medium text-white hover:bg-[#1A1F54] disabled:opacity-50 dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
        >
          <span className={isPending ? "inline-flex" : "hidden"}>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          </span>
          <span>
            {isPending ? "Menyimpan..." : `Simpan Alokasi (${buckets.length} Pos)`}
          </span>
        </button>
      </div>
    </form>
  );
}

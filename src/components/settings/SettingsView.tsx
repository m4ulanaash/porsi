"use client";

import { useState, useTransition } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  CheckCircle2,
  Download,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import {
  createCategoryAction,
  removeOrArchiveCategoryAction,
  updateUserProfileAction,
  updateUserSettingsAction,
} from "@/actions/settings";
import { deleteAccountAction } from "@/actions/auth";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { useToast } from "@/components/ui/ToastProvider";
import { BUCKET_METADATA } from "@/lib/domain/money";
import type {
  BucketId,
  Category,
  CategoryTxKind,
  RiskProfile,
  UserSettings,
} from "@/types/domain";

export function SettingsView({
  settings,
  categories,
  userEmail,
  initialFullName = "",
  initialOccupation = "",
}: {
  settings: UserSettings;
  categories: Category[];
  userEmail?: string;
  initialFullName?: string;
  initialOccupation?: string;
}) {
  const toast = useToast();
  const [fullName, setFullName] = useState(initialFullName);
  const [occupation, setOccupation] = useState(initialOccupation);
  const [needsPct, setNeedsPct] = useState(settings.default_needs_pct);
  const [wantsPct, setWantsPct] = useState(settings.default_wants_pct);
  const [savingsPct, setSavingsPct] = useState(settings.default_savings_pct);
  const [emergencyPct, setEmergencyPct] = useState(
    settings.default_emergency_pct
  );
  const [emergencyMonths, setEmergencyMonths] = useState(
    settings.emergency_target_months
  );
  const [overrideAmount, setOverrideAmount] = useState<number>(
    settings.emergency_target_amount ?? 0
  );
  const [riskProfile, setRiskProfile] = useState<RiskProfile>(
    settings.risk_profile
  );
  const [timezone, setTimezone] = useState(settings.timezone || "Asia/Jakarta");

  const [catName, setCatName] = useState("");
  const [catTarget, setCatTarget] = useState<
    "income" | "needs" | "wants" | "savings" | "emergency"
  >("needs");

  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const totalPct = needsPct + wantsPct + savingsPct + emergencyPct;
  const activeCategories = categories.filter((c) => !c.is_archived);

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const res = await updateUserProfileAction({
        full_name: fullName,
        occupation,
      });
      const text = res.message ?? res.error ?? "Gagal memperbarui profil.";
      setFeedback({ type: res.ok ? "success" : "error", text });
      if (res.ok) toast.success(text);
      else toast.error(text);
    });
  }

  function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (totalPct !== 100) {
      setFeedback({
        type: "error",
        text: `Total persentase default wajib 100% (saat ini ${totalPct}%).`,
      });
      return;
    }

    startTransition(async () => {
      const res = await updateUserSettingsAction({
        default_needs_pct: needsPct,
        default_wants_pct: wantsPct,
        default_savings_pct: savingsPct,
        default_emergency_pct: emergencyPct,
        emergency_target_months: emergencyMonths,
        emergency_target_amount: overrideAmount > 0 ? overrideAmount : null,
        risk_profile: riskProfile,
        timezone,
      });

      const text =
        res.message ?? res.error ?? "Gagal memperbarui pengaturan profil.";
      setFeedback({ type: res.ok ? "success" : "error", text });
      if (res.ok) toast.success(text);
      else toast.error(text);
    });
  }

  function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    let tx_kind: CategoryTxKind = "expense";
    let bucket_id: BucketId | null = null;

    if (catTarget === "income") {
      tx_kind = "income";
      bucket_id = null;
    } else if (catTarget === "needs" || catTarget === "wants") {
      tx_kind = "expense";
      bucket_id = catTarget;
    } else {
      tx_kind = "transfer";
      bucket_id = catTarget;
    }

    startTransition(async () => {
      const res = await createCategoryAction({
        name: catName,
        tx_kind,
        bucket_id,
      });
      if (res.ok) {
        setCatName("");
        const text = res.message ?? "Kategori ditambahkan.";
        setFeedback({ type: "success", text });
        toast.success(text);
      } else {
        const text = res.error ?? "Gagal menambah kategori.";
        setFeedback({ type: "error", text });
        toast.error(text);
      }
    });
  }

  function handleArchiveCategory(cat: Category) {
    setFeedback(null);
    startTransition(async () => {
      const res = await removeOrArchiveCategoryAction(cat.id);
      const text = res.message ?? res.error ?? "Gagal memproses kategori.";
      setFeedback({ type: res.ok ? "success" : "error", text });
      if (res.ok) toast.success(text);
      else toast.error(text);
    });
  }

  function handleDeleteAccount(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteAccountAction(deleteConfirmText);
      if (res && !res.ok) {
        setFeedback({
          type: "error",
          text: res.error ?? "Gagal menghapus akun.",
        });
      }
    });
  }

  return (
    <div className="space-y-6">
      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
            feedback.type === "error"
              ? "border-brand-ink bg-brand-ink/10 text-brand-ink"
              : "border-brand-cyan bg-brand-cyan/15 text-brand-cyan"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-ink" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-cyan" />
          )}
          <span>{feedback.text}</span>
        </div>
      ) : null}

      {/* 0. User Account Profile (Display Name & Occupation) */}
      <form
        onSubmit={handleSaveProfile}
        className="card-modern space-y-4 rounded-2xl p-6"
      >
        <div>
          <h2 className="text-lg font-bold text-brand-ink">Profil Pengguna</h2>
          <p className="text-xs text-slate-500">
            Email terdaftar: {userEmail ?? "Pengguna PORSI"}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Nama Tampilan
            </label>
            <input
              id="profile-name"
              type="text"
              required
              minLength={2}
              maxLength={60}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Contoh: Maulana Syahputra"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-brand-ink placeholder:text-slate-400 focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-occupation"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Status / Pekerjaan (Opsional)
            </label>
            <input
              id="profile-occupation"
              type="text"
              maxLength={60}
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              placeholder="Contoh: Mahasiswa / Pekerja / Freelancer"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-brand-ink placeholder:text-slate-400 focus:border-brand-cyan focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-indigo px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-indigo-dark disabled:opacity-50"
          >
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Simpan Profil
          </button>
        </div>
      </form>

      {/* 1. Financial Profile & Default 4-Bucket Ratios */}
      <form
        onSubmit={handleSaveSettings}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <div>
          <h2 className="text-lg font-bold text-brand-ink">
            Profil Finansial &amp; Rasio Default
          </h2>
          <p className="text-xs text-slate-500">
            Akun aktif: {userEmail ?? "Pengguna PORSI"}
          </p>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-700">Rasio Default 4 Pos (%)</span>
            <span
              className={`money-nums rounded-full px-2.5 py-0.5 ${
                totalPct === 100
                  ? "bg-brand-cyan/15 text-brand-cyan"
                  : "bg-brand-ink/10 text-brand-ink"
              }`}
            >
              Total: {totalPct}%
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Kebutuhan", val: needsPct, set: setNeedsPct },
              { label: "Keinginan", val: wantsPct, set: setWantsPct },
              { label: "Tabungan", val: savingsPct, set: setSavingsPct },
              { label: "Dana Darurat", val: emergencyPct, set: setEmergencyPct },
            ].map((item) => (
              <label key={item.label} className="block">
                <span className="mb-1 block text-xs text-slate-600">
                  {item.label}
                </span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={item.val}
                  onChange={(e) =>
                    item.set(
                      Math.min(
                        100,
                        Math.max(0, Number.parseInt(e.target.value || "0", 10))
                      )
                    )
                  }
                  className="money-nums w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-brand-ink focus:border-brand-cyan focus:outline-none"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="em-months"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Target Dana Darurat (Kelipatan Bulan Kebutuhan)
            </label>
            <input
              id="em-months"
              type="number"
              min={1}
              max={24}
              value={emergencyMonths}
              onChange={(e) =>
                setEmergencyMonths(
                  Math.min(
                    24,
                    Math.max(1, Number.parseInt(e.target.value || "6", 10))
                  )
                )
              }
              className="money-nums w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-brand-ink focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="em-override"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Override Target Nominal Tetap (Kosongkan = hitung otomatis)
            </label>
            <CurrencyInput
              id="em-override"
              value={overrideAmount}
              onChange={setOverrideAmount}
              placeholder="Otomatis dari kelipatan bulan"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="risk-select"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Profil Risiko Investasi
            </label>
            <select
              id="risk-select"
              value={riskProfile}
              onChange={(e) => setRiskProfile(e.target.value as RiskProfile)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-brand-ink focus:border-brand-cyan focus:outline-none"
            >
              <option value="conservative">Konservatif (Stabil &amp; Likuid)</option>
              <option value="moderate">Moderat (Seimbang)</option>
              <option value="aggressive">Agresif (Pertumbuhan Jangka Panjang)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="tz-select"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Zona Waktu Kalender Bulanan
            </label>
            <select
              id="tz-select"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-brand-ink focus:border-brand-cyan focus:outline-none"
            >
              <option value="Asia/Jakarta">WIB — Asia/Jakarta (UTC+7)</option>
              <option value="Asia/Makassar">WITA — Asia/Makassar (UTC+8)</option>
              <option value="Asia/Jayapura">WIT — Asia/Jayapura (UTC+9)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPending || totalPct !== 100}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-indigo px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-indigo-dark disabled:opacity-50"
          >
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Simpan Pengaturan
          </button>
        </div>
      </form>

      {/* 2. Custom Categories Management */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div>
          <h2 className="text-lg font-bold text-brand-ink">
            Manajemen Kategori per Pos
          </h2>
          <p className="text-xs text-slate-500">
            Tambahkan kategori sesuai kebiasaan Anda (maks 40 karakter).
          </p>
        </div>

        <form
          onSubmit={handleAddCategory}
          className="flex flex-col gap-2.5 sm:flex-row"
        >
          <input
            type="text"
            maxLength={40}
            required
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="Nama kategori baru (misal: Langganan Cloud)"
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-cyan focus:outline-none"
          />
          <select
            aria-label="Kelompok pos kategori"
            value={catTarget}
            onChange={(e) =>
              setCatTarget(
                e.target.value as
                  | "income"
                  | "needs"
                  | "wants"
                  | "savings"
                  | "emergency"
              )
            }
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-brand-cyan focus:outline-none"
          >
            <option value="needs">Pos Kebutuhan</option>
            <option value="wants">Pos Keinginan</option>
            <option value="savings">Pos Tabungan</option>
            <option value="emergency">Pos Dana Darurat</option>
            <option value="income">Pemasukan</option>
          </select>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-indigo px-4 py-2 text-xs font-semibold text-white hover:bg-brand-indigo-dark disabled:opacity-50"
          >
            <Plus className="h-4 w-4 text-brand-cyan" />
            Tambah
          </button>
        </form>

        <div className="flex flex-wrap gap-2 pt-2">
          {activeCategories.map((cat) => {
            const groupLabel = cat.bucket_id
              ? BUCKET_METADATA[cat.bucket_id].name
              : "Masuk";
            return (
              <span
                key={cat.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
              >
                <strong className="text-brand-ink">{cat.name}</strong>
                <span className="text-[11px] text-slate-400">
                  ({groupLabel})
                </span>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleArchiveCategory(cat)}
                  title="Arsipkan / hapus kategori"
                  aria-label={`Arsipkan kategori ${cat.name}`}
                  className="ml-0.5 rounded-full p-0.5 text-slate-400 hover:bg-brand-ink hover:text-brand-ink"
                >
                  <Archive className="h-3 w-3" />
                </button>
              </span>
            );
          })}
        </div>
      </section>

      {/* 3. Data Backup (CSV) & Permanent Account Deletion */}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div>
            <h2 className="text-base font-bold text-brand-ink">
              Backup Mandiri (Export CSV)
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Unduh seluruh riwayat transaksi Anda kapan saja dalam format CSV ber-UTF8 BOM yang langsung rapi dibuka di Microsoft Excel maupun Google Sheets.
            </p>
          </div>
          <div className="mt-4">
            <a
              href="/api/export/csv?period=all"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-brand-ink transition hover:bg-slate-50"
            >
              <Download className="h-4 w-4 text-brand-indigo" />
              Unduh Seluruh Transaksi (.CSV)
            </a>
          </div>
        </div>

        <form
          onSubmit={handleDeleteAccount}
          className="rounded-2xl border border-brand-ink bg-brand-ink/40 p-6"
        >
          <h2 className="flex items-center gap-2 text-base font-bold text-brand-ink">
            <AlertTriangle className="h-4 w-4 text-brand-ink" />
            Zona Bahaya — Hapus Akun Permanen
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-brand-ink">
            Tindakan ini menghapus akun autentikasi beserta seluruh transaksi, budget, kategori, dan laporan AI Anda secara permanen tanpa dapat dipulihkan.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder='Ketik "HAPUS AKUN"'
              className="flex-1 rounded-xl border border-brand-ink bg-white px-3 py-2 text-xs font-semibold text-brand-ink placeholder:text-slate-400 focus:border-brand-ink focus:outline-none"
            />
            <button
              type="submit"
              disabled={
                isPending ||
                deleteConfirmText.trim().toUpperCase() !== "HAPUS AKUN"
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-ink px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-ink disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Hapus Permanen
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

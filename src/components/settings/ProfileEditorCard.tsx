"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AtSign,
  Briefcase,
  Calendar,
  Camera,
  Check,
  Loader2,
  Target,
  Trash2,
  Upload,
} from "lucide-react";
import {
  removeAvatarAction,
  updateUserProfileAction,
  uploadAvatarAction,
} from "@/actions/settings";
import { useToast } from "@/components/ui/ToastProvider";
import {
  AVATAR_STYLE_OPTIONS,
  getAvatarStyleClasses,
  type AvatarStyleId,
  type UserProfileData,
} from "@/lib/domain/profile";

/**
 * Center-crops and resizes any selected photo to a crisp 320x320 square JPEG
 * so uploads are fast, sharp, and never distorted.
 */
async function cropSquareAvatarFile(file: File): Promise<File> {
  if (typeof window === "undefined") return file;
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Gagal membaca file gambar."));
      el.src = bitmapUrl;
    });

    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = Math.floor((img.naturalWidth - side) / 2);
    const sy = Math.floor((img.naturalHeight - side) / 2);

    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(img, sx, sy, side, side, 0, 0, 320, 320);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.86)
    );
    if (!blob) return file;

    return new File([blob], "avatar.jpg", { type: "image/jpeg" });
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export function ProfileEditorCard({
  userEmail,
  initialProfile,
  activeBucketsCount,
}: {
  userEmail?: string;
  initialProfile: UserProfileData;
  activeBucketsCount: number;
}) {
  const router = useRouter();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(initialProfile.fullName);
  const [username, setUsername] = useState(initialProfile.username);
  const [occupation, setOccupation] = useState(initialProfile.occupation);
  const [financialGoal, setFinancialGoal] = useState(
    initialProfile.financialGoal
  );
  const [paydayDate, setPaydayDate] = useState<string>(
    initialProfile.paydayDate ? String(initialProfile.paydayDate) : ""
  );
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    initialProfile.avatarUrl
  );
  const [avatarStyle, setAvatarStyle] = useState<AvatarStyleId>(
    initialProfile.avatarStyle
  );
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isSaving, startSaveTransition] = useTransition();

  const activeStyle = getAvatarStyleClasses(avatarStyle);
  const initials = (fullName.trim() || userEmail || "P")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase()
    .slice(0, 2);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Format foto harus JPG, PNG, atau WebP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran file terlalu besar (maksimal 5 MB).");
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const cropped = await cropSquareAvatarFile(file);
      const fd = new FormData();
      fd.append("avatar", cropped);
      const res = await uploadAvatarAction(fd);
      if (res.ok) {
        setAvatarUrl(res.avatarUrl ?? null);
        toast.success(res.message ?? "Foto profil berhasil diperbarui.");
        router.refresh();
      } else {
        toast.error(res.error ?? "Gagal mengunggah foto profil.");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal memproses foto profil."
      );
    } finally {
      setIsUploadingAvatar(false);
    }
  }

  async function handleRemoveAvatar() {
    setIsUploadingAvatar(true);
    try {
      const res = await removeAvatarAction();
      if (res.ok) {
        setAvatarUrl(null);
        toast.success(res.message ?? "Foto profil dihapus.");
        router.refresh();
      } else {
        toast.error(res.error ?? "Gagal menghapus foto profil.");
      }
    } finally {
      setIsUploadingAvatar(false);
    }
  }

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const parsedPayday =
      paydayDate.trim() === ""
        ? null
        : Number.parseInt(paydayDate.trim(), 10);

    startSaveTransition(async () => {
      const res = await updateUserProfileAction({
        full_name: fullName,
        username,
        occupation,
        financial_goal: financialGoal,
        payday_date: Number.isNaN(parsedPayday) ? null : parsedPayday,
        avatar_style: avatarStyle,
      });

      if (res.ok) {
        toast.success(res.message ?? "Profil akun berhasil disimpan.");
        router.refresh();
      } else {
        toast.error(res.error ?? "Gagal menyimpan profil.");
      }
    });
  }

  return (
    <form
      onSubmit={handleSaveProfile}
      className="card-modern overflow-hidden rounded-3xl"
    >
      {/* Animated PORSI Cover Banner */}
      <div className="hero-animated-gradient relative h-28 overflow-hidden sm:h-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-44 w-44 rounded-full bg-[#06B6D4]/25 blur-2xl"
        />
        <div className="relative z-10 flex h-full items-start justify-between p-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-medium text-[#A5F3FC] ring-1 ring-white/15 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#06B6D4]" />
            Profil PORSI · {activeBucketsCount} Pos Aktif
          </span>
          {userEmail ? (
            <span className="hidden rounded-full bg-black/25 px-3 py-1 text-[11px] font-medium text-white/85 backdrop-blur-sm sm:inline-flex">
              {userEmail}
            </span>
          ) : null}
        </div>
      </div>

      {/* Avatar + Live Profile Header */}
      <div className="px-6 pb-6">
        <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            {/* Avatar Frame with Camera Trigger */}
            <div className="relative h-24 w-24 shrink-0">
              <button
                type="button"
                disabled={isUploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
                aria-label="Ubah foto profil"
                className="group relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full ring-4 ring-[#FFFFFF] shadow-lg transition-transform duration-200 hover:scale-[1.02] dark:ring-[#0F172A]"
              >
                {avatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={avatarUrl}
                    alt={fullName || "Foto Profil"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span
                    className={`flex h-full w-full items-center justify-center text-2xl font-semibold tracking-tight ${activeStyle.bgClass} ${activeStyle.textClass}`}
                  >
                    {initials || "P"}
                  </span>
                )}

                <span
                  className={`absolute inset-0 flex items-center justify-center bg-black/45 text-white transition-opacity duration-200 ${
                    isUploadingAvatar
                      ? "opacity-100"
                      : "opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {isUploadingAvatar ? (
                    <Loader2 className="h-6 w-6 animate-spin" />
                  ) : (
                    <Camera className="h-6 w-6" />
                  )}
                </span>
              </button>

              <button
                type="button"
                disabled={isUploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
                title="Unggah foto profil"
                aria-label="Unggah foto profil"
                className="absolute right-0 bottom-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FFFFFF] bg-[#272D73] text-white shadow-sm transition hover:bg-[#1A1F54] dark:border-[#0F172A] dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {/* Live Name / Handle / Role preview */}
            <div className="min-w-0 pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  className="truncate text-xl font-semibold text-[#111827] dark:text-white"
                  style={{ letterSpacing: "-0.02em" }}
                >
                  {fullName.trim() || "Pengguna PORSI"}
                </h2>
                {username.trim() ? (
                  <span className="rounded-full bg-[#06B6D4]/12 px-2.5 py-0.5 text-xs font-medium text-[#0891B2] dark:text-[#22D3EE]">
                    @{username.replace(/^@+/, "").toLowerCase()}
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs text-black/55 dark:text-slate-400">
                {occupation.trim() || "Atur status / pekerjaanmu"}
                {paydayDate ? ` · Gajian tiap tgl ${paydayDate}` : ""}
              </p>
              {financialGoal.trim() ? (
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-black/70 dark:text-slate-300">
                  {financialGoal}
                </p>
              ) : null}
            </div>
          </div>

          {/* Quick Photo Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 pb-1">
            <button
              type="button"
              disabled={isUploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/12 bg-[#FFFFFF]/90 px-4 py-2 text-xs font-medium text-[#111827] transition hover:border-[#272D73]/40 dark:border-white/15 dark:bg-[#0B1120]/80 dark:text-slate-200 dark:hover:border-[#06B6D4]/50"
            >
              <Upload className="h-3.5 w-3.5 text-[#272D73] dark:text-[#22D3EE]" />
              <span>{avatarUrl ? "Ganti Foto" : "Unggah Foto"}</span>
            </button>

            {avatarUrl ? (
              <button
                type="button"
                disabled={isUploadingAvatar}
                onClick={handleRemoveAvatar}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-300/80 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700 transition hover:bg-red-100 dark:border-red-500/35 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Hapus Foto</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Initials Avatar Theme Selector (when no photo or as fallback) */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-[#F5F5F5]/80 px-4 py-3 dark:border-white/10 dark:bg-[#0B1120]/50">
          <div>
            <p className="text-xs font-medium text-[#111827] dark:text-white">
              Warna Avatar Inisial
            </p>
            <p className="text-[11px] text-black/55 dark:text-slate-400">
              Dipakai saat tidak menggunakan foto profil (JPG/PNG/WebP maks 5 MB).
            </p>
          </div>
          <div className="flex items-center gap-2">
            {AVATAR_STYLE_OPTIONS.map((opt) => {
              const selected = avatarStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  title={opt.label}
                  aria-label={`Pilih warna avatar ${opt.label}`}
                  onClick={() => setAvatarStyle(opt.id)}
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-transform hover:scale-110 ${opt.bgClass} ${
                    selected
                      ? "ring-2 ring-[#06B6D4] ring-offset-2 ring-offset-[#F5F5F5] dark:ring-offset-[#0B1120]"
                      : ""
                  }`}
                >
                  {selected ? (
                    <Check
                      className={`h-3.5 w-3.5 ${opt.textClass}`}
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Editable Social-Style Profile Fields */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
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
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-brand-ink placeholder:text-slate-400 focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-username"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Username (Opsional)
            </label>
            <div className="relative">
              <AtSign className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="profile-username"
                type="text"
                maxLength={30}
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value.replace(/[^a-zA-Z0-9._]/g, ""))
                }
                placeholder="maulana.finance"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3.5 text-sm font-medium text-brand-ink placeholder:text-slate-400 focus:border-brand-cyan focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-occupation"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Status / Pekerjaan
            </label>
            <div className="relative">
              <Briefcase className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="profile-occupation"
                type="text"
                maxLength={60}
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="Contoh: Software Engineer / Freelancer"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3.5 text-sm font-medium text-brand-ink placeholder:text-slate-400 focus:border-brand-cyan focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-payday"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Tanggal Gajian / Siklus (1–31)
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="profile-payday"
                type="number"
                min={1}
                max={31}
                value={paydayDate}
                onChange={(e) => setPaydayDate(e.target.value)}
                placeholder="Contoh: 25"
                className="money-nums w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3.5 text-sm font-medium text-brand-ink placeholder:text-slate-400 focus:border-brand-cyan focus:outline-none"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="profile-goal"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                <Target className="h-3.5 w-3.5 text-[#0891B2] dark:text-[#22D3EE]" />
                <span>Target Finansial / Bio Singkat</span>
              </label>
              <span className="money-nums text-[11px] text-slate-400">
                {financialGoal.length}/140
              </span>
            </div>
            <textarea
              id="profile-goal"
              rows={2}
              maxLength={140}
              value={financialGoal}
              onChange={(e) => setFinancialGoal(e.target.value)}
              placeholder="Contoh: Penuhi Dana Darurat 6 bulan & sisihkan uang dingin rutin ke Emas + SBN."
              className="w-full resize-none rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-slate-400 focus:border-brand-cyan focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end border-t border-black/[0.06] pt-5 dark:border-white/10">
          <button
            type="submit"
            disabled={isSaving || isUploadingAvatar}
            className="porsi-btn-interactive inline-flex items-center gap-2 rounded-full bg-[#272D73] px-7 py-2.5 text-sm font-medium text-white hover:bg-[#1A1F54] disabled:opacity-50 dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>{isSaving ? "Menyimpan..." : "Simpan Profil"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}

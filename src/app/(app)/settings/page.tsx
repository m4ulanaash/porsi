import type { Metadata } from "next";
import Link from "next/link";
import { requireAppUser } from "@/lib/supabase/guard";
import { extractUserProfile } from "@/lib/domain/profile";
import { SettingsView } from "@/components/settings/SettingsView";
import type { Category } from "@/types/domain";
import type { CustomBucketItem } from "@/actions/budgets";

export const metadata: Metadata = {
  title: "Pengaturan & Kontrol Data",
};

export default async function SettingsPage() {
  const { supabase, user, settings } = await requireAppUser();

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("user_id", user.id)
    .order("is_system_default", { ascending: false })
    .order("name", { ascending: true });

  const savedCustomBuckets: CustomBucketItem[] =
    Array.isArray(user.user_metadata?.porsi_custom_buckets) &&
    user.user_metadata.porsi_custom_buckets.length >= 2
      ? (user.user_metadata.porsi_custom_buckets as CustomBucketItem[])
      : [
          { id: "needs", name: "Kebutuhan", pct: settings.default_needs_pct, coreBucket: "needs" },
          { id: "wants", name: "Keinginan", pct: settings.default_wants_pct, coreBucket: "wants" },
          { id: "savings", name: "Tabungan", pct: settings.default_savings_pct, coreBucket: "savings" },
          { id: "emergency", name: "Dana Darurat", pct: settings.default_emergency_pct, coreBucket: "emergency" },
        ];

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1 text-xs font-medium text-[#0891B2] dark:text-[#22D3EE]">
          Kontrol Akun &amp; Privasi
        </p>
        <h1
          className="text-3xl font-medium leading-tight text-[#111827] dark:text-white"
          style={{ letterSpacing: "-0.03em" }}
        >
          Pengaturan &amp; Privasi Data
        </h1>
        <p className="mt-1 text-sm text-black/60 dark:text-slate-400">
          Kelola profil akun, susunan {savedCustomBuckets.length} pos aktif, target Dana Darurat, profil risiko, kategori, ekspor CSV, dan akun Anda.
        </p>
      </div>

      {/* Active Multi-Pos Summary synced with /budget */}
      <div className="card-modern flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-semibold text-[#111827] dark:text-white">
            Konfigurasi Pos Aktif ({savedCustomBuckets.length} Pos)
          </h2>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {savedCustomBuckets.map((b) => (
              <span
                key={b.id}
                className="money-nums rounded-full border border-[#06B6D4]/30 bg-[#ECFEFF] px-3 py-1 text-xs font-medium text-[#272D73] dark:border-[#06B6D4]/35 dark:bg-[#06B6D4]/15 dark:text-[#22D3EE]"
              >
                {b.name} · {b.pct}%
              </span>
            ))}
          </div>
        </div>
        <Link
          href="/budget"
          className="porsi-btn-interactive inline-flex shrink-0 items-center justify-center rounded-full bg-[#272D73] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#1A1F54] dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
        >
          Ubah Jumlah &amp; Preset Pos →
        </Link>
      </div>

      <SettingsView
        settings={settings}
        categories={(categories ?? []) as Category[]}
        userEmail={user.email}
        initialProfile={extractUserProfile(user.user_metadata, user.email)}
        activeBucketsCount={savedCustomBuckets.length}
      />
    </div>
  );
}

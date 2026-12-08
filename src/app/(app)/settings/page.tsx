import type { Metadata } from "next";
import Link from "next/link";
import { requireAppUser } from "@/lib/supabase/guard";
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
        <h1 className="text-2xl font-extrabold tracking-tight text-brand-ink">
          Pengaturan &amp; Privasi Data
        </h1>
        <p className="mt-0.5 text-sm text-slate-600">
          Kelola profil akun, susunan {savedCustomBuckets.length} pos aktif, target Dana Darurat, profil risiko, kategori, ekspor CSV, dan akun Anda.
        </p>
      </div>

      {/* Active Multi-Pos Summary synced with /budget */}
      <div className="card-modern flex flex-col justify-between gap-3 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-extrabold text-brand-ink">
            Konfigurasi Pos Aktif ({savedCustomBuckets.length} Pos)
          </h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {savedCustomBuckets.map((b) => (
              <span
                key={b.id}
                className="money-nums rounded-full border border-brand-cyan/35 bg-brand-cyan-light px-2.5 py-1 text-xs font-bold text-brand-indigo dark:text-brand-cyan"
              >
                {b.name} · {b.pct}%
              </span>
            ))}
          </div>
        </div>
        <Link
          href="/budget"
          className="inline-flex shrink-0 items-center justify-center rounded-xl bg-brand-indigo px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-indigo-dark"
        >
          Ubah Jumlah &amp; Preset Pos →
        </Link>
      </div>

      <SettingsView
        settings={settings}
        categories={(categories ?? []) as Category[]}
        userEmail={user.email}
        initialFullName={
          typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : ""
        }
        initialOccupation={
          typeof user.user_metadata?.occupation === "string"
            ? user.user_metadata.occupation
            : ""
        }
      />
    </div>
  );
}

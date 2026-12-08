import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  PieChart,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";

export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string }>;
}) {
  const params = await searchParams;

  return (
    <div>
      {params.deleted === "1" ? (
        <div className="mx-auto mt-6 max-w-3xl px-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-brand-cyan bg-brand-cyan/15 p-3.5 text-sm font-medium text-brand-cyan">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-cyan" />
            <span>
              Akun dan seluruh data finansial Anda telah dihapus secara permanen.
            </span>
          </div>
        </div>
      ) : null}

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-brand-cyan/15-light px-3.5 py-1.5 text-xs font-bold text-brand-indigo">
              <Sparkles className="h-3.5 w-3.5 text-brand-cyan-dark" />
              Disiplin 4 Pos Bulanan + Gemini AI Advisor
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-brand-ink sm:text-5xl">
              Bagi Porsi Gaji Sejak Awal Bulan,{" "}
              <span className="text-brand-indigo">Anti Kebablasan</span> Sampai Akhir Bulan.
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              PORSI memisahkan pengeluaran konsumtif dari setoran Tabungan &amp; Dana Darurat, memberi tahu sisa jatah tiap pos secara real-time, menilai kesiapan investasi uang dingin, dan mengevaluasi kebiasaan Anda dengan AI di akhir bulan.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-indigo px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-indigo-dark"
              >
                Mulai Atur Porsi (&lt; 30 Detik)
                <ArrowRight className="h-4 w-4 text-brand-cyan" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Masuk ke Dashboard
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-brand-cyan-dark" />
                Data terisolasi penuh (PostgreSQL RLS)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-brand-cyan-dark" />
                Catat transaksi &lt; 10 detik
              </span>
            </div>
          </div>

          {/* Interactive-style Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-md">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-semibold text-slate-400">
                    Ilustrasi Porsi 50 / 20 / 20 / 10
                  </p>
                  <p className="money-nums text-lg font-extrabold text-brand-ink">
                    Pemasukan Rp8.000.000
                  </p>
                </div>
                <span className="rounded-full bg-brand-cyan/15 px-3 py-1 text-xs font-bold text-brand-cyan">
                  Skor AI: 84/100
                </span>
              </div>

              <div className="mt-4 space-y-3.5">
                {[
                  {
                    name: "Kebutuhan (50%)",
                    val: "Rp3.650.000 / Rp4.000.000",
                    pct: 91,
                    color: "bg-brand-indigo",
                  },
                  {
                    name: "Keinginan (20%)",
                    val: "Rp1.100.000 / Rp1.600.000",
                    pct: 68,
                    color: "bg-brand-cyan/15",
                  },
                  {
                    name: "Tabungan (20%)",
                    val: "Tersetor Rp1.600.000 ✓",
                    pct: 100,
                    color: "bg-brand-cyan/15",
                  },
                  {
                    name: "Dana Darurat (10%)",
                    val: "Tersetor Rp800.000 ✓",
                    pct: 100,
                    color: "bg-brand-indigo",
                  },
                ].map((b) => (
                  <div key={b.name}>
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-brand-ink">{b.name}</span>
                      <span className="money-nums text-slate-600">{b.val}</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${b.color}`}
                        style={{ width: `${b.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-2xl bg-brand-indigo p-4 text-xs leading-relaxed text-white">
                <strong className="text-brand-cyan">
                  Status Investasi — Siap Bertahap:
                </strong>{" "}
                Dana Darurat mencapai 65% target. Estimasi uang dingin aman Rp615.000/bulan untuk Emas / RDPU / SBN.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Pillars Section */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-surface-bg p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-indigo text-brand-cyan">
                <PieChart className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-brand-ink">
                Akuntansi 4 Pos yang Jujur
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Setoran ke Tabungan &amp; Dana Darurat tidak dihitung sebagai pengeluaran konsumtif boros, tetapi tetap mengurangi sisa kas bebas dompet secara akurat.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-surface-bg p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-indigo text-brand-cyan">
                <TrendingUp className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-brand-ink">
                Indikator Kesiapan Investasi
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Ukur secara objektif apakah Anda masih perlu fokus Dana Darurat atau sudah aman menyisihkan uang dingin ke Emas, SBN, Saham, hingga porsi kecil BTC.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-surface-bg p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-indigo text-brand-cyan">
                <Sparkles className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-brand-ink">
                Gemini AI Monthly Advisor
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Temukan kebocoran transaksi kecil yang menumpuk dan terapkan rekomendasi rasio porsi bulan depan hanya dalam 1 klik.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

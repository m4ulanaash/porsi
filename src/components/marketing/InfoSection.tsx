import Link from "next/link";
import { ArrowRight } from "lucide-react";

const FEATURE_CARD_IMAGE_URL = "/landing/savings-growth.jpg";

export function InfoSection({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean;
}) {
  return (
    <section
      id="alokasi-pos"
      className="bg-[#F5F5F5] px-6 py-24 transition-colors duration-200 dark:bg-[#0B1120]"
    >
      <div className="mx-auto max-w-[88rem]">
        {/* Row 1 */}
        <div className="mb-16 grid grid-cols-1 items-start gap-12 md:grid-cols-2">
          <div>
            <h2
              className="mb-8 text-4xl font-medium leading-tight text-[#111827] md:text-5xl dark:text-white"
              style={{ letterSpacing: "-0.03em" }}
            >
              Bukan Sekadar{" "}
              <br />
              Catat Pengeluaran.
            </h2>

            <Link
              href={isAuthenticated ? "/dashboard" : "/register"}
              className="porsi-btn-interactive group inline-flex items-center gap-3 rounded-full bg-[#272D73] py-2 pl-8 pr-2 text-base font-medium text-white hover:bg-[#1A1F54] dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
            >
              <span>
                {isAuthenticated ? "Buka Dashboard" : "Coba Gratis Sekarang"}
              </span>
              <span className="rounded-full bg-[#FFFFFF] p-2 transition-all duration-300 group-hover:scale-105 group-hover:bg-[#06B6D4] dark:bg-[#0B1120] dark:group-hover:bg-[#FFFFFF]">
                <ArrowRight className="h-5 w-5 text-[#272D73] transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white dark:text-[#06B6D4] dark:group-hover:text-[#0B1120]" />
              </span>
            </Link>
          </div>

          <p className="text-2xl leading-relaxed text-black/70 md:text-3xl dark:text-slate-300">
            PORSI memisahkan jatah belanja dari tabungan dan dana darurat sejak
            hari pertama. Atur jumlah pos sesukamu — tahu persis mana yang aman
            dibelanjakan dan mana yang siap bertumbuh.
          </p>
        </div>

        {/* Row 2 — 4-col asymmetric card grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1 (spans 2 cols on lg) */}
          <div className="relative overflow-hidden rounded-2xl bg-[#ECF2F8] sm:col-span-2 lg:col-span-2 dark:border dark:border-white/10 dark:bg-[#0F172A]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={FEATURE_CARD_IMAGE_URL}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover object-right dark:opacity-75 dark:brightness-[0.82] dark:contrast-[1.06]"
            />
            <div className="relative z-10 flex min-h-80 flex-col justify-between bg-gradient-to-r from-[#F4F7FB]/85 via-[#F4F7FB]/35 to-transparent p-7 dark:from-[#0B1120]/95 dark:via-[#0B1120]/75 dark:to-[#0B1120]/25">
              <h3
                className="text-2xl font-medium leading-snug text-[#111827] dark:text-white"
                style={{ letterSpacing: "-0.02em" }}
              >
                Tahu Kapan Siap Investasi
              </h3>

              <p className="max-w-xs text-base leading-relaxed text-black/75 dark:text-slate-200">
                Bukan sekadar menebak. PORSI mengukur pondasi Dana Darurat dan
                menghitung uang dingin amanmu untuk Emas, SBN, RDPU, hingga
                Saham.
              </p>
            </div>
          </div>

          {/* Card 2 — Animated Dashboard-style PORSI Flowing Gradient */}
          <div className="hero-animated-gradient relative flex min-h-80 flex-col justify-between overflow-hidden rounded-2xl p-7 shadow-xl shadow-brand-indigo/15 transition-transform duration-300 hover:-translate-y-1 dark:ring-1 dark:ring-white/10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[#06B6D4]/25 blur-2xl"
            />
            <div className="relative z-10 flex items-start justify-between gap-4">
              <h3
                className="text-2xl font-medium leading-snug text-white"
                style={{ letterSpacing: "-0.02em" }}
              >
                Catat di Bawah{" "}
                <br />
                10 Detik.
              </h3>
              <span
                className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#06B6D4] shadow-[0_0_12px_rgba(6,182,212,0.85)]"
                aria-hidden="true"
              />
            </div>

            <p className="relative z-10 text-base leading-relaxed text-white/80">
              Tanpa sambung rekening bank, tanpa PIN, tanpa ribet. Satu klik
              catat transaksi dan langsung lihat sisa jatah tiap pos secara
              real-time.
            </p>
          </div>

          {/* Card 3 — Animated Dashboard-style PORSI Flowing Gradient (staggered phase) */}
          <div
            className="hero-animated-gradient relative flex min-h-80 flex-col justify-between overflow-hidden rounded-2xl p-7 shadow-xl shadow-brand-indigo/15 transition-transform duration-300 hover:-translate-y-1 dark:ring-1 dark:ring-white/10"
            style={{ animationDelay: "-3s" }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[#06B6D4]/25 blur-2xl"
            />
            <div className="relative z-10 flex items-start justify-between gap-4">
              <h3
                className="text-2xl font-medium leading-snug text-white"
                style={{ letterSpacing: "-0.02em" }}
              >
                Bongkar Bocor{" "}
                <br />
                dengan AI.
              </h3>
              <span
                className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#06B6D4] shadow-[0_0_12px_rgba(6,182,212,0.85)]"
                aria-hidden="true"
              />
            </div>

            <p className="relative z-10 text-base leading-relaxed text-white/80">
              Setiap akhir bulan, Gemini AI membedah pengeluaran kecil yang
              menguras dompet dan menyusun rekomendasi rasio baru dalam 1 klik.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

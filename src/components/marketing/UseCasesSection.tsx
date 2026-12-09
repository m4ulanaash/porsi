import Link from "next/link";
import { ArrowRight } from "lucide-react";

const USE_CASES_VISUAL_SRC = "/landing/usecase-monthly.jpg";

const USE_CASE_HIGHLIGHTS = [
  {
    title: "Karyawan Gajian",
    desc: "Pecah gaji sejak tanggal muda agar akhir bulan tetap tenang tanpa drama boncos.",
  },
  {
    title: "Freelancer & Kreator",
    desc: "Bebas atur jumlah & rasio pos sesuai pemasukan proyek yang dinamis.",
  },
  {
    title: "Siap Naik Level",
    desc: "Kunci pondasi Dana Darurat dulu, lalu pantau nominal uang dingin yang aman diinvestasikan.",
  },
] as const;

export function UseCasesSection({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean;
}) {
  return (
    <section
      id="ai-advisor"
      className="bg-[#F5F5F5] px-6 py-20 transition-colors duration-200 dark:bg-[#0B1120]"
    >
      <div className="mx-auto grid max-w-[88rem] grid-cols-1 items-stretch gap-10 md:grid-cols-2">
        {/* Left column — balanced height with crisp scenario highlights */}
        <div className="flex flex-col justify-between md:pr-10 md:py-2">
          <div>
            <p className="mb-2 text-sm font-medium text-[#0891B2] dark:text-[#22D3EE]">
              Dirancang untuk Ritme Keuanganmu
            </p>

            <h2
              className="mb-5 text-4xl font-medium leading-[1.06] text-[#111827] md:text-5xl dark:text-white"
              style={{ letterSpacing: "-0.04em" }}
            >
              Satu Sistem,{" "}
              <br />
              Semua Gaya Atur Uang.
            </h2>

            <p className="max-w-md text-base leading-relaxed text-black/65 dark:text-slate-300">
              Pemasukan tetap maupun fleksibel — PORSI membantu setiap rupiah
              punya tujuan jelas sejak hari pertama masuk dompet.
            </p>
          </div>

          <div className="mt-8 space-y-4 border-t border-black/10 pt-6 dark:border-white/10">
            {USE_CASE_HIGHLIGHTS.map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <span
                  className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#06B6D4] shadow-[0_0_8px_rgba(6,182,212,0.75)]"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-sm font-semibold text-[#111827] dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-black/60 dark:text-slate-400">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column — compact, well-proportioned visual card */}
        <div className="relative flex min-h-[440px] flex-col justify-between overflow-hidden rounded-3xl bg-[#EEF3F8] md:min-h-[490px] dark:border dark:border-white/10 dark:bg-[#0F172A]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={USE_CASES_VISUAL_SRC}
            alt=""
            aria-hidden="true"
            className="porsi-visual-breathe absolute inset-0 h-full w-full object-cover object-bottom dark:opacity-75 dark:brightness-[0.8] dark:contrast-[1.06]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#F4F7FB]/90 via-[#F4F7FB]/45 to-transparent dark:from-[#0B1120]/95 dark:via-[#0B1120]/70 dark:to-[#0B1120]/20"
          />

          <div className="relative z-10 p-8 md:p-10">
            <h3
              className="mb-4 text-3xl font-medium leading-tight text-[#111827] md:text-4xl dark:text-white"
              style={{ letterSpacing: "-0.03em" }}
            >
              Gaji Aman,{" "}
              <br />
              Masa Depan Jalan.
            </h3>

            <p className="mb-6 max-w-md text-base leading-relaxed text-black/75 dark:text-slate-200">
              Alokasikan pemasukan ke pos budget pilihanmu sendiri, jaga batas
              belanja harian secara real-time, dan dapatkan skor kesehatan
              finansial dari Gemini AI setiap akhir bulan.
            </p>

            <Link
              href={isAuthenticated ? "/dashboard" : "/register"}
              className="group inline-flex items-center gap-3 text-base font-medium text-[#111827] dark:text-white"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFFFF]/90 backdrop-blur transition-all duration-300 group-hover:scale-105 group-hover:bg-[#06B6D4] dark:bg-[#111827]/85 dark:ring-1 dark:ring-white/15 dark:group-hover:bg-[#06B6D4]">
                <ArrowRight className="h-4 w-4 text-[#272D73] transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white dark:text-[#06B6D4] dark:group-hover:text-[#0B1120]" />
              </span>
              <span className="transition-colors duration-200 group-hover:text-[#272D73] dark:group-hover:text-[#22D3EE]">
                {isAuthenticated
                  ? "Masuk ke Dashboard"
                  : "Mulai atur porsi dalam 30 detik"}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

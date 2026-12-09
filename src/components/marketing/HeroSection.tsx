import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import { HeroAnimatedBackdrop } from "./HeroAnimatedBackdrop";

interface MarqueeBrand {
  label: string;
  style: CSSProperties;
}

const HERO_PILLARS: MarqueeBrand[] = [
  {
    label: "Catat < 10 Detik",
    style: {
      fontFamily: "Georgia, serif",
      fontWeight: 700,
      letterSpacing: "-0.02em",
      fontSize: "15px",
    },
  },
  {
    label: "Pos Fleksibel",
    style: {
      fontFamily: "Arial, sans-serif",
      fontWeight: 900,
      letterSpacing: "0.08em",
      fontSize: "13px",
      textTransform: "uppercase",
    },
  },
  {
    label: "Anti Bocor",
    style: {
      fontFamily: "'Trebuchet MS', sans-serif",
      fontWeight: 600,
      letterSpacing: "0.01em",
      fontSize: "15px",
      fontStyle: "italic",
    },
  },
  {
    label: "Gemini AI",
    style: {
      fontFamily: "'Courier New', monospace",
      fontWeight: 700,
      letterSpacing: "0.12em",
      fontSize: "13px",
      textTransform: "uppercase",
    },
  },
  {
    label: "Uang Dingin",
    style: {
      fontFamily: "Palatino, 'Book Antiqua', serif",
      fontWeight: 400,
      letterSpacing: "-0.01em",
      fontSize: "16px",
    },
  },
  {
    label: "Tanpa m-Banking",
    style: {
      fontFamily: "Impact, 'Arial Narrow', sans-serif",
      fontWeight: 400,
      letterSpacing: "0.04em",
      fontSize: "14px",
    },
  },
  {
    label: "Siap Investasi",
    style: {
      fontFamily: "Verdana, sans-serif",
      fontWeight: 700,
      letterSpacing: "-0.03em",
      fontSize: "13px",
    },
  },
];

export function HeroSection({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean;
}) {
  return (
    <section className="relative flex flex-1 flex-col items-center justify-between overflow-hidden px-6 pt-24 pb-8 sm:pt-28 sm:pb-10">
      <HeroAnimatedBackdrop />

      {/* Centered editorial headline, subtitle, and CTAs */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-3xl flex-col items-center py-6 text-center">
        <h1
          className="mb-5 text-5xl font-medium leading-[1.05] text-[#111827] sm:text-6xl md:text-7xl dark:text-white"
          style={{ letterSpacing: "-0.04em" }}
        >
          Gaji Masuk,{" "}
          <br />
          Langsung Terarah.
        </h1>

        <p
          className="mb-9 max-w-xl text-base leading-relaxed text-[#111827]/75 sm:text-lg dark:text-slate-200/85"
          style={{
            fontFamily:
              "var(--font-inter), 'Inter', ui-sans-serif, system-ui, sans-serif",
          }}
        >
          Jangan tunggu akhir bulan baru sadar uang habis ke mana. Bagi pos
          budget sesukamu, catat transaksi di bawah 10 detik, dan biarkan Gemini
          AI mengawal arus kas hingga kesiapan investasimu.
        </p>

        <div className="flex items-center justify-center">
          <Link
            href={isAuthenticated ? "/dashboard" : "/register"}
            className="porsi-btn-interactive group inline-flex items-center gap-3 rounded-full bg-[#272D73] py-2 pl-8 pr-2 text-base font-medium text-white hover:bg-[#1A1F54] md:text-lg dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
          >
            <span>
              {isAuthenticated ? "Buka Dashboard" : "Atur Porsi Gratis"}
            </span>
            <span className="rounded-full bg-[#FFFFFF] p-2 transition-all duration-300 group-hover:scale-105 group-hover:bg-[#06B6D4] dark:bg-[#0B1120] dark:group-hover:bg-[#FFFFFF]">
              <ArrowRight className="h-5 w-5 text-[#272D73] transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-white dark:text-[#06B6D4] dark:group-hover:text-[#0B1120]" />
            </span>
          </Link>
        </div>
      </div>

      {/* Centered bottom marquee */}
      <div className="relative z-10 mx-auto w-full max-w-xl shrink-0 overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <div
          className="porsi-marquee-track items-center"
          aria-label="Pilar utama PORSI"
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {HERO_PILLARS.map((item) => (
                <span
                  key={`${dup}-${item.label}`}
                  className="mx-7 shrink-0 whitespace-nowrap leading-normal text-[#111827]/70 dark:text-slate-300/80"
                  style={item.style}
                >
                  {item.label}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

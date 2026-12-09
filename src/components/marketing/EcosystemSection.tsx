import type { CSSProperties } from "react";

interface EcosystemItem {
  label: string;
  style: CSSProperties;
}

const ECOSYSTEM_ITEMS: EcosystemItem[] = [
  {
    label: "PostgreSQL RLS",
    style: {
      fontFamily: "'Times New Roman', serif",
      fontWeight: 400,
      letterSpacing: "0.02em",
      fontSize: "14px",
    },
  },
  {
    label: "GEMINI AI",
    style: {
      fontFamily: "'Arial Black', Arial, sans-serif",
      fontWeight: 900,
      letterSpacing: "0.08em",
      fontSize: "16px",
    },
  },
  {
    label: "SBN & RDPU",
    style: {
      fontFamily: "Impact, 'Arial Narrow', sans-serif",
      fontWeight: 700,
      letterSpacing: "0.05em",
      fontSize: "18px",
    },
  },
  {
    label: "Emas Digital",
    style: {
      fontFamily: "Georgia, serif",
      fontWeight: 600,
      letterSpacing: "-0.02em",
      fontSize: "17px",
    },
  },
  {
    label: "Zero Bank Access",
    style: {
      fontFamily: "Helvetica, Arial, sans-serif",
      fontWeight: 700,
      letterSpacing: "-0.01em",
      fontSize: "15px",
    },
  },
  {
    label: "EXPORT CSV",
    style: {
      fontFamily: "Verdana, sans-serif",
      fontWeight: 700,
      letterSpacing: "0.06em",
      fontSize: "14px",
      textTransform: "uppercase",
    },
  },
  {
    label: "SHA-256 HASH",
    style: {
      fontFamily: "'Courier New', monospace",
      fontWeight: 700,
      letterSpacing: "0.18em",
      fontSize: "14px",
    },
  },
  {
    label: "Saham & ETF",
    style: {
      fontFamily: "Palatino, 'Book Antiqua', serif",
      fontWeight: 500,
      letterSpacing: "0.03em",
      fontSize: "15px",
    },
  },
];

export function EcosystemSection() {
  return (
    <section
      id="keamanan"
      className="bg-[#F5F5F5] px-6 py-4 transition-colors duration-200 dark:bg-[#0B1120]"
    >
      <div className="mx-auto grid max-w-[88rem] grid-cols-1 items-center gap-8 md:grid-cols-4">
        <p className="text-base leading-relaxed text-black/70 dark:text-slate-300">
          Privasi terjaga penuh,{" "}
          <br />
          tanpa akses rekening bank.
        </p>

        <div className="overflow-hidden py-1 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] md:col-span-3">
          <div
            className="porsi-backers-track items-center"
            aria-label="Standar keamanan dan instrumen edukasi PORSI"
          >
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-center">
                {ECOSYSTEM_ITEMS.map((item) => (
                  <span
                    key={`${dup}-${item.label}`}
                    className="mx-10 shrink-0 whitespace-nowrap leading-normal text-black/50 dark:text-slate-400"
                    style={item.style}
                  >
                    {item.label}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

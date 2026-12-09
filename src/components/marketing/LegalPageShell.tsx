import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { PorsiLogoIcon } from "@/components/marketing/PorsiLogoIcon";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function LegalPageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#F5F5F5] text-[#111827] transition-colors duration-200 dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      <header className="border-b border-black/[0.07] bg-[#F5F5F5]/85 backdrop-blur-xl dark:border-white/10 dark:bg-[#0B1120]/85">
        <div className="mx-auto flex h-18 max-w-[88rem] items-center justify-between px-6">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <ThemeToggle variant="segmented" />
            <Link
              href="/login"
              className="porsi-btn-interactive inline-flex items-center justify-center rounded-full bg-[#272D73] px-6 py-2 text-sm font-medium text-white hover:bg-[#1A1F54] dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
            >
              Masuk
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#F5F5F5] px-6 pb-12 pt-4 transition-colors duration-200 dark:bg-[#0B1120]">
        <div className="mx-auto flex max-w-[88rem] flex-col items-start justify-between gap-4 border-t border-black/10 pt-8 text-sm text-black/55 sm:flex-row sm:items-center dark:border-white/10 dark:text-slate-400">
          <div className="flex items-center gap-2.5">
            <PorsiLogoIcon className="h-5 w-5 shrink-0" />
            <p>
              &copy; {new Date().getFullYear()} PORSI. Alat bantu edukasi &amp;
              perencanaan keuangan pribadi (bukan penasihat investasi
              berlisensi).
            </p>
          </div>
          <div className="flex items-center gap-6 font-medium text-black/70 dark:text-slate-300">
            <Link
              href="/privacy"
              className="transition-colors duration-200 hover:text-[#272D73] dark:hover:text-[#22D3EE]"
            >
              Kebijakan Privasi
            </Link>
            <Link
              href="/terms"
              className="transition-colors duration-200 hover:text-[#272D73] dark:hover:text-[#22D3EE]"
            >
              Syarat &amp; Ketentuan
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

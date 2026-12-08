import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface-bg">
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <BrandLogo subtitle="4 Pos Keuangan & AI Advisor" />
          <div className="flex items-center gap-2.5">
            <ThemeToggle compact />
            <Link
              href="/login"
              className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-brand-indigo px-4 py-2 text-sm font-semibold text-white shadow-2xs transition hover:bg-brand-indigo-dark"
            >
              Mulai Gratis
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>
            &copy; {new Date().getFullYear()} PORSI. Alat bantu edukasi &amp; perencanaan keuangan pribadi (bukan penasihat investasi berlisensi).
          </p>
          <div className="flex items-center gap-5 font-semibold">
            <Link href="/privacy" className="hover:text-brand-indigo">
              Kebijakan Privasi
            </Link>
            <Link href="/terms" className="hover:text-brand-indigo">
              Syarat, Ketentuan &amp; Disclaimer
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

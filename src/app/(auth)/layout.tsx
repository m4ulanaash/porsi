import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { AmbientFinanceBackground } from "@/components/layout/AmbientFinanceBackground";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-[#F5F5F5] text-[#111827] transition-colors duration-200 dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      <AmbientFinanceBackground />

      <header className="relative z-10 mx-auto flex w-full max-w-[88rem] items-center justify-between px-6 py-5">
        <BrandLogo />
        <div className="flex items-center gap-3">
          <ThemeToggle variant="segmented" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#FFFFFF]/80 px-4 py-2 text-sm font-medium text-black/70 backdrop-blur transition-colors hover:border-[#272D73]/40 hover:text-[#272D73] dark:border-white/15 dark:bg-[#111827]/80 dark:text-slate-300 dark:hover:border-[#06B6D4]/50 dark:hover:text-[#22D3EE]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Beranda</span>
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">
        {children}
      </main>
    </div>
  );
}

export const dynamic = "force-dynamic";

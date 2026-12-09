import Link from "next/link";
import { LogOut } from "lucide-react";
import { signOutAction } from "@/actions/auth";
import { PorsiLogoIcon } from "./PorsiLogoIcon";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const NAV_LINKS = [
  { label: "Alokasi Pos", href: "#alokasi-pos" },
  { label: "Keamanan", href: "#keamanan" },
  { label: "AI Advisor", href: "#ai-advisor" },
  { label: "Privasi", href: "/privacy" },
  { label: "Ketentuan", href: "/terms" },
] as const;

export function LandingNavbar({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean;
}) {
  return (
    <nav className="absolute top-0 left-0 right-0 z-20 px-6 py-4">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-[#111827] transition-opacity duration-200 hover:opacity-85 dark:text-white"
        >
          <PorsiLogoIcon className="h-7 w-7 shrink-0" />
          <span className="text-2xl font-medium tracking-tight text-[#111827] dark:text-white">
            PORSI
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((item) =>
            item.href.startsWith("#") ? (
              <a
                key={item.label}
                href={item.href}
                className="text-base font-medium text-gray-700 transition-colors duration-200 hover:text-[#272D73] dark:text-slate-300 dark:hover:text-[#06B6D4]"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className="text-base font-medium text-gray-700 transition-colors duration-200 hover:text-[#272D73] dark:text-slate-300 dark:hover:text-[#06B6D4]"
              >
                {item.label}
              </Link>
            ),
          )}
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <ThemeToggle variant="segmented" />
          {isAuthenticated ? (
            <form action={signOutAction}>
              <button
                type="submit"
                title="Keluar (Logout)"
                aria-label="Keluar (Logout)"
                className="inline-flex items-center gap-1.5 rounded-full border border-black/12 bg-[#FFFFFF]/85 px-4 py-2.5 text-sm font-medium text-black/75 backdrop-blur transition-colors duration-200 hover:border-red-400/60 hover:bg-red-50 hover:text-red-600 dark:border-white/15 dark:bg-[#111827]/80 dark:text-slate-200 dark:hover:border-red-400/50 dark:hover:bg-red-950/40 dark:hover:text-red-300"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </form>
          ) : null}
          <Link
            href={isAuthenticated ? "/dashboard" : "/login"}
            className="porsi-btn-interactive inline-flex items-center justify-center rounded-full bg-[#272D73] px-7 py-2.5 text-base font-medium text-white hover:bg-[#1A1F54] dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
          >
            {isAuthenticated ? "Dashboard" : "Masuk"}
          </Link>
        </div>
      </div>
    </nav>
  );
}

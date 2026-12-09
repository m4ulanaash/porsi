import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { LandingNavbar } from "@/components/marketing/LandingNavbar";
import { HeroSection } from "@/components/marketing/HeroSection";
import { InfoSection } from "@/components/marketing/InfoSection";
import { EcosystemSection } from "@/components/marketing/EcosystemSection";
import { UseCasesSection } from "@/components/marketing/UseCasesSection";
import { PorsiLogoIcon } from "@/components/marketing/PorsiLogoIcon";

export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string; code?: string; next?: string }>;
}) {
  const params = await searchParams;

  // Fallback guard in case OAuth returns to root with ?code=...
  if (params.code) {
    const query = new URLSearchParams({ code: params.code });
    if (params.next) {
      query.set("next", params.next);
    }
    redirect(`/auth/callback?${query.toString()}`);
  }

  let isAuthenticated = false;
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isAuthenticated = Boolean(user);
    } catch {
      isAuthenticated = false;
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F5] text-[#111827] transition-colors duration-200 dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      {params.deleted === "1" ? (
        <div className="pointer-events-none fixed top-20 left-0 right-0 z-30 flex justify-center px-6">
          <div className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-[#06B6D4]/40 bg-[#FFFFFF]/95 px-5 py-2.5 text-sm font-medium text-[#272D73] shadow-sm backdrop-blur dark:bg-[#111827]/95 dark:text-[#22D3EE]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#06B6D4]" />
            <span>
              Akun dan seluruh data finansial Anda telah dihapus secara
              permanen.
            </span>
          </div>
        </div>
      ) : null}

      {/* Section 1 & 2: Full-viewport Hero with absolute Navbar */}
      <div className="relative flex h-screen min-h-[640px] flex-col overflow-hidden">
        <LandingNavbar isAuthenticated={isAuthenticated} />
        <HeroSection isAuthenticated={isAuthenticated} />
      </div>

      {/* Section 3: Info Section */}
      <main className="flex flex-col">
        <InfoSection isAuthenticated={isAuthenticated} />

        {/* Section 4: Ecosystem / Security Marquee */}
        <EcosystemSection />

        {/* Section 5: Use Cases Section */}
        <UseCasesSection isAuthenticated={isAuthenticated} />
      </main>

      {/* Minimal Editorial Footer */}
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

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAppUser } from "@/lib/supabase/guard";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { AmbientFinanceBackground } from "@/components/layout/AmbientFinanceBackground";
import { OnboardingStepsForm } from "@/components/onboarding/OnboardingStepsForm";

export const metadata: Metadata = {
  title: "Onboarding",
};

export default async function OnboardingPage() {
  const { user, settings } = await requireAppUser({ allowUnonboarded: true });

  if (settings.onboarding_completed) {
    redirect("/dashboard");
  }

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-[#F5F5F5] text-[#111827] transition-colors duration-200 dark:bg-[#0B1120] dark:text-[#F8FAFC]">
      <AmbientFinanceBackground />
      <header className="relative z-10 mx-auto flex w-full max-w-[88rem] items-center justify-between px-6 py-5">
        <BrandLogo subtitle="Setup Awal" />
        <ThemeToggle variant="segmented" />
      </header>
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-6">
        <OnboardingStepsForm
          initialSettings={settings}
          userEmail={user.email}
        />
      </main>
    </div>
  );
}

export const dynamic = "force-dynamic";

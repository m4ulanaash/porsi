import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAppUser } from "@/lib/supabase/guard";
import { BrandLogo } from "@/components/ui/BrandLogo";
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
    <div className="flex min-h-dvh flex-col bg-surface-bg">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-5 sm:px-6">
        <BrandLogo subtitle="Setup Awal" />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-6">
        <OnboardingStepsForm
          initialSettings={settings}
          userEmail={user.email}
        />
      </main>
    </div>
  );
}

export const dynamic = "force-dynamic";

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { UserSettingsInputSchema } from "@/lib/validations/settings";
import { allocateIncomeByPercentages } from "@/lib/domain/money";
import { getCurrentPeriodInTimezone } from "@/lib/domain/period";

const OnboardingPayloadSchema = UserSettingsInputSchema.and(
  z.object({
    initial_planned_income: z.number().int().min(0).max(1_000_000_000_000),
    custom_buckets: z
      .array(
        z.object({
          id: z.string().min(1).max(40),
          name: z.string().trim().min(1).max(40),
          pct: z.number().int().min(0).max(100),
          coreBucket: z.enum(["needs", "wants", "savings", "emergency"]),
        })
      )
      .min(2)
      .max(12)
      .optional(),
  })
);

export async function completeOnboardingAction(
  rawInput: unknown
): Promise<{ ok: boolean; error?: string }> {
  const parsed = OnboardingPayloadSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Input onboarding tidak valid.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Sesi berakhir. Silakan login ulang." };
  }

  // Ensure default categories & base row exist (REQ-02 idempotent)
  await supabase.rpc("bootstrap_current_user");

  const { initial_planned_income, custom_buckets, ...settingsFields } =
    parsed.data;

  const { error: settingsError } = await supabase.from("user_settings").upsert(
    {
      user_id: user.id,
      ...settingsFields,
      onboarding_completed: true,
    },
    { onConflict: "user_id" }
  );

  if (settingsError) {
    return { ok: false, error: settingsError.message };
  }

  if (custom_buckets && custom_buckets.length >= 2) {
    await supabase.auth.updateUser({
      data: {
        porsi_custom_buckets: custom_buckets,
      },
    });
  }

  if (initial_planned_income > 0) {
    const activePeriod = getCurrentPeriodInTimezone(settingsFields.timezone);
    const allocated = allocateIncomeByPercentages(initial_planned_income, {
      needsPct: settingsFields.default_needs_pct,
      wantsPct: settingsFields.default_wants_pct,
      savingsPct: settingsFields.default_savings_pct,
      emergencyPct: settingsFields.default_emergency_pct,
    });

    await supabase.from("monthly_budgets").upsert(
      {
        user_id: user.id,
        period: activePeriod,
        planned_income: initial_planned_income,
        needs_budget: allocated.needs,
        wants_budget: allocated.wants,
        savings_target: allocated.savings,
        emergency_target: allocated.emergency,
      },
      { onConflict: "user_id,period" }
    );
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

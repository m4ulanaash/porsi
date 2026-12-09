import { Suspense } from "react";
import { requireAppUser } from "@/lib/supabase/guard";
import { getTodayDateInTimezone } from "@/lib/domain/period";
import { getAccumulatedBucketBalance } from "@/lib/domain/finance-calculator";
import { toSafeIntegerIdr } from "@/lib/domain/money";
import { extractUserProfile } from "@/lib/domain/profile";
import { AppShellClient } from "@/components/layout/AppShellClient";
import type { Category, TransactionRecord } from "@/types/domain";

export default async function ProtectedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { supabase, user, settings } = await requireAppUser();
  const todayDate = getTodayDateInTimezone(settings.timezone);

  const [categoriesRes, accumTxRes] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("user_id", user.id)
      .order("is_system_default", { ascending: false })
      .order("name", { ascending: true }),
    supabase
      .from("transactions")
      .select("id, type, amount, transaction_date")
      .eq("user_id", user.id)
      .in("type", [
        "saving_deposit",
        "saving_withdraw",
        "emergency_deposit",
        "emergency_withdraw",
      ]),
  ]);

  const categories = (categoriesRes.data ?? []) as Category[];
  const accumRows = ((accumTxRes.data ?? []) as Pick<
    TransactionRecord,
    "id" | "type" | "amount" | "transaction_date"
  >[]).map((r) => ({ ...r, amount: toSafeIntegerIdr(r.amount) }));

  const savingsBalance = getAccumulatedBucketBalance(accumRows, "savings");
  const emergencyBalance = getAccumulatedBucketBalance(accumRows, "emergency");
  const userProfile = extractUserProfile(user.user_metadata, user.email);

  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-surface-bg text-sm font-medium text-slate-500">
          Memuat ruang kerja PORSI...
        </div>
      }
    >
      <AppShellClient
        userEmail={user.email}
        userProfile={userProfile}
        categories={categories}
        todayDate={todayDate}
        savingsBalance={savingsBalance}
        emergencyBalance={emergencyBalance}
      >
        {children}
      </AppShellClient>
    </Suspense>
  );
}

export const dynamic = "force-dynamic";

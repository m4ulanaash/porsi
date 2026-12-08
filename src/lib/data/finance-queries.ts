import "server-only";
import { requireAppUser } from "@/lib/supabase/guard";
import {
  getCurrentPeriodInTimezone,
  getPeriodDateRange,
  getTodayDateInTimezone,
  isValidPeriod,
} from "@/lib/domain/period";
import { calculateMonthlyFinancialSummary } from "@/lib/domain/finance-calculator";
import { toSafeIntegerIdr } from "@/lib/domain/money";
import type {
  AiMonthlyReportRow,
  Category,
  MonthlyBudget,
  TransactionRecord,
} from "@/types/domain";
import type { CustomBucketItem } from "@/actions/budgets";

function normalizeBudgetRow(row: MonthlyBudget | null): MonthlyBudget | null {
  if (!row) return null;
  return {
    ...row,
    planned_income: toSafeIntegerIdr(row.planned_income),
    needs_budget: toSafeIntegerIdr(row.needs_budget),
    wants_budget: toSafeIntegerIdr(row.wants_budget),
    savings_target: toSafeIntegerIdr(row.savings_target),
    emergency_target: toSafeIntegerIdr(row.emergency_target),
  };
}

function normalizeTransactionRow(row: TransactionRecord): TransactionRecord {
  return {
    ...row,
    amount: toSafeIntegerIdr(row.amount),
  };
}

export async function loadMonthlyWorkspaceData(requestedPeriod?: string) {
  const { supabase, user, settings } = await requireAppUser();

  const currentPeriod = getCurrentPeriodInTimezone(settings.timezone);
  const activePeriod =
    requestedPeriod && isValidPeriod(requestedPeriod)
      ? requestedPeriod
      : currentPeriod;
  const todayDate = getTodayDateInTimezone(settings.timezone);
  const { startDate, endDate } = getPeriodDateRange(activePeriod);

  const [categoriesRes, budgetRes, transactionsRes, reportRes] =
    await Promise.all([
      supabase
        .from("categories")
        .select("*")
        .eq("user_id", user.id)
        .order("is_system_default", { ascending: false })
        .order("name", { ascending: true }),
      supabase
        .from("monthly_budgets")
        .select("*")
        .eq("user_id", user.id)
        .eq("period", activePeriod)
        .maybeSingle<MonthlyBudget>(),
      supabase
        .from("transactions")
        .select(
          "id, user_id, type, amount, bucket_id, category_id, transaction_date, note, created_at, updated_at"
        )
        .eq("user_id", user.id)
        .lte("transaction_date", endDate)
        .order("transaction_date", { ascending: false })
        .order("created_at", { ascending: false }),
      supabase
        .from("ai_monthly_reports")
        .select("*")
        .eq("user_id", user.id)
        .eq("period", activePeriod)
        .maybeSingle<AiMonthlyReportRow>(),
    ]);

  const categories: Category[] = (categoriesRes.data ?? []) as Category[];
  const categoriesById = new Map(categories.map((c) => [c.id, c]));

  const allTransactionsUpToPeriod: TransactionRecord[] = (
    (transactionsRes.data ?? []) as TransactionRecord[]
  ).map((tx) => {
    const normalized = normalizeTransactionRow(tx);
    const cat = categoriesById.get(normalized.category_id);
    return {
      ...normalized,
      category: cat
        ? {
            id: cat.id,
            name: cat.name,
            bucket_id: cat.bucket_id,
            tx_kind: cat.tx_kind,
          }
        : null,
    };
  });

  const periodTransactions = allTransactionsUpToPeriod.filter(
    (tx) => tx.transaction_date >= startDate && tx.transaction_date <= endDate
  );

  const monthlyBudget = normalizeBudgetRow(budgetRes.data ?? null);

  const normalizedSettings = {
    ...settings,
    emergency_target_amount:
      settings.emergency_target_amount !== null
        ? toSafeIntegerIdr(settings.emergency_target_amount)
        : null,
  };

  const summary = calculateMonthlyFinancialSummary({
    period: activePeriod,
    settings: normalizedSettings,
    monthlyBudget,
    allTransactions: allTransactionsUpToPeriod,
    categoriesById,
  });

  const savedCustom = user.user_metadata?.porsi_custom_buckets;
  const customBuckets: CustomBucketItem[] =
    Array.isArray(savedCustom) && savedCustom.length >= 2
      ? (savedCustom as CustomBucketItem[])
      : [
          {
            id: "needs",
            name: "Kebutuhan",
            pct: normalizedSettings.default_needs_pct,
            coreBucket: "needs",
          },
          {
            id: "wants",
            name: "Keinginan",
            pct: normalizedSettings.default_wants_pct,
            coreBucket: "wants",
          },
          {
            id: "savings",
            name: "Tabungan",
            pct: normalizedSettings.default_savings_pct,
            coreBucket: "savings",
          },
          {
            id: "emergency",
            name: "Dana Darurat",
            pct: normalizedSettings.default_emergency_pct,
            coreBucket: "emergency",
          },
        ];

  return {
    supabase,
    user,
    settings: normalizedSettings,
    customBuckets,
    activePeriod,
    currentPeriod,
    todayDate,
    categories,
    monthlyBudget,
    periodTransactions,
    allTransactionsUpToPeriod,
    summary,
    aiReport: (reportRes.data ?? null) as AiMonthlyReportRow | null,
  };
}

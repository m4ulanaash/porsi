import type {
  AiBucketInputItem,
  AiMonthlyInputPayload,
  BucketId,
  BucketProgressSummary,
  Category,
  MonthlyBudget,
  MonthlyFinancialSummary,
  PreviousMonthComparison,
  TopCategorySummary,
  TransactionRecord,
  UserSettings,
} from "@/types/domain";
import {
  allocateIncomeByPercentages,
  BUCKET_METADATA,
  toSafeIntegerIdr,
} from "./money";
import { getPeriodDateRange, getPreviousPeriod } from "./period";
import { evaluateInvestmentReadiness } from "./investment-readiness";
import { computeSnapshotHash } from "./snapshot-hash";

/**
 * Sanitizes user-defined category names before embedding into AI payloads
 * to neutralize control characters, newlines, and indirect prompt injection markers.
 */
export function sanitizeCategoryLabel(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
}

/**
 * Calculates available accumulated balance for `savings` or `emergency` across all transactions.
 * Optionally excludes a specific transaction ID (useful when validating an edit to an existing transaction)
 * and optionally caps up to `upToDate` (inclusive YYYY-MM-DD).
 */
export function getAccumulatedBucketBalance(
  transactions: Pick<
    TransactionRecord,
    "id" | "type" | "amount" | "transaction_date"
  >[],
  bucket: "savings" | "emergency",
  options?: { excludeTransactionId?: string; upToDate?: string }
): number {
  let balance = 0;
  for (const tx of transactions) {
    if (options?.excludeTransactionId && tx.id === options.excludeTransactionId) {
      continue;
    }
    if (options?.upToDate && tx.transaction_date > options.upToDate) {
      continue;
    }
    const amt = Math.max(0, toSafeIntegerIdr(tx.amount));
    if (bucket === "savings") {
      if (tx.type === "saving_deposit") balance += amt;
      else if (tx.type === "saving_withdraw") balance -= amt;
    } else {
      if (tx.type === "emergency_deposit") balance += amt;
      else if (tx.type === "emergency_withdraw") balance -= amt;
    }
  }
  return balance;
}

function computePctDelta(current: number, previous: number): number | null {
  if (previous <= 0) {
    return current > 0 ? 100 : 0;
  }
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

function buildBucketProgress(
  bucketId: BucketId,
  planned: number,
  rawActual: number
): BucketProgressSummary {
  const meta = BUCKET_METADATA[bucketId];
  const safePlanned = Math.max(0, toSafeIntegerIdr(planned));

  if (meta.kind === "expense") {
    const actual = Math.max(0, toSafeIntegerIdr(rawActual));
    const remaining = safePlanned - actual;
    const percentage =
      safePlanned > 0
        ? Number(((actual / safePlanned) * 100).toFixed(1))
        : actual > 0
          ? 100
          : 0;

    let tone: BucketProgressSummary["tone"] = "safe";
    let statusLabel = "Aman (< 75%)";
    if (safePlanned === 0 && actual === 0) {
      tone = "safe";
      statusLabel = "Belum ada target";
    } else if (percentage >= 100 || (safePlanned === 0 && actual > 0)) {
      tone = "danger";
      statusLabel = remaining < 0 ? "Melebihi Batas" : "Batas Penuh";
    } else if (percentage >= 75) {
      tone = "warning";
      statusLabel = "Waspada (75–99%)";
    }

    return {
      bucketId,
      label: meta.name,
      kind: meta.kind,
      planned: safePlanned,
      actual,
      rawNet: actual,
      remaining,
      percentage,
      tone,
      statusLabel,
    };
  }

  // Accumulation bucket (`savings` | `emergency`)
  const rawNet = toSafeIntegerIdr(rawActual);
  const actual = Math.max(0, rawNet);
  const remaining = Math.max(0, safePlanned - actual);
  const percentage =
    safePlanned > 0
      ? Number(((actual / safePlanned) * 100).toFixed(1))
      : actual > 0
        ? 100
        : 0;

  let tone: BucketProgressSummary["tone"] = "warning";
  let statusLabel = "Dalam Progres";
  if (safePlanned === 0 && actual === 0) {
    tone = "warning";
    statusLabel = "Belum ada target";
  } else if (percentage >= 100) {
    tone = "safe";
    statusLabel = "Target Tercapai";
  } else if (percentage < 40) {
    tone = "danger";
    statusLabel = "Perlu Disetor";
  }

  return {
    bucketId,
    label: meta.name,
    kind: meta.kind,
    planned: safePlanned,
    actual,
    rawNet,
    remaining,
    percentage,
    tone,
    statusLabel,
  };
}

export interface CalculateMonthlySummaryParams {
  period: string;
  settings: UserSettings;
  monthlyBudget: MonthlyBudget | null;
  /**
   * All user transactions up to at least `period` end date (including historical months
   * so accumulated Savings & Emergency balances and previous-month comparison are accurate).
   */
  allTransactions: TransactionRecord[];
  categoriesById?: Map<string, Pick<Category, "id" | "name" | "bucket_id" | "tx_kind">>;
}

export function calculateMonthlyFinancialSummary(
  params: CalculateMonthlySummaryParams
): MonthlyFinancialSummary {
  const { period, settings, monthlyBudget, allTransactions, categoriesById } = params;
  const { startDate, endDate } = getPeriodDateRange(period);
  const prevPeriod = getPreviousPeriod(period);
  const prevRange = getPeriodDateRange(prevPeriod);

  let incomeTotal = 0;
  let expenseTotal = 0;
  let needsExpense = 0;
  let wantsExpense = 0;
  let savingDepositMonth = 0;
  let savingWithdrawMonth = 0;
  let emergencyDepositMonth = 0;
  let emergencyWithdrawMonth = 0;

  let prevTxCount = 0;
  let prevIncome = 0;
  let prevExpense = 0;
  let prevNeeds = 0;
  let prevWants = 0;

  const categoryAgg = new Map<
    string,
    { categoryId: string; name: string; bucket: "needs" | "wants"; total: number; txCount: number }
  >();

  for (const tx of allTransactions) {
    const amt = Math.max(0, toSafeIntegerIdr(tx.amount));
    const date = tx.transaction_date;

    // Active period aggregation
    if (date >= startDate && date <= endDate) {
      if (tx.type === "income") {
        incomeTotal += amt;
      } else if (tx.type === "expense") {
        expenseTotal += amt;
        if (tx.bucket_id === "needs") needsExpense += amt;
        if (tx.bucket_id === "wants") wantsExpense += amt;

        if (tx.bucket_id === "needs" || tx.bucket_id === "wants") {
          const catInfo =
            tx.category ?? categoriesById?.get(tx.category_id) ?? null;
          const catName = sanitizeCategoryLabel(catInfo?.name ?? "Kategori Lainnya");
          const existing = categoryAgg.get(tx.category_id);
          if (existing) {
            existing.total += amt;
            existing.txCount += 1;
          } else {
            categoryAgg.set(tx.category_id, {
              categoryId: tx.category_id,
              name: catName,
              bucket: tx.bucket_id,
              total: amt,
              txCount: 1,
            });
          }
        }
      } else if (tx.type === "saving_deposit") {
        savingDepositMonth += amt;
      } else if (tx.type === "saving_withdraw") {
        savingWithdrawMonth += amt;
      } else if (tx.type === "emergency_deposit") {
        emergencyDepositMonth += amt;
      } else if (tx.type === "emergency_withdraw") {
        emergencyWithdrawMonth += amt;
      }
    }

    // Immediate previous period aggregation
    if (date >= prevRange.startDate && date <= prevRange.endDate) {
      prevTxCount += 1;
      if (tx.type === "income") prevIncome += amt;
      else if (tx.type === "expense") {
        prevExpense += amt;
        if (tx.bucket_id === "needs") prevNeeds += amt;
        if (tx.bucket_id === "wants") prevWants += amt;
      }
    }
  }

  const netSavingsMonth = savingDepositMonth - savingWithdrawMonth;
  const netEmergencyMonth = emergencyDepositMonth - emergencyWithdrawMonth;
  const operationalNetCashflow = incomeTotal - expenseTotal;
  const unallocatedFreeCash =
    incomeTotal -
    expenseTotal -
    savingDepositMonth -
    emergencyDepositMonth +
    savingWithdrawMonth +
    emergencyWithdrawMonth;

  // Accumulated balances across all months up to the end of `period`
  const accumulatedSavingsBalance = getAccumulatedBucketBalance(
    allTransactions,
    "savings",
    { upToDate: endDate }
  );
  const accumulatedEmergencyBalance = getAccumulatedBucketBalance(
    allTransactions,
    "emergency",
    { upToDate: endDate }
  );

  // Determine planned targets: use explicit `monthlyBudget` if saved, otherwise derive from actual income & default ratios
  const hasExplicitBudget = monthlyBudget !== null;
  const derivedTargets = allocateIncomeByPercentages(incomeTotal, {
    needsPct: settings.default_needs_pct,
    wantsPct: settings.default_wants_pct,
    savingsPct: settings.default_savings_pct,
    emergencyPct: settings.default_emergency_pct,
  });

  const plannedIncome = hasExplicitBudget
    ? toSafeIntegerIdr(monthlyBudget.planned_income)
    : incomeTotal;
  const needsTarget = hasExplicitBudget
    ? toSafeIntegerIdr(monthlyBudget.needs_budget)
    : derivedTargets.needs;
  const wantsTarget = hasExplicitBudget
    ? toSafeIntegerIdr(monthlyBudget.wants_budget)
    : derivedTargets.wants;
  const savingsTarget = hasExplicitBudget
    ? toSafeIntegerIdr(monthlyBudget.savings_target)
    : derivedTargets.savings;
  const emergencyMonthTarget = hasExplicitBudget
    ? toSafeIntegerIdr(monthlyBudget.emergency_target)
    : derivedTargets.emergency;

  const unbudgetedIncomeSurplus =
    hasExplicitBudget && incomeTotal > plannedIncome
      ? incomeTotal - plannedIncome
      : 0;

  const buckets: Record<BucketId, BucketProgressSummary> = {
    needs: buildBucketProgress("needs", needsTarget, needsExpense),
    wants: buildBucketProgress("wants", wantsTarget, wantsExpense),
    savings: buildBucketProgress("savings", savingsTarget, netSavingsMonth),
    emergency: buildBucketProgress("emergency", emergencyMonthTarget, netEmergencyMonth),
  };

  const topExpenseCategories: TopCategorySummary[] = [...categoryAgg.values()]
    .sort((a, b) => b.total - a.total)
    .slice(0, 5)
    .map((item) => ({
      categoryId: item.categoryId,
      category: item.name,
      bucket: item.bucket,
      total: item.total,
      txCount: item.txCount,
      shareOfExpensePct:
        expenseTotal > 0
          ? Number(((item.total / expenseTotal) * 100).toFixed(2))
          : 0,
    }));

  // First-month handling (PRD Section 8 #4): null if previous month had no transactions
  const previousMonthComparison: PreviousMonthComparison | null =
    prevTxCount === 0
      ? null
      : {
          previous_period: prevPeriod,
          income_delta_pct: computePctDelta(incomeTotal, prevIncome),
          expense_delta_pct: computePctDelta(expenseTotal, prevExpense),
          needs_delta_pct: computePctDelta(needsExpense, prevNeeds),
          wants_delta_pct: computePctDelta(wantsExpense, prevWants),
        };

  // Emergency fund overall target: explicit override amount OR (months * baseline monthly needs)
  const baselineMonthlyNeeds =
    needsTarget > 0
      ? needsTarget
      : needsExpense > 0
        ? needsExpense
        : Math.floor((incomeTotal * settings.default_needs_pct) / 100);

  const overallEmergencyTarget =
    settings.emergency_target_amount && settings.emergency_target_amount > 0
      ? toSafeIntegerIdr(settings.emergency_target_amount)
      : settings.emergency_target_months * baselineMonthlyNeeds;

  const prevOperationalCashflow =
    prevTxCount === 0 ? null : prevIncome - prevExpense;

  const investmentReadiness = evaluateInvestmentReadiness({
    incomeMonth: incomeTotal,
    expenseMonth: expenseTotal,
    netSavingsMonth,
    emergencyCurrentBalance: accumulatedEmergencyBalance,
    emergencyTargetAmount: overallEmergencyTarget,
    riskProfile: settings.risk_profile,
    previousMonthOperationalCashflow: prevOperationalCashflow,
  });

  const toAiBucketItem = (b: BucketProgressSummary): AiBucketInputItem => {
    if (b.kind === "expense") {
      const diff = b.planned - b.actual;
      return {
        planned: b.planned,
        actual: b.actual,
        diff,
        utilization_or_achievement_pct: b.percentage,
        status:
          b.planned === 0 && b.actual === 0
            ? "unplanned"
            : diff < 0
              ? `over_by_${Math.abs(diff)}`
              : b.percentage >= 75
                ? "near_limit"
                : "within_budget",
      };
    }
    const diff = b.actual - b.planned;
    return {
      planned: b.planned,
      actual: b.actual,
      diff,
      utilization_or_achievement_pct: b.percentage,
      status:
        b.planned === 0 && b.actual === 0
          ? "unplanned"
          : diff >= 0
            ? "on_or_above_target"
            : `under_by_${Math.abs(diff)}`,
    };
  };

  const aiInputPayload: AiMonthlyInputPayload = {
    period,
    currency: "IDR",
    income_total: incomeTotal,
    expense_total: expenseTotal,
    operational_net_cashflow: operationalNetCashflow,
    unallocated_free_cash: unallocatedFreeCash,
    allocation_plan_vs_actual: {
      needs: toAiBucketItem(buckets.needs),
      wants: toAiBucketItem(buckets.wants),
      savings: toAiBucketItem(buckets.savings),
      emergency: toAiBucketItem(buckets.emergency),
    },
    top_expense_categories: topExpenseCategories.map((c) => ({
      category: c.category,
      bucket: c.bucket,
      total: c.total,
      tx_count: c.txCount,
      share_of_expense_pct: c.shareOfExpensePct,
    })),
    accumulated_balances: {
      savings_total: accumulatedSavingsBalance,
      emergency_current: accumulatedEmergencyBalance,
      emergency_target: overallEmergencyTarget,
      emergency_coverage_pct: investmentReadiness.emergencyCoveragePct,
    },
    investment_readiness: {
      level: investmentReadiness.level,
      risk_profile: investmentReadiness.riskProfile,
      estimated_monthly_investable_surplus:
        investmentReadiness.estimatedMonthlyInvestableSurplus,
      blocking_factors: investmentReadiness.blockingFactors,
    },
    previous_month_comparison: previousMonthComparison,
  };

  const snapshotHash = computeSnapshotHash(aiInputPayload);

  return {
    period,
    incomeTotal,
    expenseTotal,
    operationalNetCashflow,
    unallocatedFreeCash,
    plannedIncome,
    unbudgetedIncomeSurplus,
    hasExplicitBudget,
    savingDepositMonth,
    savingWithdrawMonth,
    netSavingsMonth,
    emergencyDepositMonth,
    emergencyWithdrawMonth,
    netEmergencyMonth,
    accumulatedSavingsBalance,
    accumulatedEmergencyBalance,
    buckets,
    topExpenseCategories,
    previousMonthComparison,
    investmentReadiness,
    aiInputPayload,
    snapshotHash,
  };
}

export type BucketId = "needs" | "wants" | "savings" | "emergency";
export type BucketKind = "expense" | "accumulation";

export type RiskProfile = "conservative" | "moderate" | "aggressive";

export type CategoryTxKind = "income" | "expense" | "transfer";

export type TransactionType =
  | "income"
  | "expense"
  | "saving_deposit"
  | "saving_withdraw"
  | "emergency_deposit"
  | "emergency_withdraw";

export type InvestmentReadinessLevel =
  | "not_ready"
  | "gradual_ready"
  | "active_ready";

export interface BucketMeta {
  id: BucketId;
  name: string;
  kind: BucketKind;
  sortOrder: number;
  description: string;
}

export interface UserSettings {
  user_id: string;
  emergency_target_months: number;
  emergency_target_amount: number | null;
  risk_profile: RiskProfile;
  default_needs_pct: number;
  default_wants_pct: number;
  default_savings_pct: number;
  default_emergency_pct: number;
  timezone: string;
  onboarding_completed: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Category {
  id: string;
  user_id: string;
  bucket_id: BucketId | null;
  name: string;
  tx_kind: CategoryTxKind;
  is_system_default: boolean;
  is_archived: boolean;
  created_at?: string;
}

export interface MonthlyBudget {
  id: string;
  user_id: string;
  period: string; // YYYY-MM
  planned_income: number;
  needs_budget: number;
  wants_budget: number;
  savings_target: number;
  emergency_target: number;
  created_at?: string;
  updated_at?: string;
}

export interface TransactionRecord {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: number; // Integer IDR > 0
  bucket_id: BucketId | null;
  category_id: string;
  transaction_date: string; // YYYY-MM-DD
  note: string;
  created_at?: string;
  updated_at?: string;
  category?: Pick<Category, "id" | "name" | "bucket_id" | "tx_kind"> | null;
}

export interface BucketProgressSummary {
  bucketId: BucketId;
  label: string;
  kind: BucketKind;
  planned: number;
  actual: number; // expense for needs/wants; net deposit (>= 0 display, raw net tracked) for savings/emergency
  rawNet: number;
  remaining: number; // planned - actual
  percentage: number; // 0..N
  tone: "safe" | "warning" | "danger";
  statusLabel: string;
}

export interface TopCategorySummary {
  categoryId: string;
  category: string;
  bucket: "needs" | "wants";
  total: number;
  txCount: number;
  shareOfExpensePct: number;
}

export interface PreviousMonthComparison {
  previous_period: string;
  income_delta_pct: number | null;
  expense_delta_pct: number | null;
  needs_delta_pct: number | null;
  wants_delta_pct: number | null;
}

export interface InvestmentReadinessResult {
  level: InvestmentReadinessLevel;
  label: string;
  headline: string;
  riskProfile: RiskProfile;
  estimatedMonthlyInvestableSurplus: number;
  emergencyCurrent: number;
  emergencyTarget: number;
  emergencyCoveragePct: number;
  blockingFactors: string[];
  assetMixGuidance: Array<{
    assetGroup: string;
    allocationRange: string;
    examples: string;
  }>;
}

export interface MonthlyFinancialSummary {
  period: string;
  incomeTotal: number;
  expenseTotal: number;
  operationalNetCashflow: number;
  unallocatedFreeCash: number;
  plannedIncome: number;
  unbudgetedIncomeSurplus: number;
  hasExplicitBudget: boolean;
  savingDepositMonth: number;
  savingWithdrawMonth: number;
  netSavingsMonth: number;
  emergencyDepositMonth: number;
  emergencyWithdrawMonth: number;
  netEmergencyMonth: number;
  accumulatedSavingsBalance: number;
  accumulatedEmergencyBalance: number;
  buckets: Record<BucketId, BucketProgressSummary>;
  topExpenseCategories: TopCategorySummary[];
  previousMonthComparison: PreviousMonthComparison | null;
  investmentReadiness: InvestmentReadinessResult;
  aiInputPayload: AiMonthlyInputPayload;
  snapshotHash: string;
}

export interface AiBucketInputItem {
  planned: number;
  actual: number;
  diff: number;
  utilization_or_achievement_pct: number;
  status: string;
}

export interface AiMonthlyInputPayload {
  period: string;
  currency: "IDR";
  income_total: number;
  expense_total: number;
  operational_net_cashflow: number;
  unallocated_free_cash: number;
  allocation_plan_vs_actual: Record<BucketId, AiBucketInputItem>;
  top_expense_categories: Array<{
    category: string;
    bucket: "needs" | "wants";
    total: number;
    tx_count: number;
    share_of_expense_pct: number;
  }>;
  accumulated_balances: {
    savings_total: number;
    emergency_current: number;
    emergency_target: number;
    emergency_coverage_pct: number;
  };
  investment_readiness: {
    level: InvestmentReadinessLevel;
    risk_profile: RiskProfile;
    estimated_monthly_investable_surplus: number;
    blocking_factors: string[];
  };
  previous_month_comparison: PreviousMonthComparison | null;
}

export interface AiAnalysisResult {
  health_score: number;
  health_label: "Perlu Perhatian" | "Cukup Sehat" | "Sehat" | "Sangat Disiplin";
  executive_summary: string;
  bucket_evaluations: Array<{
    bucket_id: BucketId;
    verdict: "aman" | "waspada" | "jebol" | "kurang_setoran" | "tercapai";
    insight: string;
  }>;
  spending_patterns: string[];
  action_items: Array<{
    title: string;
    concrete_step: string;
    estimated_monthly_impact_idr: number;
  }>;
  investment_guidance: {
    readiness_summary: string;
    recommended_allocation_note: string;
    caution_note: string;
  };
  next_month_allocation_recommendation: {
    keep_current_ratio: boolean;
    needs_pct: number;
    wants_pct: number;
    savings_pct: number;
    emergency_pct: number;
    rationale: string;
  };
}

export interface AiMonthlyReportRow {
  id: string;
  user_id: string;
  period: string;
  generation_count: number;
  snapshot_hash: string | null;
  input_snapshot: AiMonthlyInputPayload | null;
  analysis_result: AiAnalysisResult | null;
  model_name: string | null;
  generated_at: string | null;
  created_at?: string;
  updated_at?: string;
}

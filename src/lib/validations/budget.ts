import { z } from "zod";

export const PeriodSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Format periode wajib YYYY-MM.");

export const MonthlyBudgetInputSchema = z.object({
  period: PeriodSchema,
  planned_income: z
    .number()
    .int("Rencana pemasukan harus bilangan bulat.")
    .min(0, "Rencana pemasukan tidak boleh negatif.")
    .max(1_000_000_000_000),
  needs_budget: z.number().int().min(0).max(1_000_000_000_000),
  wants_budget: z.number().int().min(0).max(1_000_000_000_000),
  savings_target: z.number().int().min(0).max(1_000_000_000_000),
  emergency_target: z.number().int().min(0).max(1_000_000_000_000),
});

export type MonthlyBudgetInput = z.infer<typeof MonthlyBudgetInputSchema>;

export const RatioAllocationSchema = z
  .object({
    needs_pct: z.number().int().min(0).max(100),
    wants_pct: z.number().int().min(0).max(100),
    savings_pct: z.number().int().min(0).max(100),
    emergency_pct: z.number().int().min(0).max(100),
  })
  .superRefine((val, ctx) => {
    const sum =
      val.needs_pct + val.wants_pct + val.savings_pct + val.emergency_pct;
    if (sum !== 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["needs_pct"],
        message: `Total porsi 4 pos wajib 100% (saat ini ${sum}%, selisih ${100 - sum}%).`,
      });
    }
  });

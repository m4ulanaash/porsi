import { z } from "zod";
import { BucketIdSchema } from "./transaction";

export const RiskProfileSchema = z.enum([
  "conservative",
  "moderate",
  "aggressive",
]);

export const UserSettingsInputSchema = z
  .object({
    emergency_target_months: z
      .number()
      .int()
      .min(1, "Minimal 1x kebutuhan bulanan.")
      .max(24, "Maksimal 24x kebutuhan bulanan."),
    emergency_target_amount: z
      .number()
      .int()
      .positive("Target nominal Dana Darurat harus lebih dari Rp0.")
      .max(1_000_000_000_000)
      .nullable(),
    risk_profile: RiskProfileSchema,
    default_needs_pct: z.number().int().min(0).max(100),
    default_wants_pct: z.number().int().min(0).max(100),
    default_savings_pct: z.number().int().min(0).max(100),
    default_emergency_pct: z.number().int().min(0).max(100),
    timezone: z.string().min(1).max(64).default("Asia/Jakarta"),
  })
  .superRefine((val, ctx) => {
    const sum =
      val.default_needs_pct +
      val.default_wants_pct +
      val.default_savings_pct +
      val.default_emergency_pct;
    if (sum !== 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["default_needs_pct"],
        message: `Total persentase 4 pos wajib tepat 100% (saat ini ${sum}%).`,
      });
    }
  });

export type UserSettingsInput = z.infer<typeof UserSettingsInputSchema>;

export const CreateCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Nama kategori tidak boleh kosong.")
      .max(40, "Nama kategori maksimal 40 karakter."),
    tx_kind: z.enum(["income", "expense", "transfer"]),
    bucket_id: BucketIdSchema.nullable(),
  })
  .superRefine((val, ctx) => {
    if (val.tx_kind === "income" && val.bucket_id !== null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["bucket_id"],
        message: "Kategori pemasukan tidak memiliki pos pengeluaran.",
      });
    }
    if (
      val.tx_kind === "expense" &&
      val.bucket_id !== "needs" &&
      val.bucket_id !== "wants"
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["bucket_id"],
        message: "Kategori pengeluaran wajib masuk pos Kebutuhan atau Keinginan.",
      });
    }
    if (
      val.tx_kind === "transfer" &&
      val.bucket_id !== "savings" &&
      val.bucket_id !== "emergency"
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["bucket_id"],
        message: "Kategori setoran/tarikan wajib masuk pos Tabungan atau Dana Darurat.",
      });
    }
  });

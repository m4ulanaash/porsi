import { z } from "zod";

export const BucketIdSchema = z.enum(["needs", "wants", "savings", "emergency"]);

export const TransactionTypeSchema = z.enum([
  "income",
  "expense",
  "saving_deposit",
  "saving_withdraw",
  "emergency_deposit",
  "emergency_withdraw",
]);

export const TransactionInputSchema = z
  .object({
    type: TransactionTypeSchema,
    amount: z
      .number({ invalid_type_error: "Nominal harus berupa angka bulat." })
      .int("Nominal harus bilangan bulat Rupiah tanpa desimal.")
      .positive("Nominal transaksi harus lebih dari Rp0.")
      .max(1_000_000_000_000, "Nominal melampaui batas wajar transaksi pribadi."),
    bucket_id: BucketIdSchema.nullable(),
    category_id: z.string().uuid("Pilih kategori yang valid."),
    transaction_date: z
      .string()
      .regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, "Tanggal tidak valid."),
    note: z
      .string()
      .max(140, "Catatan maksimal 140 karakter.")
      .transform((val) => val.trim()),
  })
  .superRefine((data, ctx) => {
    if (data.type === "income" && data.bucket_id !== null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["bucket_id"],
        message: "Transaksi pemasukan tidak boleh terikat pada pos pengeluaran/tabungan.",
      });
    }
    if (
      data.type === "expense" &&
      data.bucket_id !== "needs" &&
      data.bucket_id !== "wants"
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["bucket_id"],
        message: "Pengeluaran konsumtif wajib masuk ke pos Kebutuhan atau Keinginan.",
      });
    }
    if (
      (data.type === "saving_deposit" || data.type === "saving_withdraw") &&
      data.bucket_id !== "savings"
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["bucket_id"],
        message: "Mutasi tabungan wajib terhubung ke pos Tabungan.",
      });
    }
    if (
      (data.type === "emergency_deposit" || data.type === "emergency_withdraw") &&
      data.bucket_id !== "emergency"
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["bucket_id"],
        message: "Mutasi dana darurat wajib terhubung ke pos Dana Darurat.",
      });
    }
  });

export type TransactionInput = z.infer<typeof TransactionInputSchema>;

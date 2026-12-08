import { z } from "zod";

export const AiAnalysisResultZodSchema = z.object({
  health_score: z.number().int().min(0).max(100),
  health_label: z.enum([
    "Perlu Perhatian",
    "Cukup Sehat",
    "Sehat",
    "Sangat Disiplin",
  ]),
  executive_summary: z.string().min(10).max(1200),
  bucket_evaluations: z
    .array(
      z.object({
        bucket_id: z.enum(["needs", "wants", "savings", "emergency"]),
        verdict: z.enum([
          "aman",
          "waspada",
          "jebol",
          "kurang_setoran",
          "tercapai",
        ]),
        insight: z.string().min(5).max(600),
      })
    )
    .min(4)
    .max(4),
  spending_patterns: z.array(z.string().min(5).max(500)).min(1).max(6),
  action_items: z
    .array(
      z.object({
        title: z.string().min(3).max(140),
        concrete_step: z.string().min(10).max(600),
        estimated_monthly_impact_idr: z.number().int().min(0),
      })
    )
    .min(3)
    .max(5),
  investment_guidance: z.object({
    readiness_summary: z.string().min(10).max(700),
    recommended_allocation_note: z.string().min(10).max(800),
    caution_note: z.string().min(10).max(500),
  }),
  next_month_allocation_recommendation: z
    .object({
      keep_current_ratio: z.boolean(),
      needs_pct: z.number().int().min(0).max(100),
      wants_pct: z.number().int().min(0).max(100),
      savings_pct: z.number().int().min(0).max(100),
      emergency_pct: z.number().int().min(0).max(100),
      rationale: z.string().min(10).max(600),
    })
    .superRefine((rec, ctx) => {
      const sum =
        rec.needs_pct + rec.wants_pct + rec.savings_pct + rec.emergency_pct;
      if (sum !== 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["needs_pct"],
          message: `Total rekomendasi persentase 4 pos AI wajib 100%, diterima ${sum}%.`,
        });
      }
    }),
});

export const GEMINI_ANALYSIS_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  required: [
    "health_score",
    "health_label",
    "executive_summary",
    "bucket_evaluations",
    "spending_patterns",
    "action_items",
    "investment_guidance",
    "next_month_allocation_recommendation",
  ],
  properties: {
    health_score: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      description: "Skor kesehatan keuangan bulan ini dari 0 hingga 100.",
    },
    health_label: {
      type: "string",
      enum: ["Perlu Perhatian", "Cukup Sehat", "Sehat", "Sangat Disiplin"],
    },
    executive_summary: {
      type: "string",
      description: "Ringkasan jujur dan suportif dalam 2-3 kalimat.",
    },
    bucket_evaluations: {
      type: "array",
      minItems: 4,
      maxItems: 4,
      items: {
        type: "object",
        required: ["bucket_id", "verdict", "insight"],
        properties: {
          bucket_id: {
            type: "string",
            enum: ["needs", "wants", "savings", "emergency"],
          },
          verdict: {
            type: "string",
            enum: ["aman", "waspada", "jebol", "kurang_setoran", "tercapai"],
          },
          insight: { type: "string" },
        },
      },
    },
    spending_patterns: {
      type: "array",
      minItems: 2,
      maxItems: 4,
      items: { type: "string" },
    },
    action_items: {
      type: "array",
      minItems: 3,
      maxItems: 5,
      items: {
        type: "object",
        required: ["title", "concrete_step", "estimated_monthly_impact_idr"],
        properties: {
          title: { type: "string" },
          concrete_step: { type: "string" },
          estimated_monthly_impact_idr: {
            type: "integer",
            minimum: 0,
          },
        },
      },
    },
    investment_guidance: {
      type: "object",
      required: [
        "readiness_summary",
        "recommended_allocation_note",
        "caution_note",
      ],
      properties: {
        readiness_summary: { type: "string" },
        recommended_allocation_note: { type: "string" },
        caution_note: { type: "string" },
      },
    },
    next_month_allocation_recommendation: {
      type: "object",
      required: [
        "keep_current_ratio",
        "needs_pct",
        "wants_pct",
        "savings_pct",
        "emergency_pct",
        "rationale",
      ],
      properties: {
        keep_current_ratio: { type: "boolean" },
        needs_pct: { type: "integer", minimum: 0, maximum: 100 },
        wants_pct: { type: "integer", minimum: 0, maximum: 100 },
        savings_pct: { type: "integer", minimum: 0, maximum: 100 },
        emergency_pct: { type: "integer", minimum: 0, maximum: 100 },
        rationale: { type: "string" },
      },
    },
  },
};

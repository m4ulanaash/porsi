import "server-only";
import { GoogleGenAI } from "@google/genai";
import {
  AiAnalysisResultZodSchema,
  GEMINI_ANALYSIS_JSON_SCHEMA,
} from "./schema";
import {
  buildMonthlyAdvisorUserContent,
  PORSI_AI_ADVISOR_PROMPT,
} from "./prompt";
import type { AiAnalysisResult, AiMonthlyInputPayload } from "@/types/domain";

const DEFAULT_GEMINI_FLASH_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_GEMINI_PRO_MODEL = "gemini-3.5-flash";
const AI_TIMEOUT_MS = 35_000;

export type AiModelTier = "flash" | "pro";

export function resolveSupportedGeminiModel(tier: AiModelTier = "flash"): string {
  const configured =
    tier === "pro"
      ? process.env.GEMINI_MODEL_PRO?.trim() || DEFAULT_GEMINI_PRO_MODEL
      : process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_FLASH_MODEL;

  // Guard against deprecated legacy models per gemini-api-dev skill
  if (
    configured.startsWith("gemini-1.5") ||
    configured.startsWith("gemini-2.0")
  ) {
    return tier === "pro"
      ? DEFAULT_GEMINI_PRO_MODEL
      : DEFAULT_GEMINI_FLASH_MODEL;
  }

  return configured;
}

export async function generateMonthlyFinancialReview(
  payload: AiMonthlyInputPayload,
  modelTier: AiModelTier = "flash",
  customBuckets?: Array<{ name: string; pct: number; coreBucket: string }>
): Promise<{ result: AiAnalysisResult; modelName: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey.includes("your-gemini-api-key")) {
    throw new Error(
      "GEMINI_API_KEY belum dikonfigurasi di server (.env.local)."
    );
  }

  const modelName = resolveSupportedGeminiModel(modelTier);
  const ai = new GoogleGenAI({ apiKey });

  const response = await Promise.race([
    ai.models.generateContent({
      model: modelName,
      contents: buildMonthlyAdvisorUserContent(payload, customBuckets),
      config: {
        systemInstruction: PORSI_AI_ADVISOR_PROMPT.systemInstruction,
        responseMimeType: "application/json",
        responseJsonSchema: GEMINI_ANALYSIS_JSON_SCHEMA,
        temperature: 0.25,
      },
    }),
    new Promise<never>((_, reject) => {
      setTimeout(
        () => reject(new Error("Waktu tunggu analisis Gemini AI habis (timeout 25 detik).")),
        AI_TIMEOUT_MS
      );
    }),
  ]);

  const rawText = response.text;
  if (!rawText) {
    throw new Error("Gemini AI tidak mengembalikan konten analisis.");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    throw new Error("Respons AI bukan JSON yang valid.");
  }

  const validated = AiAnalysisResultZodSchema.parse(parsedJson);
  return {
    result: validated,
    modelName,
  };
}

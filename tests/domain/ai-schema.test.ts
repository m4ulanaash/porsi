import { describe, expect, it } from "vitest";
import { AiAnalysisResultZodSchema } from "@/lib/ai/schema";

describe("PORSI AI Schema & Output Invariants (REQ-07)", () => {
  const validMockOutput = {
    health_score: 78,
    health_label: "Sehat",
    executive_summary:
      "Arus kas bulan ini surplus Rp2.050.000 dengan Dana Darurat sesuai target setoran, namun pos Keinginan melewati batas sebesar Rp200.000.",
    bucket_evaluations: [
      {
        bucket_id: "needs",
        verdict: "waspada",
        insight: "Realisasi Rp4.150.000 sedikit melewati target Rp4.000.000.",
      },
      {
        bucket_id: "wants",
        verdict: "jebol",
        insight: "Pengeluaran Rp1.800.000 melebihi batas Rp1.600.000.",
      },
      {
        bucket_id: "savings",
        verdict: "kurang_setoran",
        insight: "Tersetor Rp1.200.000 dari target Rp1.600.000.",
      },
      {
        bucket_id: "emergency",
        verdict: "tercapai",
        insight: "Setoran Rp800.000 tercapai 100%.",
      },
    ],
    spending_patterns: [
      "Nongkrong & Kopi tercatat 19 kali dengan total Rp950.000.",
      "Makan & Minum menyumbang 35,29% dari seluruh pengeluaran.",
    ],
    action_items: [
      {
        title: "Batasi frekuensi Nongkrong & Kopi",
        concrete_step:
          "Turunkan frekuensi Nongkrong & Kopi dari 19x menjadi maksimal 12x bulan depan.",
        estimated_monthly_impact_idr: 350000,
      },
      {
        title: "Otomatisasi setoran Tabungan di tanggal 1",
        concrete_step:
          "Sisihkan Rp1.600.000 ke pos Tabungan segera saat gaji masuk.",
        estimated_monthly_impact_idr: 400000,
      },
      {
        title: "Siapkan bekal makan siang 2x seminggu",
        concrete_step:
          "Kurangi makan luar hari kerja sebanyak 8 kali untuk menekan pos Kebutuhan.",
        estimated_monthly_impact_idr: 200000,
      },
    ],
    investment_guidance: {
      readiness_summary:
        "Anda berada di Level 2 (Siap Bertahap) karena Dana Darurat baru mencapai 50%.",
      recommended_allocation_note:
        "Alokasikan maksimal Rp615.000/bulan ke Emas atau Reksa Dana Pasar Uang sambil menuntaskan Dana Darurat.",
      caution_note:
        "Gunakan hanya uang dingin dengan metode DCA. Ini adalah panduan edukasi, bukan sinyal beli/jual.",
    },
    next_month_allocation_recommendation: {
      keep_current_ratio: true,
      needs_pct: 50,
      wants_pct: 20,
      savings_pct: 20,
      emergency_pct: 10,
      rationale:
        "Rasio 50/20/20/10 masih realistis bila kebocoran kopi Rp350.000 berhasil ditekan.",
    },
  };

  it("accepts schema-compliant AI output with 100% next-month ratio sum", () => {
    const parsed = AiAnalysisResultZodSchema.safeParse(validMockOutput);
    expect(parsed.success).toBe(true);
  });

  it("rejects AI output when next-month recommended ratios do not sum to 100%", () => {
    const broken = {
      ...validMockOutput,
      next_month_allocation_recommendation: {
        ...validMockOutput.next_month_allocation_recommendation,
        needs_pct: 60, // 60+20+20+10 = 110 != 100
      },
    };
    const parsed = AiAnalysisResultZodSchema.safeParse(broken);
    expect(parsed.success).toBe(false);
  });
});

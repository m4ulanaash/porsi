import type {
  InvestmentReadinessLevel,
  InvestmentReadinessResult,
  RiskProfile,
} from "@/types/domain";
import { formatRupiah, toSafeIntegerIdr } from "./money";

export interface EvaluateReadinessParams {
  incomeMonth: number;
  expenseMonth: number;
  netSavingsMonth: number;
  emergencyCurrentBalance: number;
  emergencyTargetAmount: number;
  riskProfile: RiskProfile;
  previousMonthOperationalCashflow?: number | null;
}

function getAssetMixForProfile(
  level: InvestmentReadinessLevel,
  riskProfile: RiskProfile
): InvestmentReadinessResult["assetMixGuidance"] {
  if (level === "not_ready") {
    return [
      {
        assetGroup: "Dana Darurat Likuid (Prioritas 100%)",
        allocationRange: "100%",
        examples: "Tabungan terpisah bebas biaya admin / Reksa Dana Pasar Uang pencairan instan",
      },
    ];
  }

  if (level === "gradual_ready") {
    return [
      {
        assetGroup: "Top-Up Dana Darurat",
        allocationRange: "70% dari surplus",
        examples: "Tabungan Dana Darurat / Reksa Dana Pasar Uang (RDPU)",
      },
      {
        assetGroup: "Investasi Awal Rendah Risiko",
        allocationRange: "Maks 30% dari surplus",
        examples: "Emas, Reksa Dana Pasar Uang, atau SBN Ritel",
      },
    ];
  }

  // Level 3: active_ready — tailored to RiskProfile
  if (riskProfile === "conservative") {
    return [
      {
        assetGroup: "Aset Stabil & Likuid",
        allocationRange: "75% – 85%",
        examples: "Emas, Reksa Dana Pasar Uang, Obligasi Negara (SBN)",
      },
      {
        assetGroup: "Pertumbuhan Terukur",
        allocationRange: "15% – 25%",
        examples: "Reksa Dana Pendapatan Tetap / Indeks Saham Blue-Chip",
      },
      {
        assetGroup: "Aset Volatil Tinggi (Kripto/BTC)",
        allocationRange: "0%",
        examples: "Tidak disarankan untuk profil konservatif",
      },
    ];
  }

  if (riskProfile === "moderate") {
    return [
      {
        assetGroup: "Penyeimbang & Lindung Nilai",
        allocationRange: "45% – 55%",
        examples: "Emas, Obligasi Negara (SBN), Reksa Dana Pendapatan Tetap",
      },
      {
        assetGroup: "Pertumbuhan Ekuitas",
        allocationRange: "35% – 45%",
        examples: "Reksa Dana Indeks / Saham Blue-Chip (cicil DCA)",
      },
      {
        assetGroup: "Aset Volatil Terukur",
        allocationRange: "0% – 10%",
        examples: "Porsi kecil uang dingin (misal BTC) via DCA disiplin",
      },
    ];
  }

  // aggressive
  return [
    {
      assetGroup: "Penyeimbang Kas & Emas",
      allocationRange: "20% – 30%",
      examples: "Emas & Reksa Dana Pasar Uang untuk cadangan peluang",
    },
    {
      assetGroup: "Pertumbuhan Ekuitas Utama",
      allocationRange: "50% – 60%",
      examples: "Saham Blue-Chip / Growth & Reksa Dana Indeks",
    },
    {
      assetGroup: "Aset Risiko Tinggi Terukur",
      allocationRange: "10% – 20%",
      examples: "BTC / aset volatil hanya dengan uang dingin & metode DCA",
    },
  ];
}

/**
 * Deterministic 3-Level Investment Readiness Engine (PRD v1.5 Section 5 & REQ-06).
 */
export function evaluateInvestmentReadiness(
  params: EvaluateReadinessParams
): InvestmentReadinessResult {
  const incomeMonth = Math.max(0, toSafeIntegerIdr(params.incomeMonth));
  const expenseMonth = Math.max(0, toSafeIntegerIdr(params.expenseMonth));
  const netSavingsMonth = toSafeIntegerIdr(params.netSavingsMonth);
  const emergencyCurrent = Math.max(0, toSafeIntegerIdr(params.emergencyCurrentBalance));
  const emergencyTarget = Math.max(0, toSafeIntegerIdr(params.emergencyTargetAmount));
  const operationalSurplus = incomeMonth - expenseMonth;

  const emergencyCoveragePct =
    emergencyTarget > 0
      ? Math.min(999, Math.floor((emergencyCurrent / emergencyTarget) * 100))
      : 0;

  const blockingFactors: string[] = [];

  if (incomeMonth === 0) {
    blockingFactors.push("Belum ada pencatatan pemasukan pada periode ini.");
  } else if (operationalSurplus <= 0) {
    blockingFactors.push(
      `Arus kas operasional bulan ini belum surplus (${formatRupiah(operationalSurplus)}).`
    );
  }

  if (emergencyTarget <= 0) {
    blockingFactors.push(
      "Target Dana Darurat belum dapat dihitung (atur budget Kebutuhan atau target nominal Dana Darurat)."
    );
  } else if (emergencyCoveragePct < 50) {
    blockingFactors.push(
      `Dana Darurat baru mencapai ${emergencyCoveragePct}% (${formatRupiah(emergencyCurrent)} dari target ${formatRupiah(emergencyTarget)}), minimal 50% untuk mulai bertahap.`
    );
  }

  // Level 1: Fokus Pondasi (Belum Siap)
  if (
    incomeMonth === 0 ||
    operationalSurplus <= 0 ||
    emergencyTarget <= 0 ||
    emergencyCoveragePct < 50
  ) {
    return {
      level: "not_ready",
      label: "Level 1 · Fokus Pondasi (Belum Siap)",
      headline:
        "Tahan dulu investasi berisiko. Amankan surplus kas bulanan dan bangun Dana Darurat minimal 50% target.",
      riskProfile: params.riskProfile,
      estimatedMonthlyInvestableSurplus: 0,
      emergencyCurrent,
      emergencyTarget,
      emergencyCoveragePct,
      blockingFactors,
      assetMixGuidance: getAssetMixForProfile("not_ready", params.riskProfile),
    };
  }

  const prevDeficit =
    params.previousMonthOperationalCashflow !== undefined &&
    params.previousMonthOperationalCashflow !== null &&
    params.previousMonthOperationalCashflow < 0;

  // Level 2: Siap Bertahap (Konservatif) — when 50..99% emergency fund OR previous month had deficit
  if (emergencyCoveragePct < 100 || prevDeficit) {
    if (emergencyCoveragePct < 100) {
      blockingFactors.push(
        `Dana Darurat berada di ${emergencyCoveragePct}% dari target ${formatRupiah(emergencyTarget)} (menuju 100%).`
      );
    }
    if (prevDeficit) {
      blockingFactors.push(
        "Bulan sebelumnya sempat defisit operasional; jaga konsistensi surplus 1 bulan lagi sebelum agresif."
      );
    }

    const thirtyPctSurplus = Math.floor(operationalSurplus * 0.3);
    const candidateColdCash =
      netSavingsMonth > 0
        ? Math.min(netSavingsMonth, thirtyPctSurplus)
        : thirtyPctSurplus;

    return {
      level: "gradual_ready",
      label: "Level 2 · Siap Bertahap (Konservatif)",
      headline:
        "Boleh mulai menyisihkan sebagian kecil uang dingin ke instrumen rendah risiko sambil menuntaskan Dana Darurat 100%.",
      riskProfile: params.riskProfile,
      estimatedMonthlyInvestableSurplus: Math.max(0, candidateColdCash),
      emergencyCurrent,
      emergencyTarget,
      emergencyCoveragePct,
      blockingFactors,
      assetMixGuidance: getAssetMixForProfile("gradual_ready", params.riskProfile),
    };
  }

  // Level 3: Siap Investasi Aktif (emergency >= 100% and positive operational cashflow)
  const fiftyPctSurplus = Math.floor(operationalSurplus * 0.5);
  const investableActive = Math.min(
    operationalSurplus,
    Math.max(Math.max(0, netSavingsMonth), fiftyPctSurplus)
  );

  return {
    level: "active_ready",
    label: "Level 3 · Siap Investasi Aktif",
    headline:
      "Dana Darurat telah terpenuhi dan kas surplus. Siap mengalokasikan uang dingin secara rutin (DCA) sesuai profil risiko.",
    riskProfile: params.riskProfile,
    estimatedMonthlyInvestableSurplus: Math.max(0, investableActive),
    emergencyCurrent,
    emergencyTarget,
    emergencyCoveragePct,
    blockingFactors: [],
    assetMixGuidance: getAssetMixForProfile("active_ready", params.riskProfile),
  };
}

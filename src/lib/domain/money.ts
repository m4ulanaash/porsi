import type { BucketId, BucketMeta } from "@/types/domain";

export const BUCKET_METADATA: Record<BucketId, BucketMeta> = {
  needs: {
    id: "needs",
    name: "Kebutuhan",
    kind: "expense",
    sortOrder: 1,
    description: "Makan pokok, sewa/kos, listrik, kuota, transport rutin, tagihan wajib",
  },
  wants: {
    id: "wants",
    name: "Keinginan",
    kind: "expense",
    sortOrder: 2,
    description: "Nongkrong, kopi, hiburan, belanja non-esensial, hobi",
  },
  savings: {
    id: "savings",
    name: "Tabungan",
    kind: "accumulation",
    sortOrder: 3,
    description: "Tujuan jangka pendek/menengah, modal investasi dingin, wishlist",
  },
  emergency: {
    id: "emergency",
    name: "Dana Darurat",
    kind: "accumulation",
    sortOrder: 4,
    description: "Cadangan kejadian mendesak (target ideal 3–6x kebutuhan bulanan)",
  },
};

export const BUCKET_ORDER: BucketId[] = ["needs", "wants", "savings", "emergency"];

const idrFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});

/**
 * Ensures an integer Rupiah value (truncates fractional parts safely, guards NaN/Infinity).
 */
export function toSafeIntegerIdr(value: number | string | bigint): number {
  if (typeof value === "bigint") {
    return Number(value);
  }
  if (typeof value === "string") {
    const cleaned = value.replace(/[^\d-]/g, "");
    if (!cleaned || cleaned === "-") return 0;
    const parsed = Number.parseInt(cleaned, 10);
    return Number.isSafeInteger(parsed) ? parsed : 0;
  }
  if (!Number.isFinite(value)) return 0;
  return Math.trunc(value);
}

/**
 * Formats an integer amount into Indonesian Rupiah (e.g., Rp1.250.000 or -Rp150.000).
 */
export function formatRupiah(amount: number | string | bigint, options?: { signed?: boolean }): string {
  const intAmount = toSafeIntegerIdr(amount);
  const absFormatted = `Rp${idrFormatter.format(Math.abs(intAmount))}`;
  if (intAmount < 0) return `-${absFormatted}`;
  if (options?.signed && intAmount > 0) return `+${absFormatted}`;
  return absFormatted;
}

/**
 * Compact Rupiah formatter for tight badges/charts (e.g., Rp2,4 Jt / Rp850 Rb).
 */
export function formatCompactRupiah(amount: number): string {
  const intAmount = toSafeIntegerIdr(amount);
  const sign = intAmount < 0 ? "-" : "";
  const abs = Math.abs(intAmount);

  if (abs >= 1_000_000_000) {
    const val = (abs / 1_000_000_000).toFixed(1).replace(".", ",").replace(/,0$/, "");
    return `${sign}Rp${val} M`;
  }
  if (abs >= 1_000_000) {
    const val = (abs / 1_000_000).toFixed(1).replace(".", ",").replace(/,0$/, "");
    return `${sign}Rp${val} Jt`;
  }
  if (abs >= 1_000) {
    const val = Math.round(abs / 1_000);
    return `${sign}Rp${idrFormatter.format(val)} Rb`;
  }
  return formatRupiah(intAmount);
}

/**
 * Formats raw digit string for controlled currency inputs (e.g. "250000" -> "250.000").
 */
export function formatDigitsInput(value: string | number): string {
  const intVal = Math.max(0, toSafeIntegerIdr(value));
  if (intVal === 0) return "";
  return idrFormatter.format(intVal);
}

/**
 * Splits a total integer Rupiah income across 4 bucket percentages (must sum to 100)
 * using the largest-remainder method so the 4 integer amounts ALWAYS sum to exact `totalIncome`.
 */
export function allocateIncomeByPercentages(
  totalIncome: number,
  ratios: {
    needsPct: number;
    wantsPct: number;
    savingsPct: number;
    emergencyPct: number;
  }
): Record<BucketId, number> {
  const safeIncome = Math.max(0, toSafeIntegerIdr(totalIncome));
  const sumPct =
    ratios.needsPct + ratios.wantsPct + ratios.savingsPct + ratios.emergencyPct;

  if (sumPct !== 100) {
    throw new Error(`Total persentase alokasi wajib 100% (saat ini ${sumPct}%).`);
  }

  if (safeIncome === 0) {
    return { needs: 0, wants: 0, savings: 0, emergency: 0 };
  }

  const rawItems: Array<{ id: BucketId; pct: number }> = [
    { id: "needs", pct: ratios.needsPct },
    { id: "wants", pct: ratios.wantsPct },
    { id: "savings", pct: ratios.savingsPct },
    { id: "emergency", pct: ratios.emergencyPct },
  ];

  const entries: Array<{ id: BucketId; exact: number; floored: number; rem: number }> =
    rawItems.map(({ id, pct }) => {
    const exact = (safeIncome * pct) / 100;
    const floored = Math.floor(exact);
    return { id, exact, floored, rem: exact - floored };
  });

  let remainder = safeIncome - entries.reduce((acc, item) => acc + item.floored, 0);

  const sortedByRem = [...entries].sort((a, b) => b.rem - a.rem);
  for (let i = 0; i < sortedByRem.length && remainder > 0; i += 1) {
    sortedByRem[i].floored += 1;
    remainder -= 1;
  }

  const result: Record<BucketId, number> = {
    needs: 0,
    wants: 0,
    savings: 0,
    emergency: 0,
  };
  for (const item of sortedByRem) {
    result[item.id] = item.floored;
  }
  return result;
}

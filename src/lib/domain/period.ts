const PERIOD_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;
const DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export const DEFAULT_TIMEZONE = "Asia/Jakarta";

export function isValidPeriod(period: string): boolean {
  return PERIOD_REGEX.test(period);
}

export function isValidIsoDate(dateStr: string): boolean {
  return DATE_REGEX.test(dateStr);
}

/**
 * Resolves YYYY-MM-DD in the user's configured IANA timezone (default Asia/Jakarta)
 * so transactions recorded at 23:30 WIB on the last day of a month do NOT roll over to UTC next month.
 */
export function getTodayDateInTimezone(
  timezone: string = DEFAULT_TIMEZONE,
  now: Date = new Date()
): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);

    const year = parts.find((p) => p.type === "year")?.value;
    const month = parts.find((p) => p.type === "month")?.value;
    const day = parts.find((p) => p.type === "day")?.value;
    if (year && month && day) {
      return `${year}-${month}-${day}`;
    }
  } catch {
    // Fallback to Asia/Jakarta if custom timezone string is malformed
    const fallbackParts = new Intl.DateTimeFormat("en-CA", {
      timeZone: DEFAULT_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);
    const year = fallbackParts.find((p) => p.type === "year")?.value ?? "2026";
    const month = fallbackParts.find((p) => p.type === "month")?.value ?? "01";
    const day = fallbackParts.find((p) => p.type === "day")?.value ?? "01";
    return `${year}-${month}-${day}`;
  }
  return now.toISOString().slice(0, 10);
}

export function getCurrentPeriodInTimezone(
  timezone: string = DEFAULT_TIMEZONE,
  now: Date = new Date()
): string {
  return getTodayDateInTimezone(timezone, now).slice(0, 7);
}

export function getPeriodDateRange(period: string): {
  startDate: string;
  endDate: string;
} {
  if (!isValidPeriod(period)) {
    throw new Error(`Format periode tidak valid: ${period}. Gunakan YYYY-MM.`);
  }
  const [yearStr, monthStr] = period.split("-");
  const year = Number.parseInt(yearStr, 10);
  const month = Number.parseInt(monthStr, 10);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return {
    startDate: `${period}-01`,
    endDate: `${period}-${String(lastDay).padStart(2, "0")}`,
  };
}

export function shiftPeriod(period: string, deltaMonths: number): string {
  if (!isValidPeriod(period)) {
    throw new Error(`Format periode tidak valid: ${period}`);
  }
  const [yearStr, monthStr] = period.split("-");
  const year = Number.parseInt(yearStr, 10);
  const monthIndex = Number.parseInt(monthStr, 10) - 1;
  const target = new Date(Date.UTC(year, monthIndex + deltaMonths, 1));
  const targetYear = target.getUTCFullYear();
  const targetMonth = String(target.getUTCMonth() + 1).padStart(2, "0");
  return `${targetYear}-${targetMonth}`;
}

export function getPreviousPeriod(period: string): string {
  return shiftPeriod(period, -1);
}

export function getNextPeriod(period: string): string {
  return shiftPeriod(period, 1);
}

export function formatPeriodLabelId(period: string): string {
  if (!isValidPeriod(period)) return period;
  const [yearStr, monthStr] = period.split("-");
  const monthIndex = Number.parseInt(monthStr, 10) - 1;
  return `${MONTH_NAMES_ID[monthIndex] ?? monthStr} ${yearStr}`;
}

export function getRecentPeriods(centerPeriod: string, before = 5, after = 2): string[] {
  const list: string[] = [];
  for (let i = -before; i <= after; i += 1) {
    list.push(shiftPeriod(centerPeriod, i));
  }
  return list;
}

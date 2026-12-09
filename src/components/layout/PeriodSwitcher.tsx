"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import {
  formatPeriodLabelId,
  getNextPeriod,
  getPreviousPeriod,
} from "@/lib/domain/period";

export function PeriodSwitcher({ activePeriod }: { activePeriod: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function goToPeriod(nextPeriod: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("period", nextPeriod);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-[#FFFFFF]/85 p-1 shadow-2xs backdrop-blur-md transition-colors duration-200 dark:border-white/12 dark:bg-[#111827]/85">
      <button
        type="button"
        onClick={() => goToPeriod(getPreviousPeriod(activePeriod))}
        aria-label="Bulan sebelumnya"
        className="rounded-full p-1.5 text-slate-600 transition-colors duration-200 hover:bg-black/5 hover:text-[#272D73] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-[#06B6D4]"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <div className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-[#111827] sm:text-sm dark:text-white">
        <CalendarDays className="h-4 w-4 text-[#0891B2] dark:text-[#22D3EE]" />
        <span>{formatPeriodLabelId(activePeriod)}</span>
      </div>
      <button
        type="button"
        onClick={() => goToPeriod(getNextPeriod(activePeriod))}
        aria-label="Bulan berikutnya"
        className="rounded-full p-1.5 text-slate-600 transition-colors duration-200 hover:bg-black/5 hover:text-[#272D73] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-[#06B6D4]"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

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
    <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
      <button
        type="button"
        onClick={() => goToPeriod(getPreviousPeriod(activePeriod))}
        aria-label="Bulan sebelumnya"
        className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-brand-indigo"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <div className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-brand-ink sm:text-sm">
        <CalendarDays className="h-4 w-4 text-brand-cyan-dark" />
        <span>{formatPeriodLabelId(activePeriod)}</span>
      </div>
      <button
        type="button"
        onClick={() => goToPeriod(getNextPeriod(activePeriod))}
        aria-label="Bulan berikutnya"
        className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-brand-indigo"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

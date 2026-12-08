"use client";

import { AlertTriangle } from "lucide-react";

export default function AppErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto my-12 max-w-md rounded-2xl border border-brand-ink bg-white p-6 text-center shadow-xs">
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-brand-ink/10 text-brand-ink">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h2 className="text-lg font-bold text-brand-ink">
        Terjadi Kendala Memuat Halaman
      </h2>
      <p className="mt-1.5 text-sm text-slate-600">
        {error.message || "Gagal memuat data sementara waktu."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-5 rounded-xl bg-brand-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-brand-indigo-dark"
      >
        Coba Muat Ulang
      </button>
    </div>
  );
}

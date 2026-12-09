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
    <div className="card-modern mx-auto my-12 max-w-md rounded-3xl p-8 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#06B6D4]/15 text-[#0891B2] dark:text-[#22D3EE]">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h2
        className="text-xl font-medium text-[#111827] dark:text-white"
        style={{ letterSpacing: "-0.02em" }}
      >
        Terjadi Kendala Memuat Halaman
      </h2>
      <p className="mt-2 text-sm text-black/60 dark:text-slate-400">
        {error.message || "Gagal memuat data sementara waktu."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="porsi-btn-interactive mt-6 rounded-full bg-[#272D73] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#1A1F54] dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
      >
        Coba Muat Ulang
      </button>
    </div>
  );
}

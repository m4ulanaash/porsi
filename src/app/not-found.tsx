import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-surface-bg px-4 text-center">
      <BrandLogo />
      <h1 className="mt-6 text-3xl font-extrabold text-brand-ink">
        404 — Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        Halaman yang Anda cari tidak tersedia atau telah dipindahkan.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 rounded-xl bg-brand-indigo px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-indigo-dark"
      >
        Kembali ke Dashboard
      </Link>
    </div>
  );
}

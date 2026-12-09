import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#F5F5F5] px-6 text-center text-[#111827] dark:bg-[#0B1120] dark:text-white">
      <BrandLogo />
      <p className="mt-8 text-xs font-medium text-[#0891B2] dark:text-[#22D3EE]">
        Error 404
      </p>
      <h1
        className="mt-2 text-4xl font-medium tracking-tight sm:text-5xl"
        style={{ letterSpacing: "-0.03em" }}
      >
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-black/60 dark:text-slate-400">
        Halaman yang Anda cari tidak tersedia atau telah dipindahkan.
      </p>
      <Link
        href="/dashboard"
        className="porsi-btn-interactive group mt-8 inline-flex items-center gap-3 rounded-full bg-[#272D73] py-2 pl-7 pr-2 text-sm font-medium text-white hover:bg-[#1A1F54] dark:bg-[#06B6D4] dark:text-[#0B1120] dark:hover:bg-[#22D3EE]"
      >
        <span>Kembali ke Dashboard</span>
        <span className="rounded-full bg-[#FFFFFF] p-1.5 text-[#272D73] dark:bg-[#0B1120] dark:text-[#06B6D4]">
          <ArrowRight className="h-4 w-4" />
        </span>
      </Link>
    </div>
  );
}

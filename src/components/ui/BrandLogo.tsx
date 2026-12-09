import Link from "next/link";
import { PorsiLogoIcon } from "@/components/marketing/PorsiLogoIcon";

export function BrandLogo({
  href = "/",
  light = false,
  subtitle,
}: {
  href?: string;
  light?: boolean;
  subtitle?: string;
}) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2.5 transition-opacity duration-200 hover:opacity-85"
    >
      <PorsiLogoIcon
        monochrome={light}
        className={`h-7 w-7 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
          light ? "text-white" : ""
        }`}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`text-xl font-medium tracking-tight ${
            light ? "text-white" : "text-[#111827] dark:text-white"
          }`}
        >
          PORSI
        </span>
        {subtitle ? (
          <span
            className={`mt-0.5 text-[11px] font-medium ${
              light ? "text-slate-300" : "text-black/55 dark:text-slate-400"
            }`}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </Link>
  );
}

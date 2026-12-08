import Link from "next/link";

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
    <Link href={href} className="group inline-flex items-center gap-2.5">
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-sm ring-1 ring-brand-indigo/10 transition-transform duration-200 group-hover:scale-105">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={light ? "/brand/porsi-symbol-white.svg" : "/brand/porsi-app-icon.svg"}
          alt="Logo PORSI"
          className={light ? "h-6 w-6 object-contain" : "h-9 w-9 object-cover"}
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`text-lg font-extrabold tracking-tight ${
            light ? "text-white" : "text-brand-indigo"
          }`}
        >
          PORSI
        </span>
        {subtitle ? (
          <span
            className={`mt-0.5 text-[11px] font-medium ${
              light ? "text-slate-300" : "text-slate-500"
            }`}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </Link>
  );
}

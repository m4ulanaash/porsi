import type { SVGProps } from "react";

interface PorsiLogoIconProps extends SVGProps<SVGSVGElement> {
  monochrome?: boolean;
}

export function PorsiLogoIcon({
  monochrome = false,
  className = "w-7 h-7",
  ...props
}: PorsiLogoIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      fill="none"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        className={
          monochrome ? "fill-current" : "fill-[#272D73] dark:fill-[#818CF8]"
        }
        d="M 118 56 A 86 86 0 0 0 118 228 V 186 A 44 44 0 0 1 118 98 Z"
      />
      <path
        className={monochrome ? "fill-current" : "fill-[#06B6D4]"}
        d="M 138 28 A 86 86 0 0 1 138 200 V 158 A 44 44 0 0 0 138 70 Z"
      />
    </svg>
  );
}

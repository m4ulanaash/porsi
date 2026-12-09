"use client";

import { useEffect, useRef } from "react";

const CHART_CANDLES = [
  { x: 64, bodyY: 645, bodyH: 48, wickTop: 625, wickBot: 710, bull: true, delay: "0s" },
  { x: 132, bodyY: 615, bodyH: 56, wickTop: 594, wickBot: 690, bull: false, delay: "0.4s" },
  { x: 200, bodyY: 575, bodyH: 64, wickTop: 552, wickBot: 662, bull: true, delay: "0.8s" },
  { x: 268, bodyY: 598, bodyH: 44, wickTop: 576, wickBot: 666, bull: false, delay: "1.2s" },
  { x: 336, bodyY: 530, bodyH: 72, wickTop: 506, wickBot: 624, bull: true, delay: "1.6s" },
  { x: 404, bodyY: 548, bodyH: 46, wickTop: 525, wickBot: 616, bull: false, delay: "2.0s" },
  { x: 472, bodyY: 486, bodyH: 76, wickTop: 460, wickBot: 586, bull: true, delay: "0.3s" },
  { x: 540, bodyY: 508, bodyH: 52, wickTop: 485, wickBot: 580, bull: false, delay: "0.9s" },
  { x: 608, bodyY: 446, bodyH: 82, wickTop: 420, wickBot: 552, bull: true, delay: "1.4s" },
  { x: 676, bodyY: 470, bodyH: 48, wickTop: 446, wickBot: 542, bull: false, delay: "1.9s" },
  { x: 744, bodyY: 408, bodyH: 86, wickTop: 382, wickBot: 520, bull: true, delay: "0.5s" },
  { x: 812, bodyY: 432, bodyH: 54, wickTop: 406, wickBot: 506, bull: false, delay: "1.1s" },
  { x: 880, bodyY: 368, bodyH: 84, wickTop: 342, wickBot: 478, bull: true, delay: "1.7s" },
  { x: 948, bodyY: 392, bodyH: 52, wickTop: 368, wickBot: 466, bull: false, delay: "2.2s" },
  { x: 1016, bodyY: 326, bodyH: 92, wickTop: 298, wickBot: 442, bull: true, delay: "0.6s" },
  { x: 1084, bodyY: 350, bodyH: 58, wickTop: 324, wickBot: 432, bull: false, delay: "1.3s" },
  { x: 1152, bodyY: 282, bodyH: 96, wickTop: 254, wickBot: 402, bull: true, delay: "1.8s" },
  { x: 1220, bodyY: 306, bodyH: 54, wickTop: 282, wickBot: 384, bull: false, delay: "2.4s" },
  { x: 1288, bodyY: 238, bodyH: 94, wickTop: 210, wickBot: 356, bull: true, delay: "0.7s" },
  { x: 1356, bodyY: 260, bodyH: 62, wickTop: 234, wickBot: 344, bull: true, delay: "1.5s" },
];

const VOLUME_BARS = [
  { x: 56, h: 68, bull: true, delay: "0s" },
  { x: 124, h: 52, bull: false, delay: "0.5s" },
  { x: 192, h: 86, bull: true, delay: "1.0s" },
  { x: 260, h: 58, bull: false, delay: "1.5s" },
  { x: 328, h: 102, bull: true, delay: "2.0s" },
  { x: 396, h: 64, bull: false, delay: "0.4s" },
  { x: 464, h: 118, bull: true, delay: "0.9s" },
  { x: 532, h: 74, bull: false, delay: "1.4s" },
  { x: 600, h: 126, bull: true, delay: "1.9s" },
  { x: 668, h: 82, bull: false, delay: "0.3s" },
  { x: 736, h: 138, bull: true, delay: "0.8s" },
  { x: 804, h: 90, bull: false, delay: "1.3s" },
  { x: 872, h: 146, bull: true, delay: "1.8s" },
  { x: 940, h: 94, bull: false, delay: "2.3s" },
  { x: 1008, h: 158, bull: true, delay: "0.6s" },
  { x: 1076, h: 104, bull: false, delay: "1.1s" },
  { x: 1144, h: 168, bull: true, delay: "1.6s" },
  { x: 1212, h: 112, bull: false, delay: "2.1s" },
  { x: 1280, h: 176, bull: true, delay: "0.7s" },
  { x: 1348, h: 134, bull: true, delay: "1.2s" },
];

const CHART_PEAKS = [
  { cx: 336, cy: 504, delay: "0s" },
  { cx: 608, cy: 422, delay: "0.9s" },
  { cx: 880, cy: 344, delay: "1.8s" },
  { cx: 1152, cy: 256, delay: "2.6s" },
  { cx: 1356, cy: 214, delay: "1.2s" },
];

const PRIMARY_LINE_PATH =
  "M 0 680 L 64 640 L 132 652 L 200 572 L 268 594 L 336 504 L 404 532 L 472 466 L 540 492 L 608 422 L 676 452 L 744 388 L 812 416 L 880 344 L 948 374 L 1016 306 L 1084 334 L 1152 256 L 1220 284 L 1288 218 L 1356 214 L 1440 168";

const PRIMARY_AREA_PATH = `${PRIMARY_LINE_PATH} L 1440 820 L 0 820 Z`;

const MOVING_AVG_PATH =
  "M 0 726 L 132 686 L 268 648 L 404 596 L 540 554 L 676 504 L 812 462 L 948 416 L 1084 374 L 1220 326 L 1356 278 L 1440 248";

export function HeroAnimatedBackdrop() {
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = parallaxRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const handlePointerMove = (event: PointerEvent) => {
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      el.style.transform = `translate3d(${(nx * -18).toFixed(2)}px, ${(ny * -14).toFixed(2)}px, 0)`;
    };

    const handlePointerLeave = () => {
      el.style.transform = "translate3d(0px, 0px, 0px)";
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Animated Stock Chart Graph Backdrop (strict PORSI Navy + Electric Cyan palette) */}
      <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_86%,transparent_100%)]">
        <svg
          viewBox="0 0 1440 820"
          preserveAspectRatio="none"
          className="h-full w-full opacity-[0.42] dark:opacity-[0.58]"
          fill="none"
        >
          <defs>
            <linearGradient id="heroStockLine" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#272D73" stopOpacity="0.6" />
              <stop offset="35%" stopColor="#06B6D4" stopOpacity="0.95" />
              <stop offset="70%" stopColor="#22D3EE" stopOpacity="1" />
              <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.7" />
            </linearGradient>
            <linearGradient id="heroStockArea" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.22" />
              <stop offset="65%" stopColor="#272D73" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#272D73" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal price-level grid lines */}
          {[220, 340, 460, 580, 700].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="1440"
              y2={y}
              stroke="currentColor"
              className="text-[#272D73]/10 dark:text-[#06B6D4]/12"
              strokeWidth="1"
              strokeDasharray="4 8"
            />
          ))}

          {/* Animated bottom volume bars */}
          {VOLUME_BARS.map((bar) => (
            <rect
              key={bar.x}
              x={bar.x}
              y={820 - bar.h}
              width="20"
              height={bar.h}
              rx="4"
              fill={bar.bull ? "#06B6D4" : "#272D73"}
              className="porsi-candle-pulse"
              style={{ animationDelay: bar.delay }}
            />
          ))}

          {/* Subtle translucent candlesticks */}
          {CHART_CANDLES.map((c) => (
            <g
              key={c.x}
              className="porsi-candle-pulse"
              style={{ animationDelay: c.delay }}
            >
              <line
                x1={c.x}
                y1={c.wickTop}
                x2={c.x}
                y2={c.wickBot}
                stroke={c.bull ? "#06B6D4" : "#272D73"}
                strokeOpacity="0.48"
                strokeWidth="2"
              />
              <rect
                x={c.x - 7}
                y={c.bodyY}
                width="14"
                height={c.bodyH}
                rx="3"
                fill={c.bull ? "#06B6D4" : "#272D73"}
                fillOpacity={c.bull ? "0.42" : "0.3"}
              />
            </g>
          ))}

          {/* Shaded gradient area under main stock line */}
          <path d={PRIMARY_AREA_PATH} fill="url(#heroStockArea)" />

          {/* Secondary dashed moving-average curve */}
          <path
            d={MOVING_AVG_PATH}
            stroke="#06B6D4"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeLinecap="round"
            className="porsi-hero-chart-ma"
          />

          {/* Primary animated stock trend line */}
          <path
            d={PRIMARY_LINE_PATH}
            stroke="url(#heroStockLine)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="porsi-hero-chart-line"
          />

          {/* Pulsing peak indicator nodes */}
          {CHART_PEAKS.map((pt) => (
            <g key={pt.cx}>
              <circle
                cx={pt.cx}
                cy={pt.cy}
                r="8"
                fill="#06B6D4"
                fillOpacity="0.28"
                className="porsi-ticker-ping"
                style={{ animationDelay: pt.delay }}
              />
              <circle cx={pt.cx} cy={pt.cy} r="3.5" fill="#22D3EE" />
            </g>
          ))}
        </svg>
      </div>

      {/* Soft pulsing radial aura centered behind the sculpture */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="porsi-halo-pulse h-[540px] w-[540px] rounded-full bg-[radial-gradient(circle,rgba(6,182,212,0.2)_0%,rgba(39,45,115,0.1)_44%,transparent_72%)] blur-2xl sm:h-[680px] sm:w-[680px] dark:bg-[radial-gradient(circle,rgba(6,182,212,0.26)_0%,rgba(39,45,115,0.34)_46%,transparent_72%)]" />
      </div>

      {/* Centered 3D PORSI Sculpture (Image 4) with parallax + smooth 3D levitation */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          ref={parallaxRef}
          className="transition-transform duration-500 ease-out"
        >
          <div className="porsi-sculpture-float relative h-[500px] w-[440px] sm:h-[650px] sm:w-[570px] md:h-[750px] md:w-[660px]">
            {/* Light Mode sculpture (exact user Image 4, feathered cleanly to 0% before edges) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/landing/hero-center-sculpture.jpg"
              alt=""
              className="block h-full w-full object-contain opacity-90 mix-blend-multiply [mask-image:radial-gradient(ellipse_48%_48%_at_50%_50%,black_52%,rgba(0,0,0,0.62)_76%,transparent_100%)] dark:hidden"
            />

            {/* Dark Mode sculpture (exact same geometry relit on #0B1120, zero rectangular seam) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/landing/hero-center-sculpture-dark.jpg"
              alt=""
              className="hidden h-full w-full object-contain opacity-95 mix-blend-lighten [mask-image:radial-gradient(ellipse_48%_48%_at_50%_50%,black_52%,rgba(0,0,0,0.62)_76%,transparent_100%)] dark:block"
            />
          </div>
        </div>
      </div>

      {/* Ultra-soft centered radial contrast veil so centered text stays effortlessly crisp */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_42%_at_50%_49%,rgba(245,245,245,0.82)_0%,rgba(245,245,245,0.48)_48%,transparent_82%)] dark:bg-[radial-gradient(ellipse_52%_44%_at_50%_49%,rgba(11,17,32,0.72)_0%,rgba(11,17,32,0.34)_52%,transparent_84%)]" />
    </div>
  );
}

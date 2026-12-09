"use client";

const VOLUME_BARS = [
  { x: 60, h: 52, bull: true, delay: "0s" },
  { x: 160, h: 42, bull: false, delay: "0.5s" },
  { x: 260, h: 68, bull: true, delay: "1.0s" },
  { x: 360, h: 48, bull: false, delay: "1.5s" },
  { x: 460, h: 80, bull: true, delay: "2.0s" },
  { x: 560, h: 56, bull: false, delay: "0.4s" },
  { x: 660, h: 92, bull: true, delay: "0.9s" },
  { x: 760, h: 62, bull: false, delay: "1.4s" },
  { x: 860, h: 102, bull: true, delay: "1.9s" },
  { x: 960, h: 70, bull: false, delay: "0.6s" },
  { x: 1060, h: 112, bull: true, delay: "1.1s" },
  { x: 1160, h: 76, bull: false, delay: "1.6s" },
  { x: 1260, h: 124, bull: true, delay: "0.8s" },
  { x: 1360, h: 96, bull: true, delay: "1.3s" },
];

const PRIMARY_LINE =
  "M 0 430 L 120 385 L 240 404 L 360 326 L 480 352 L 600 264 L 720 294 L 840 206 L 960 238 L 1080 156 L 1200 186 L 1320 112 L 1440 134";

export function AmbientFinanceBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Unified PORSI stock chart backdrop matching the Landing Page */}
      <svg
        viewBox="0 0 1440 520"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-80 w-full opacity-[0.2] dark:opacity-[0.28]"
        fill="none"
      >
        <defs>
          <linearGradient id="appLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#272D73" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#06B6D4" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.8" />
          </linearGradient>
          <linearGradient id="appAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#272D73" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle volume bars */}
        {VOLUME_BARS.map((bar) => (
          <rect
            key={bar.x}
            x={bar.x}
            y={520 - bar.h}
            width="16"
            height={bar.h}
            rx="4"
            fill={bar.bull ? "#06B6D4" : "#272D73"}
            className="porsi-candle-pulse"
            style={{ animationDelay: bar.delay }}
          />
        ))}

        {/* Shaded area under stock curve */}
        <path
          d={`${PRIMARY_LINE} L 1440 520 L 0 520 Z`}
          fill="url(#appAreaGrad)"
        />

        {/* Primary animated stock trend line */}
        <path
          d={PRIMARY_LINE}
          stroke="url(#appLineGrad)"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="porsi-hero-chart-line"
        />

        {/* Secondary moving-average line */}
        <path
          d="M 0 470 L 180 436 L 360 402 L 540 356 L 720 318 L 900 274 L 1080 232 L 1260 190 L 1440 162"
          stroke="#06B6D4"
          strokeOpacity="0.55"
          strokeWidth="1.8"
          className="porsi-hero-chart-ma"
        />
      </svg>
    </div>
  );
}

"use client";

const FLOATING_COINS = [
  { left: "4%", size: 28, duration: "15s", delay: "0s" },
  { left: "11%", size: 22, duration: "19s", delay: "-4s" },
  { left: "19%", size: 30, duration: "17s", delay: "-9s" },
  { left: "26%", size: 20, duration: "22s", delay: "-2s" },
  { left: "34%", size: 26, duration: "16s", delay: "-11s" },
  { left: "42%", size: 24, duration: "20s", delay: "-6s" },
  { left: "49%", size: 28, duration: "18s", delay: "-13s" },
  { left: "57%", size: 21, duration: "23s", delay: "-3s" },
  { left: "64%", size: 30, duration: "17s", delay: "-8s" },
  { left: "71%", size: 22, duration: "21s", delay: "-15s" },
  { left: "78%", size: 26, duration: "16s", delay: "-5s" },
  { left: "85%", size: 24, duration: "19s", delay: "-12s" },
  { left: "91%", size: 28, duration: "18s", delay: "-7s" },
  { left: "96%", size: 20, duration: "22s", delay: "-1s" },
];

export function AmbientFinanceBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Clearer animated stock/finance chart backdrop (strict 3-color palette) */}
      <svg
        viewBox="0 0 1440 520"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-80 w-full opacity-[0.26] dark:opacity-[0.34]"
      >
        <defs>
          <linearGradient id="porsiLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#272D73" />
            <stop offset="50%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#272D73" />
          </linearGradient>
          <linearGradient id="porsiAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#272D73" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle volume/candlestick bars */}
        {[80, 180, 280, 380, 480, 580, 680, 780, 880, 980, 1080, 1180, 1280, 1380].map(
          (x, i) => {
            const barH = 42 + ((i * 29) % 95);
            return (
              <rect
                key={x}
                x={x}
                y={520 - barH}
                width="14"
                height={barH}
                rx="4"
                fill={i % 2 === 0 ? "#06B6D4" : "#272D73"}
                opacity="0.22"
              />
            );
          }
        )}

        {/* Shaded area under primary stock curve */}
        <path
          d="M0 420 L120 375 L240 398 L360 315 L480 342 L600 248 L720 282 L840 190 L960 228 L1080 142 L1200 175 L1320 96 L1440 124 L1440 520 L0 520 Z"
          fill="url(#porsiAreaGrad)"
        />

        {/* Primary animated stock trend line */}
        <path
          d="M0 420 L120 375 L240 398 L360 315 L480 342 L600 248 L720 282 L840 190 L960 228 L1080 142 L1200 175 L1320 96 L1440 124"
          fill="none"
          stroke="url(#porsiLineGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="porsi-chart-line"
        />

        {/* Secondary dashed moving-average line */}
        <path
          d="M0 468 L150 438 L300 450 L450 385 L600 408 L750 335 L900 358 L1050 280 L1200 306 L1350 225 L1440 248"
          fill="none"
          stroke="#06B6D4"
          strokeWidth="2"
          strokeDasharray="8 8"
          className="porsi-chart-line-slow"
        />
      </svg>

      {/* Gently falling stylized $ coins */}
      {FLOATING_COINS.map((coin, idx) => (
        <div
          key={idx}
          className="porsi-coin-fall absolute -top-12 flex items-center justify-center rounded-full border border-brand-cyan/45 bg-brand-indigo/12 text-xs font-extrabold text-brand-indigo/65 shadow-2xs dark:border-brand-cyan/45 dark:bg-brand-cyan/15 dark:text-brand-cyan/80"
          style={{
            left: coin.left,
            width: `${coin.size}px`,
            height: `${coin.size}px`,
            animationDuration: coin.duration,
            animationDelay: coin.delay,
          }}
        >
          $
        </div>
      ))}
    </div>
  );
}

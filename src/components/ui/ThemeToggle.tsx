"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import {
  THEME_CHANGE_EVENT,
  applyThemePreference,
  readThemePreference,
  resolveIsDark,
} from "@/lib/theme";

export function ThemeToggle({
  compact = false,
  variant = "cycle",
}: {
  compact?: boolean;
  variant?: "cycle" | "segmented";
}) {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const syncState = () => {
      setIsDark(resolveIsDark(readThemePreference()));
    };

    syncState();
    setMounted(true);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    window.addEventListener(THEME_CHANGE_EVENT, syncState);
    media.addEventListener("change", syncState);
    return () => {
      window.removeEventListener(THEME_CHANGE_EVENT, syncState);
      media.removeEventListener("change", syncState);
    };
  }, []);

  function setMode(nextDark: boolean) {
    setIsDark(nextDark);
    applyThemePreference(nextDark ? "dark" : "light", true);
  }

  if (variant === "segmented") {
    return (
      <div
        role="group"
        aria-label="Pilihan tema tampilan"
        className="inline-flex items-center rounded-full border border-black/10 bg-[#FFFFFF]/80 p-1 backdrop-blur transition-colors duration-200 dark:border-white/15 dark:bg-[#111827]/80"
      >
        <button
          type="button"
          onClick={() => setMode(false)}
          aria-label="Mode terang"
          aria-pressed={mounted && !isDark}
          title="Mode terang"
          className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-all duration-200 ${
            mounted && !isDark
              ? "bg-[#272D73] text-white shadow-xs"
              : "text-gray-600 hover:text-[#272D73] dark:text-slate-300 dark:hover:text-[#06B6D4]"
          }`}
        >
          <Sun className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">Terang</span>
        </button>

        <button
          type="button"
          onClick={() => setMode(true)}
          aria-label="Mode gelap"
          aria-pressed={mounted && isDark}
          title="Mode gelap"
          className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-all duration-200 ${
            mounted && isDark
              ? "bg-[#06B6D4] text-[#0B1120] shadow-xs"
              : "text-gray-600 hover:text-[#272D73] dark:text-slate-300 dark:hover:text-[#06B6D4]"
          }`}
        >
          <Moon className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">Gelap</span>
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setMode(!isDark)}
      aria-label={isDark ? "Ubah ke tema terang" : "Ubah ke tema gelap"}
      title={isDark ? "Tema Terang" : "Tema Gelap"}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white/80 text-xs font-semibold text-slate-700 transition duration-200 hover:border-brand-cyan/60 hover:text-brand-indigo dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-brand-cyan/60 dark:hover:text-brand-cyan ${
        compact ? "h-9 w-9 p-0" : "px-3 py-2"
      }`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-brand-cyan" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 text-brand-indigo" aria-hidden="true" />
      )}
      {!compact ? <span>{isDark ? "Terang" : "Gelap"}</span> : null}
    </button>
  );
}

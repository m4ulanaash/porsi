"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleTheme() {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem("porsi-theme", nextDark ? "dark" : "light");
    } catch {
      // ignore storage errors in private browsing
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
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

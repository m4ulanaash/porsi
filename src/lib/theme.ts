export type ThemePreference = "system" | "light" | "dark";

export const THEME_STORAGE_KEY = "porsi-theme";
export const THEME_CHANGE_EVENT = "porsi-theme-change";

export function readThemePreference(): ThemePreference {
  if (typeof window === "undefined") return "system";
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") {
      return raw;
    }
  } catch {
    // ignore storage errors in private browsing
  }
  return "system";
}

export function resolveIsDark(pref: ThemePreference): boolean {
  if (pref === "dark") return true;
  if (pref === "light") return false;
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function applyThemePreference(pref: ThemePreference, persist = true) {
  if (typeof document === "undefined") return;
  const isDark = resolveIsDark(pref);
  document.documentElement.classList.toggle("dark", isDark);

  if (persist) {
    try {
      if (pref === "system") {
        localStorage.removeItem(THEME_STORAGE_KEY);
      } else {
        localStorage.setItem(THEME_STORAGE_KEY, pref);
      }
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: pref }));
  }
}

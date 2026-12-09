"use client";

import { useEffect } from "react";
import {
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  applyThemePreference,
  readThemePreference,
} from "@/lib/theme";

/**
 * Keeps the entire PORSI web app synchronized with:
 * 1. The user's OS/browser prefers-color-scheme when theme preference is "system" (default).
 * 2. Cross-tab changes to localStorage theme preference.
 */
export function SystemThemeWatcher() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const syncFromPreference = () => {
      const pref = readThemePreference();
      applyThemePreference(pref, false);
    };

    const handleMediaChange = () => {
      if (readThemePreference() === "system") {
        applyThemePreference("system", false);
        window.dispatchEvent(
          new CustomEvent(THEME_CHANGE_EVENT, { detail: "system" }),
        );
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === THEME_STORAGE_KEY) {
        syncFromPreference();
        window.dispatchEvent(
          new CustomEvent(THEME_CHANGE_EVENT, {
            detail: readThemePreference(),
          }),
        );
      }
    };

    syncFromPreference();
    media.addEventListener("change", handleMediaChange);
    window.addEventListener("storage", handleStorage);

    return () => {
      media.removeEventListener("change", handleMediaChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return null;
}

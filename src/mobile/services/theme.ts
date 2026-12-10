import { useEffect, useState } from "react";

export type MobileTheme = "light" | "dark";

const STORAGE_KEY = "gateone_mobile_theme";

function readStoredTheme(): MobileTheme {
  if (typeof window === "undefined") return "light";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === "dark" ? "dark" : "light";
}

/**
 * Mobile-only theme state, scoped to the `.mobile-app` root (see MobileShell).
 * Not a Zustand store / Context provider — the iPad app has no theme system to
 * extend, so this stays a plain localStorage-backed hook to avoid adding new
 * re-render surface for something only mobile screens read.
 */
export function useMobileTheme() {
  const [theme, setTheme] = useState<MobileTheme>("light");

  useEffect(() => {
    setTheme(readStoredTheme());
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next: MobileTheme = prev === "dark" ? "light" : "dark";
      window.localStorage.setItem(STORAGE_KEY, next);
      return next;
    });
  };

  return { theme, toggleTheme };
}

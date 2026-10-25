import { useCallback, useEffect, useState } from "react";

export const themes = [
  { id: "paper", label: "Paper", description: "Warm light, editorial", dark: false, swatch: ["#f6f4ef", "#aa3b16"] },
  { id: "ink", label: "Ink", description: "Warm dark", dark: true, swatch: ["#121316", "#f08a5d"] },
  { id: "visionos", label: "VisionOS", description: "Deep blue glass", dark: true, swatch: ["#0e111b", "#a78bfa"] },
  { id: "neon", label: "Cyber Neon", description: "Vivid and electric", dark: true, swatch: ["#090514", "#22e7f2"] },
  { id: "matte", label: "Dark Matte", description: "Pure monochrome", dark: true, swatch: ["#131313", "#ececec"] },
] as const;

export type ThemeId = (typeof themes)[number]["id"];
const KEY = "theme";

function isTheme(value: unknown): value is ThemeId {
  return themes.some((theme) => theme.id === value);
}

function systemTheme(): ThemeId {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "visionos" : "paper";
}

function storedTheme(): ThemeId | null {
  try {
    const value = localStorage.getItem(KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null;
  }
}

/** The initial theme is applied before paint by /theme-init.js; this keeps React in sync. */
export function useTheme() {
  const [theme, setThemeState] = useState<ThemeId>(() => storedTheme() ?? systemTheme());

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle("dark", themes.find((item) => item.id === theme)?.dark ?? false);
  }, [theme]);

  useEffect(() => {
    if (storedTheme()) return;
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!media) return;
    const onChange = () => setThemeState(systemTheme());
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const setTheme = useCallback((next: ThemeId) => {
    setThemeState(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Storage can be unavailable (private mode); the choice still applies for this visit.
    }
  }, []);

  return { theme, setTheme };
}

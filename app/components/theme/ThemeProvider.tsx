"use client";
import * as React from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Theme = "light" | "dark" | "system";

interface ThemeContextValue {
  theme: Theme;
  resolved: "light" | "dark";
  setTheme: (t: Theme) => void;
  fontScale: number;
  setFontScale: (n: number) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "theme";
const FONT_KEY = "reader-font-scale";

function systemPrefersDark() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function apply(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && systemPrefersDark());
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  return dark ? "dark" : "light";
}

/** Inline script that runs before paint to avoid a flash of the wrong theme. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}")||"system";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.setAttribute("data-theme",d?"dark":"light");var f=localStorage.getItem("${FONT_KEY}");if(f){r.style.setProperty("--reader-font-scale",f)}}catch(e){}})();`;

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("system");
  const [resolved, setResolved] = useState<"light" | "dark">("light");
  const [fontScale, setFontScaleState] = useState(1);

  useEffect(() => {
    let saved: Theme = "system";
    try {
      const s = localStorage.getItem(STORAGE_KEY);
      if (s === "light" || s === "dark" || s === "system") saved = s;
      const f = parseFloat(localStorage.getItem(FONT_KEY) || "1");
      if (!Number.isNaN(f)) setFontScaleState(f);
    } catch {}
    setThemeState(saved);
    setResolved(apply(saved));

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      try {
        const cur = (localStorage.getItem(STORAGE_KEY) as Theme) || "system";
        if (cur === "system") setResolved(apply("system"));
      } catch {}
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    try {
      localStorage.setItem(STORAGE_KEY, t);
    } catch {}
    setResolved(apply(t));
  }, []);

  const setFontScale = useCallback((n: number) => {
    const v = Math.min(1.4, Math.max(0.85, Math.round(n * 100) / 100));
    setFontScaleState(v);
    try {
      localStorage.setItem(FONT_KEY, String(v));
    } catch {}
    document.documentElement.style.setProperty("--reader-font-scale", String(v));
  }, []);

  const value = useMemo(() => ({ theme, resolved, setTheme, fontScale, setFontScale }), [theme, resolved, setTheme, fontScale, setFontScale]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return { theme: "system", resolved: "light", setTheme: () => {}, fontScale: 1, setFontScale: () => {} };
  }
  return ctx;
}

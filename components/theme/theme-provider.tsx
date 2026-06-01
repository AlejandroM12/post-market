"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  applyTheme,
  readThemeFromStorage,
  saveThemeToStorage,
} from "@/lib/theme/apply-theme";
import {
  DEFAULT_THEME,
  type ThemeMode,
  type ThemePalette,
  type ThemeSettings,
  resolveDarkMode,
} from "@/lib/theme/config";

type ThemeContextValue = {
  settings: ThemeSettings;
  setMode: (mode: ThemeMode) => void;
  setPalette: (palette: ThemePalette) => void;
  isDark: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<ThemeSettings>(DEFAULT_THEME);
  const [isDark, setIsDark] = useState(false);

  const persist = useCallback((next: ThemeSettings) => {
    setSettings(next);
    saveThemeToStorage(next);
    applyTheme(next);
    setIsDark(resolveDarkMode(next.mode));
  }, []);

  useEffect(() => {
    persist(readThemeFromStorage());
  }, [persist]);

  useEffect(() => {
    if (settings.mode !== "system") return;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      applyTheme(settings);
      setIsDark(media.matches);
    };

    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [settings]);

  const value = useMemo(
    () => ({
      settings,
      setMode: (mode: ThemeMode) => persist({ ...settings, mode }),
      setPalette: (palette: ThemePalette) => persist({ ...settings, palette }),
      isDark,
    }),
    [settings, persist, isDark],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}

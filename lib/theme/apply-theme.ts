import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  parseStoredTheme,
  type ThemeSettings,
  resolveDarkMode,
} from "./config";

export function applyTheme(settings: ThemeSettings = DEFAULT_THEME) {
  const root = document.documentElement;
  root.setAttribute("data-palette", settings.palette);
  root.classList.toggle("dark", resolveDarkMode(settings.mode));
}

export function readThemeFromStorage(): ThemeSettings {
  if (typeof window === "undefined") return DEFAULT_THEME;
  return parseStoredTheme(localStorage.getItem(THEME_STORAGE_KEY));
}

export function saveThemeToStorage(settings: ThemeSettings) {
  localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(settings));
}

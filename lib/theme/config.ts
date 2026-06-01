export type ThemeMode = "light" | "dark" | "system";

export type ThemePalette =
  | "classic"
  | "ocean"
  | "forest"
  | "grape"
  | "amber"
  | "rose";

export type ThemeSettings = {
  mode: ThemeMode;
  palette: ThemePalette;
};

export const THEME_STORAGE_KEY = "pos-market-theme";

export const DEFAULT_THEME: ThemeSettings = {
  mode: "system",
  palette: "classic",
};

export const THEME_MODES: {
  id: ThemeMode;
  label: string;
  description: string;
}[] = [
  { id: "light", label: "Claro", description: "Fondo blanco, ideal con mucha luz" },
  { id: "dark", label: "Oscuro", description: "Menos brillo, cómodo de noche" },
  {
    id: "system",
    label: "Automático",
    description: "Sigue la preferencia del dispositivo",
  },
];

export const THEME_PALETTES: {
  id: ThemePalette;
  label: string;
  swatch: string;
}[] = [
  { id: "classic", label: "Clásico", swatch: "oklch(0.45 0 0)" },
  { id: "ocean", label: "Océano", swatch: "oklch(0.52 0.14 240)" },
  { id: "forest", label: "Bosque", swatch: "oklch(0.48 0.12 155)" },
  { id: "grape", label: "Uva", swatch: "oklch(0.52 0.18 300)" },
  { id: "amber", label: "Ámbar", swatch: "oklch(0.62 0.16 65)" },
  { id: "rose", label: "Rosa", swatch: "oklch(0.58 0.18 15)" },
];

export function isThemePalette(value: string): value is ThemePalette {
  return THEME_PALETTES.some((p) => p.id === value);
}

export function isThemeMode(value: string): value is ThemeMode {
  return THEME_MODES.some((m) => m.id === value);
}

export function parseStoredTheme(raw: string | null): ThemeSettings {
  if (!raw) return DEFAULT_THEME;
  try {
    const parsed = JSON.parse(raw) as Partial<ThemeSettings>;
    return {
      mode:
        parsed.mode && isThemeMode(parsed.mode) ? parsed.mode : DEFAULT_THEME.mode,
      palette:
        parsed.palette && isThemePalette(parsed.palette)
          ? parsed.palette
          : DEFAULT_THEME.palette,
    };
  } catch {
    return DEFAULT_THEME;
  }
}

export function resolveDarkMode(mode: ThemeMode): boolean {
  if (mode === "dark") return true;
  if (mode === "light") return false;
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

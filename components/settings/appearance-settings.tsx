import { cn } from "@/lib/utils";
import { THEME_MODES, THEME_PALETTES } from "@/lib/theme/config";
import { useTheme } from "@/components/theme/theme-provider";

export function AppearanceSettings() {
  const { settings, setMode, setPalette } = useTheme();

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div>
          <h3 className="text-base font-semibold">Modo de pantalla</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {THEME_MODES.map((mode) => (
            <ModeButton
              key={mode.id}
              active={settings.mode === mode.id}
              label={mode.label}
              onClick={() => setMode(mode.id)}
            />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h3 className="text-base font-semibold">Color de acento</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Botones, foco y acciones. Fondos siempre neutros.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {THEME_PALETTES.map((palette) => (
            <PalettePill
              key={palette.id}
              active={settings.palette === palette.id}
              label={palette.label}
              swatch={palette.swatch}
              onClick={() => setPalette(palette.id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function ModeButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full px-4 py-2 text-sm font-medium transition-all duration-150",
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "bg-muted text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      {label}
    </button>
  );
}

function PalettePill({
  active,
  label,
  swatch,
  onClick,
}: {
  active: boolean;
  label: string;
  swatch: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-full py-1.5 pr-3 pl-1.5 text-sm font-medium transition-all duration-150",
        active
          ? "bg-primary/10 text-foreground ring-2 ring-primary"
          : "bg-muted/80 text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <span
        className="size-6 shrink-0 rounded-full ring-1 ring-border/60"
        style={{ background: swatch }}
      />
      {label}
    </button>
  );
}

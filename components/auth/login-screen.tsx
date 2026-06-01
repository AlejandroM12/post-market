import { Check } from "lucide-react";

import { BrandLogo, BrandWordmark } from "@/components/auth/brand-logo";
import { LoginForm } from "@/components/auth/login-form";
import { LoginProductPreview } from "@/components/auth/login-product-preview";
import { AppearanceTrigger } from "@/components/settings/appearance-sheet";
import { BRAND } from "@/lib/brand/config";
import { cn } from "@/lib/utils";

const BADGES = [
  "Caja rápida",
  "Control de stock",
  "Historial de ventas",
  "Tickets e informes",
] as const;

function FeatureBadges({ onPrimary = false }: { onPrimary?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {BADGES.map((label) => (
        <li
          key={label}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium",
            onPrimary
              ? "bg-primary-foreground/12 text-primary-foreground ring-1 ring-primary-foreground/15"
              : "bg-muted text-muted-foreground ring-1 ring-border/60",
          )}
        >
          <Check
            className={cn(
              "size-3.5 shrink-0",
              onPrimary ? "text-primary-foreground" : "text-primary",
            )}
            strokeWidth={2.5}
          />
          {label}
        </li>
      ))}
    </ul>
  );
}

export function LoginScreen() {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1.12fr_1fr]">
      {/* Panel producto */}
      <aside className="relative hidden min-h-svh overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(160deg,color-mix(in_oklch,var(--primary-foreground)_14%,transparent)_0%,transparent_45%,color-mix(in_oklch,black_22%,var(--primary))_100%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,var(--primary-foreground)_1px,transparent_0)] [background-size:24px_24px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-20 top-20 size-80 rounded-full bg-primary-foreground/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 bottom-32 size-96 rounded-full bg-black/15 blur-3xl"
        />

        <div className="relative z-10 flex flex-1 flex-col justify-center gap-10 px-10 py-12 xl:gap-12 xl:px-14 xl:py-16">
          <div className="mx-auto w-full max-w-xl space-y-8">
            <div className="flex items-center gap-3">
              <BrandLogo size="md" variant="on-primary" />
              <BrandWordmark
                onPrimary
                subtitle={BRAND.tagline}
              />
            </div>

            <div className="space-y-4">
              <h1 className="max-w-md text-4xl font-bold leading-[1.08] tracking-tight xl:text-[2.75rem]">
                Vendé más rápido.
                <span className="block text-primary-foreground/90">
                  Controlá todo.
                </span>
              </h1>
              <p className="max-w-sm text-base leading-relaxed text-primary-foreground/75">
                Caja rápida. Stock claro. Todo en un solo lugar.
              </p>
            </div>

            <FeatureBadges onPrimary />
          </div>

          <LoginProductPreview className="mx-auto pb-8" />
        </div>
      </aside>

      {/* Panel login */}
      <main className="relative flex min-h-svh w-full items-center justify-center overflow-hidden bg-background px-5 py-12 sm:px-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent_55%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/3 left-1/2 size-[min(520px,90vw)] -translate-x-1/2 rounded-full bg-primary/8 blur-[80px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -right-16 size-72 rounded-full bg-primary/6 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,color-mix(in_oklch,var(--background)_80%,var(--primary)_20%)_100%)] opacity-30 dark:opacity-50"
        />

        <div className="relative z-10 w-full max-w-[420px]">
          <div className="mb-8 flex flex-col items-center text-center lg:mb-10">
            <BrandLogo size="lg" className="mb-5 lg:hidden" />
            <h2 className="text-2xl font-bold tracking-tight lg:text-3xl">
              <span className="lg:hidden">Accedé a tu panel</span>
              <span className="hidden lg:inline">Accedé a tu panel POS</span>
            </h2>
            <p className="mt-2 max-w-xs text-base text-muted-foreground">
              Ingresá para administrar tu negocio.
            </p>
          </div>

          <div className="rounded-2xl border border-border/60 bg-card/40 p-1 shadow-xl shadow-black/5 ring-1 ring-white/5 backdrop-blur-sm dark:bg-card/30 dark:shadow-black/20">
            <div className="rounded-[calc(1rem-4px)] bg-background/80 p-5 sm:p-6 dark:bg-background/60">
              <LoginForm />
            </div>
          </div>

          <div className="mt-6 lg:hidden">
            <FeatureBadges />
          </div>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            ¿No podés entrar?{" "}
            <span className="text-foreground/80">Hablá con tu supervisor.</span>
          </p>
        </div>
      </main>

      <AppearanceTrigger variant="floating" />
    </div>
  );
}

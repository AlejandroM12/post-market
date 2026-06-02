"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  Package,
  Palette,
  Printer,
  ScanLine,
  Scale,
  Shield,
  Smartphone,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";

import { BrandDomain, BrandLogo, BrandWordmark } from "@/components/brand/brand-logo";
import { BrowserMockup } from "@/components/marketing/browser-mockup";
import { Button } from "@/components/ui/button";
import {
  BRAND,
  BRAND_FEATURES,
  LANDING_COMPATIBILITY,
  LANDING_SHOWCASE,
  type LandingShowcaseId,
} from "@/lib/brand/config";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "#beneficios", label: "Beneficios" },
  { href: "#producto", label: "Producto" },
  { href: "#planes", label: "Planes" },
] as const;

const BENEFIT_ICONS = [Zap, Package, Users, BarChart3, Palette] as const;

const SHOWCASE_ICONS: Record<LandingShowcaseId, typeof Zap> = {
  pos: ScanLine,
  dashboard: TrendingUp,
  stock: Package,
};

export function LandingPage() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,color-mix(in_oklch,var(--primary)_12%,transparent),transparent_60%)]"
      />

      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandLogo size="sm" />
            <BrandWordmark />
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Button variant="ghost" nativeButton={false} render={<Link href="/login" />}>
              Ingresar
            </Button>
            <Button nativeButton={false} render={<Link href="/login" />}>
              Comenzar
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-5 pb-16 pt-14 sm:px-8 sm:pb-24 sm:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
                <Sparkles className="size-3.5" />
                POS moderno para minimarkets
              </div>

              <div className="space-y-4">
                <h1 className="text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.25rem]">
                  Vendé más rápido.
                  <span className="block text-muted-foreground">
                    Controlá todo.
                  </span>
                </h1>
                <p className="max-w-lg text-lg leading-relaxed text-muted-foreground">
                  {BRAND.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button size="lg" nativeButton={false} render={<Link href="/login" />}>
                  Probar gratis
                  <ArrowRight className="size-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  nativeButton={false}
                  render={<a href="#producto" />}
                >
                  Ver el producto
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="size-4 text-primary" />
                  Sin tarjeta de crédito
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="size-4 text-primary" />
                  Listo en minutos
                </span>
                <BrandDomain />
              </div>
            </div>

            <BrowserMockup
              size="hero"
              title="Caja Mercatto"
              subtitle="Punto de venta"
              imageSrc="/brand/screenshots/pos.png"
              screenshotId="pos"
              imageAlt="Caja Mercatto — punto de venta"
            />
          </div>
        </section>

        {/* Trust strip */}
        <section className="border-y border-border/60 bg-muted/20 py-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-4 px-5 text-sm text-muted-foreground sm:px-8">
            {[
              { icon: ScanLine, label: "Escaneo rápido" },
              { icon: BarChart3, label: "Reportes claros" },
              { icon: Users, label: "Cajero y supervisor" },
              { icon: Palette, label: "Modo claro u oscuro" },
              { icon: Shield, label: "Datos de tu negocio aislados" },
            ].map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-2 font-medium">
                <Icon className="size-4 text-primary" strokeWidth={2} />
                {label}
              </span>
            ))}
          </div>
        </section>

        {/* Benefits */}
        <section id="beneficios" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Todo lo que tu negocio necesita
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Caja, stock, historial, reportes y apariencia personalizable. Un solo
              sistema, sin complicaciones.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {BRAND_FEATURES.map((feature, index) => {
              const Icon = BENEFIT_ICONS[index] ?? Check;
              return (
                <article
                  key={feature.title}
                  className="rounded-2xl border border-border/70 bg-card/50 p-6 transition-colors hover:border-border hover:bg-card"
                >
                  <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" strokeWidth={2} />
                  </div>
                  <h3 className="text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Product showcase */}
        <section
          id="producto"
          className="border-y border-border/60 bg-muted/15 py-20 sm:py-28"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                El sistema en acción
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                Así se ve Mercatto
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                Una experiencia moderna diseñada para vender rápido y controlar tu
                negocio sin complicaciones.
              </p>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-3">
              {LANDING_SHOWCASE.map((item) => {
                const Icon = SHOWCASE_ICONS[item.id];
                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-border/70 bg-card/60 p-5 text-center"
                  >
                    <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" strokeWidth={2} />
                    </div>
                    <h3 className="font-semibold">{item.eyebrow}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.description.split(".")[0]}.
                    </p>
                  </article>
                );
              })}
            </div>

            <div className="mt-20 space-y-28 sm:mt-24">
              {LANDING_SHOWCASE.map((item, index) => {
                const reversed = index % 2 === 1;
                return (
                  <div
                    key={item.id}
                    className={cn(
                      "grid items-center gap-10 lg:gap-16",
                      reversed ? "lg:grid-cols-[1.15fr_1fr]" : "lg:grid-cols-[1fr_1.15fr]",
                    )}
                  >
                    <div className={cn("space-y-5", reversed && "lg:order-2")}>
                      <p className="text-sm font-semibold text-primary">
                        {item.eyebrow}
                      </p>
                      <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        {item.title}
                      </h3>
                      <p className="max-w-md text-base leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </div>

                    <div className={cn(reversed && "lg:order-1")}>
                      <BrowserMockup
                        title={item.title}
                        subtitle={item.eyebrow}
                        imageSrc={item.image ?? undefined}
                        screenshotId={item.id}
                        imageAlt={`${BRAND.name} — ${item.eyebrow}`}
                        align={reversed ? "left" : "right"}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Compatibility */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Compatible con tu mostrador
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Funciona con el equipamiento que ya usan los negocios reales.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { icon: ScanLine, ...LANDING_COMPATIBILITY[0] },
              { icon: Printer, ...LANDING_COMPATIBILITY[1] },
              { icon: Scale, ...LANDING_COMPATIBILITY[2] },
              { icon: Smartphone, ...LANDING_COMPATIBILITY[3] },
              { icon: BarChart3, ...LANDING_COMPATIBILITY[4] },
            ].map(({ icon: Icon, label, detail }) => (
              <div
                key={label}
                className="rounded-2xl border border-border/70 bg-card/40 p-5 text-center"
              >
                <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-xl bg-muted text-foreground">
                  <Icon className="size-5" strokeWidth={1.75} />
                </div>
                <p className="text-sm font-semibold">{label}</p>
                <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="planes" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-xl rounded-3xl border border-primary/20 bg-gradient-to-b from-primary/5 to-transparent p-8 text-center sm:p-12">
            <p className="text-sm font-medium text-primary">Planes simples</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Empezá hoy con {BRAND.name}
            </h2>
            <p className="mt-4 text-muted-foreground">
              Configurá tu negocio, cargá productos e imprimí tickets en minutos.
              Ideal para minimarkets, almacenes y kioscos.
            </p>
            <ul className="mx-auto mt-6 max-w-sm space-y-2 text-left text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Check className="size-4 shrink-0 text-primary" />
                Caja, stock e historial incluidos
              </li>
              <li className="flex items-center gap-2">
                <Check className="size-4 shrink-0 text-primary" />
                Modo claro, oscuro y color de acento incluidos
              </li>
              <li className="flex items-center gap-2">
                <Check className="size-4 shrink-0 text-primary" />
                Usuarios con roles para tu equipo
              </li>
              <li className="flex items-center gap-2">
                <Check className="size-4 shrink-0 text-primary" />
                Soporte para escalar cuando crezcas
              </li>
            </ul>
            <Button
              size="lg"
              className="mt-8"
              nativeButton={false}
              render={<Link href="/login" />}
            >
              Crear cuenta gratis
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-border/60 bg-muted/15 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Todo desde un solo panel
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Caja, stock, historial y reportes en tiempo real. Diseñado para negocios
              reales — rápido, moderno y fácil de usar.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button size="lg" nativeButton={false} render={<Link href="/login" />}>
                Probar Mercatto
                <ArrowRight className="size-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                nativeButton={false}
                render={<a href={`mailto:${BRAND.email}`} />}
              >
                Contactar ventas
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 bg-muted/20">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-5 py-10 sm:flex-row sm:px-8">
          <div className="flex items-center gap-2.5">
            <BrandLogo size="sm" />
            <div>
              <p className="font-semibold">{BRAND.name}</p>
              <p className="text-sm text-muted-foreground">{BRAND.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
            <a href={`mailto:${BRAND.email}`} className="hover:text-foreground">
              {BRAND.email}
            </a>
            <BrandDomain />
            <Link href="/login" className="hover:text-foreground">
              Ingresar
            </Link>
          </div>

          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {BRAND.name}
          </p>
        </div>
      </footer>
    </div>
  );
}

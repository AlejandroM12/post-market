"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Check,
  Palette,
  ScanLine,
  Shield,
  Sparkles,
  Users,
} from "lucide-react";

import { BrandDomain, BrandLogo, BrandWordmark } from "@/components/brand/brand-logo";
import { ProductScreenshot } from "@/components/marketing/product-screenshots";
import { Button } from "@/components/ui/button";
import {
  BRAND,
  BRAND_ASSETS,
  BRAND_FEATURES,
  BRAND_SCREENSHOTS,
  type BrandScreenshotId,
} from "@/lib/brand/config";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "#features", label: "Funciones" },
  { href: "#screenshots", label: "Producto" },
  { href: "#pricing", label: "Planes" },
] as const;

export function LandingPage() {
  const [activeShot, setActiveShot] = useState<BrandScreenshotId>("pos");
  const activeMeta = BRAND_SCREENSHOTS.find((s) => s.id === activeShot)!;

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
                Nuevo · POS para minimarkets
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
                  render={<a href="#screenshots" />}
                >
                  Ver el producto
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="size-4 text-primary" />
                  Sin tarjeta
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="size-4 text-primary" />
                  Multi-tenant
                </span>
                <BrandDomain />
              </div>
            </div>

            <div className="relative">
              <div
                aria-hidden
                className="absolute -inset-6 rounded-[2rem] bg-primary/10 blur-3xl"
              />
              <ProductScreenshot id="pos" className="relative" />
            </div>
          </div>
        </section>

        {/* Logos strip */}
        <section className="border-y border-border/60 bg-muted/20 py-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-4 px-5 text-sm text-muted-foreground sm:px-8">
            {[
              { icon: ScanLine, label: "Escaneo rápido" },
              { icon: BarChart3, label: "Informes claros" },
              { icon: Users, label: "Roles Cajero / Supervisor" },
              { icon: Palette, label: "Tema personalizable" },
              { icon: Shield, label: "Datos aislados por negocio" },
            ].map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-2 font-medium">
                <Icon className="size-4 text-primary" strokeWidth={2} />
                {label}
              </span>
            ))}
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Todo lo que tu negocio necesita
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Desde la caja hasta el historial. Un solo producto, cero fricción.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {BRAND_FEATURES.map((feature) => (
              <article
                key={feature.title}
                className="rounded-2xl border border-border/70 bg-card/50 p-6 transition-colors hover:border-border hover:bg-card"
              >
                <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Check className="size-5" strokeWidth={2.5} />
                </div>
                <h3 className="text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Screenshots */}
        <section
          id="screenshots"
          className="border-y border-border/60 bg-muted/15 py-20 sm:py-28"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Screenshots oficiales
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Así se ve {BRAND.name} en producción. Oscuro, rápido y listo para
                mostrar a clientes.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap justify-center gap-2">
              {BRAND_SCREENSHOTS.map((shot) => (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => setActiveShot(shot.id)}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-medium transition-all duration-150",
                    activeShot === shot.id
                      ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                      : "bg-background text-muted-foreground ring-1 ring-border hover:text-foreground",
                  )}
                >
                  {shot.label}
                </button>
              ))}
            </div>

            <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_1.1fr]">
              <div className="space-y-4 lg:sticky lg:top-24">
                <h3 className="text-2xl font-bold tracking-tight">
                  {activeMeta.title}
                </h3>
                <p className="text-muted-foreground">{activeMeta.description}</p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <Check className="size-4 shrink-0 text-primary" />
                    Interfaz optimizada para pantallas táctiles y teclado
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-4 shrink-0 text-primary" />
                    Diseño premium en modo oscuro con acento personalizable
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-4 shrink-0 text-primary" />
                    Listo para capturas de marketing y demos comerciales
                  </li>
                </ul>
              </div>

              <ProductScreenshot id={activeShot} />
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {BRAND_SCREENSHOTS.map((shot) => (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => setActiveShot(shot.id)}
                  className={cn(
                    "text-left transition-opacity",
                    activeShot === shot.id ? "opacity-100" : "opacity-70 hover:opacity-100",
                  )}
                >
                  <ProductScreenshot
                    id={shot.id}
                    active={activeShot === shot.id}
                    className="scale-[0.98]"
                  />
                  <p className="mt-2 text-center text-xs font-medium text-muted-foreground">
                    {shot.label}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-16 rounded-2xl border border-border/70 bg-card/40 p-6 sm:p-8">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold">Assets para marketing</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Capturas oficiales en alta resolución para web, pitch decks y
                    redes sociales.
                  </p>
                </div>
                <BrandDomain />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {(
                  [
                    { src: BRAND_ASSETS.screenshots.pos, label: "Caja POS" },
                    {
                      src: BRAND_ASSETS.screenshots.dashboard,
                      label: "Dashboard",
                    },
                  ] as const
                ).map(({ src, label }) => (
                  <figure
                    key={src}
                    className="overflow-hidden rounded-xl border border-border/70 bg-background"
                  >
                    <Image
                      src={src}
                      alt={`${BRAND.name} — ${label}`}
                      width={1200}
                      height={750}
                      className="h-auto w-full"
                    />
                    <figcaption className="border-t border-border/60 px-3 py-2 text-xs text-muted-foreground">
                      {label} · {src}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Pricing teaser */}
        <section id="pricing" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-xl rounded-3xl border border-primary/20 bg-gradient-to-b from-primary/5 to-transparent p-8 text-center sm:p-12">
            <p className="text-sm font-medium text-primary">Early access</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Empezá hoy en {BRAND.domain}
            </h2>
            <p className="mt-4 text-muted-foreground">
              Configurá tu negocio, cargá productos e imprimí tickets en minutos.
              Ideal para minimarkets, almacenes y kioscos.
            </p>
            <Button
              size="lg"
              className="mt-8"
              nativeButton={false}
              render={<Link href="/login" />}
            >
              Crear cuenta / Ingresar
              <ArrowRight className="size-4" />
            </Button>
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

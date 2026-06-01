import {
  History,
  LayoutDashboard,
  Package,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";

import { BRAND } from "@/lib/brand/config";
import { cn } from "@/lib/utils";

export function LoginProductPreview({ className }: { className?: string }) {
  return (
    <div className={cn("relative mx-auto w-full max-w-[520px]", className)}>
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-primary-foreground/10 blur-2xl"
      />

      {/* Dashboard mock — back layer */}
      <div className="relative overflow-hidden rounded-2xl border border-primary-foreground/20 bg-[oklch(0.99_0_0)] shadow-2xl ring-1 ring-primary-foreground/10">
        <div className="flex items-center gap-2 border-b border-black/5 bg-[oklch(0.97_0_0)] px-3 py-2">
          <div className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-[oklch(0.75_0.15_25)]" />
            <span className="size-2.5 rounded-full bg-[oklch(0.82_0.12_85)]" />
            <span className="size-2.5 rounded-full bg-[oklch(0.72_0.14_145)]" />
          </div>
          <div className="mx-auto max-w-[60%] truncate rounded-md bg-white px-3 py-0.5 text-[10px] text-[oklch(0.45_0_0)]">
            {BRAND.domain}/dashboard
          </div>
        </div>

        <div className="flex min-h-[220px]">
          <div className="hidden w-[88px] shrink-0 border-r border-black/5 bg-[oklch(0.985_0_0)] p-2 sm:block">
            <div className="mb-3 flex items-center gap-1.5 px-1">
              <div className="size-5 rounded-md bg-[oklch(0.46_0.12_155)]" />
              <div className="h-2 flex-1 rounded bg-black/8" />
            </div>
            <div className="space-y-1">
              {[
                { icon: LayoutDashboard, active: true },
                { icon: ShoppingCart, active: false },
                { icon: Package, active: false },
                { icon: History, active: false },
              ].map(({ icon: Icon, active }, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-1.5 py-1.5",
                    active
                      ? "bg-[oklch(0.46_0.12_155)] text-white"
                      : "text-[oklch(0.55_0_0)]",
                  )}
                >
                  <Icon className="size-3 shrink-0" strokeWidth={2} />
                  <div
                    className={cn(
                      "h-1.5 flex-1 rounded",
                      active ? "bg-white/40" : "bg-black/8",
                    )}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 p-3 sm:p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <div className="h-2.5 w-20 rounded bg-black/12" />
                <div className="mt-1.5 h-1.5 w-28 rounded bg-black/6" />
              </div>
              <div className="h-6 w-16 rounded-lg bg-[oklch(0.46_0.12_155)]" />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {[
                { label: "Ventas hoy", value: "$842.500", accent: true },
                { label: "Productos", value: "248" },
                { label: "Stock bajo", value: "6", warn: true },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-black/5 bg-white p-2.5 shadow-sm"
                >
                  <p className="text-[9px] text-[oklch(0.5_0_0)]">{stat.label}</p>
                  <p
                    className={cn(
                      "mt-1 text-sm font-semibold tabular-nums tracking-tight",
                      stat.accent && "text-[oklch(0.46_0.12_155)]",
                      stat.warn && "text-[oklch(0.58_0.16_65)]",
                      !stat.accent && !stat.warn && "text-[oklch(0.2_0_0)]",
                    )}
                  >
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-3 rounded-xl border border-black/5 bg-white p-2.5">
              <div className="mb-2 flex items-center gap-1.5 text-[9px] font-medium text-[oklch(0.45_0_0)]">
                <TrendingUp className="size-3 text-[oklch(0.46_0.12_155)]" />
                Ventas de la semana
              </div>
              <div className="flex h-14 items-end gap-1">
                {[38, 52, 44, 68, 58, 72, 64].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-sm bg-[oklch(0.46_0.12_155)] opacity-90"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* POS mock — front layer */}
      <div className="absolute -bottom-6 -right-2 w-[78%] overflow-hidden rounded-xl border border-primary-foreground/25 bg-[oklch(0.16_0_0)] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.55)] ring-1 ring-primary-foreground/15 sm:-right-6">
        <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
          <div className="flex items-center gap-2">
            <ShoppingCart className="size-3.5 text-[oklch(0.72_0.14_145)]" />
            <span className="text-[10px] font-medium text-white/90">Caja</span>
          </div>
          <span className="rounded-md bg-[oklch(0.72_0.14_145)] px-2 py-0.5 text-[9px] font-semibold text-[oklch(0.16_0.04_155)]">
            $24.350
          </span>
        </div>

        <div className="grid grid-cols-[1fr_88px] gap-2 p-2.5">
          <div className="grid grid-cols-3 gap-1.5">
            {["Pan", "Leche", "Arroz", "Aceite", "Snack", "Agua"].map(
              (name) => (
                <div
                  key={name}
                  className="rounded-lg border border-white/8 bg-white/5 p-1.5"
                >
                  <div className="mb-1.5 aspect-square rounded-md bg-white/10" />
                  <p className="truncate text-[8px] text-white/80">{name}</p>
                  <p className="text-[8px] font-medium text-[oklch(0.72_0.14_145)]">
                    $1.990
                  </p>
                </div>
              ),
            )}
          </div>

          <div className="rounded-lg border border-white/10 bg-white/5 p-2">
            <p className="text-[8px] font-medium text-white/60">Carrito</p>
            <div className="mt-2 space-y-1.5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-1.5 rounded bg-white/15" />
              ))}
            </div>
            <div className="mt-3 h-5 rounded-md bg-[oklch(0.72_0.14_145)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

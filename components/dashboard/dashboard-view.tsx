"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Circle,
  PackagePlus,
  Plus,
  ShoppingCart,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { DashboardCharts } from "@/components/dashboard/dashboard-charts";
import { RecentSalesPanel } from "@/components/dashboard/recent-sales-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useBusinessSettings } from "@/components/business/business-settings-provider";
import {
  formatChangePercent,
  formatDashboardDate,
  getGreetingName,
  getTimeGreeting,
} from "@/lib/dashboard/format";
import { formatCurrency } from "@/lib/format";
import { useDashboard } from "@/lib/hooks/use-dashboard";
import { useProducts } from "@/lib/hooks/use-products";
import {
  CRITICAL_STOCK_THRESHOLD,
  LOW_STOCK_THRESHOLD,
} from "@/lib/products/constants";
import { supabase } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export function DashboardView() {
  const { settings } = useBusinessSettings();
  const { data, loading } = useDashboard();
  const { products, loading: productsLoading } = useProducts();
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data: auth }) => {
      setUserName(getGreetingName(auth.user?.email));
    });
  }, []);

  const lowStockProducts = useMemo(
    () =>
      [...products]
        .filter((p) => p.stock <= LOW_STOCK_THRESHOLD)
        .sort((a, b) => Number(a.stock) - Number(b.stock))
        .slice(0, 5),
    [products],
  );

  const greeting = getTimeGreeting();
  const displayName = userName ?? "equipo";
  const todayTotal = data?.today.total ?? 0;
  const todayTickets = data?.today.ticketCount ?? 0;
  const avgTicket = data?.today.averageTicket ?? 0;
  const changeLabel = formatChangePercent(data?.changePercent ?? null);
  const changeUp = (data?.changePercent ?? 0) > 0;
  const changeDown = (data?.changePercent ?? 0) < 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* Header */}
      <header className="shrink-0 border-b bg-background px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {greeting}, {displayName} 👋
            </h1>
            <p className="mt-1 capitalize text-sm text-muted-foreground">
              {formatDashboardDate()} · {settings.businessName}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary ring-1 ring-primary/20">
              <Circle className="size-2 fill-current" />
              Caja abierta
            </span>
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              Caja #1
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Ventas hoy
            </p>
            <p className="text-4xl font-bold tabular-nums tracking-tight sm:text-5xl">
              {loading ? "—" : formatCurrency(todayTotal)}
            </p>
            {changeLabel ? (
              <p
                className={cn(
                  "mt-1 flex items-center gap-1 text-sm font-medium",
                  changeUp && "text-primary",
                  changeDown && "text-destructive",
                  !changeUp && !changeDown && "text-muted-foreground",
                )}
              >
                {changeUp ? (
                  <TrendingUp className="size-4" />
                ) : changeDown ? (
                  <TrendingDown className="size-4" />
                ) : null}
                {changeLabel}
              </p>
            ) : null}
          </div>
          {!loading && todayTickets > 0 ? (
            <p className="text-sm text-muted-foreground">
              Ticket promedio{" "}
              <span className="font-semibold tabular-nums text-foreground">
                {formatCurrency(avgTicket)}
              </span>
            </p>
          ) : null}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="space-y-5 p-5 sm:p-6">
          {/* KPIs */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Ventas hoy"
              value={loading ? "—" : formatCurrency(todayTotal)}
              hint={changeLabel ?? "Hoy"}
              tone={changeUp ? "success" : changeDown ? "danger" : "default"}
            />
            <KpiCard
              label="Tickets vendidos"
              value={loading ? "—" : String(todayTickets)}
              hint={
                todayTickets === 1 ? "1 venta" : `${todayTickets} ventas`
              }
            />
            <KpiCard
              label="Producto estrella"
              value={loading ? "—" : data?.topProductName ?? "—"}
              hint="Más vendido hoy"
              truncate
            />
            <KpiCard
              label="Alertas stock"
              value={
                loading || productsLoading
                  ? "—"
                  : String(data?.lowStockCount ?? 0)
              }
              hint={
                (data?.criticalStockCount ?? 0) > 0
                  ? `${data?.criticalStockCount} críticos`
                  : "Productos bajos"
              }
              tone={
                (data?.criticalStockCount ?? 0) > 0
                  ? "danger"
                  : (data?.lowStockCount ?? 0) > 0
                    ? "warning"
                    : "default"
              }
            />
          </div>

          {/* Resumen del día */}
          {!loading && data && todayTickets > 0 ? (
            <div className="rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/8 to-transparent px-5 py-4">
              <p className="text-sm font-semibold text-primary">
                Resumen del día
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                Hoy vendiste{" "}
                <strong>{formatCurrency(data.today.total)}</strong> en{" "}
                <strong>
                  {data.today.ticketCount} venta
                  {data.today.ticketCount === 1 ? "" : "s"}
                </strong>
                .
                {data.topCategoryName ? (
                  <>
                    {" "}
                    Tu categoría más fuerte fue{" "}
                    <strong>{data.topCategoryName}</strong>.
                  </>
                ) : null}
                {(data.criticalStockCount ?? 0) > 0 ? (
                  <>
                    {" "}
                    Tenés{" "}
                    <strong className="text-destructive">
                      {data.criticalStockCount} producto
                      {data.criticalStockCount === 1 ? "" : "s"}
                    </strong>{" "}
                    con stock crítico.
                  </>
                ) : null}
              </p>
            </div>
          ) : null}

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,26rem)] xl:grid-cols-[minmax(0,1fr)_minmax(24rem,28rem)] 2xl:grid-cols-[minmax(0,1fr)_minmax(26rem,32rem)]">
            <div className="min-w-0 space-y-5">
              {/* Caja gigante */}
              <Link
                href="/pos"
                className="group flex items-center justify-between gap-4 rounded-2xl border-2 border-primary bg-primary px-6 py-8 text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 hover:bg-primary/90 hover:shadow-primary/35 active:scale-[0.99] sm:px-8 sm:py-10"
              >
                <div className="flex items-center gap-4">
                  <span className="flex size-14 items-center justify-center rounded-2xl bg-primary-foreground/15 sm:size-16">
                    <ShoppingCart
                      className="size-7 sm:size-8"
                      strokeWidth={2}
                    />
                  </span>
                  <div>
                    <p className="text-2xl font-bold sm:text-3xl">Caja abierta</p>
                    <p className="mt-0.5 text-primary-foreground/80">
                      Ir a caja →
                    </p>
                  </div>
                </div>
                <ArrowRight className="size-8 shrink-0 transition-transform group-hover:translate-x-1" />
              </Link>

              {/* Shortcuts */}
              <div className="flex flex-wrap gap-2">
                <Shortcut href="/pos" icon={Plus} label="Nueva venta" />
                <Shortcut href="/productos" icon={PackagePlus} label="Agregar producto" />
                <Shortcut href="/stock" icon={Wallet} label="Ingreso stock" />
              </div>

              {/* Charts */}
              {data ? <DashboardCharts data={data} /> : null}
            </div>

            {/* Columna actividad — más ancha para leer ventas sin recortes */}
            <aside className="min-w-0 space-y-4 lg:max-w-none">
              <RecentSalesPanel
                initialSales={data?.recentSales ?? []}
                salesTodayCount={data?.today.ticketCount ?? 0}
                loading={loading}
              />

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-base">Stock bajo</CardTitle>
                  {(data?.lowStockCount ?? 0) > 0 ? (
                    <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">
                      {data?.lowStockCount}
                    </span>
                  ) : null}
                </CardHeader>
                <CardContent>
                  {productsLoading ? (
                    <p className="text-sm text-muted-foreground">Cargando…</p>
                  ) : lowStockProducts.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Inventario OK
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {lowStockProducts.map((p) => {
                        const critical = p.stock <= CRITICAL_STOCK_THRESHOLD;
                        return (
                          <li
                            key={p.id}
                            className="flex items-center justify-between gap-2 text-sm"
                          >
                            <span className="flex min-w-0 items-center gap-1.5 truncate">
                              {critical ? (
                                <AlertTriangle className="size-3.5 shrink-0 text-destructive" />
                              ) : (
                                <span className="size-2 shrink-0 rounded-full bg-amber-500" />
                              )}
                              {p.name}
                            </span>
                            <span
                              className={cn(
                                "shrink-0 font-semibold tabular-nums",
                                critical
                                  ? "text-destructive"
                                  : "text-amber-600 dark:text-amber-400",
                              )}
                            >
                              {p.stock} u.
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4 w-full"
                    nativeButton={false}
                    render={<Link href="/stock" />}
                  >
                    Ver inventario
                  </Button>
                </CardContent>
              </Card>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  hint,
  tone = "default",
  truncate = false,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "success" | "warning" | "danger";
  truncate?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-card p-4",
        tone === "success" && "border-primary/25",
        tone === "warning" && "border-amber-500/30",
        tone === "danger" && "border-destructive/30",
      )}
    >
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-1 text-xl font-bold tabular-nums tracking-tight",
          truncate && "truncate text-base sm:text-lg",
          tone === "danger" && "text-destructive",
          tone === "warning" && "text-amber-600 dark:text-amber-400",
        )}
      >
        {value}
      </p>
      {hint ? (
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

function Shortcut({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
}) {
  return (
    <Button
      variant="outline"
      size="sm"
      className="gap-1.5"
      nativeButton={false}
      render={<Link href={href} />}
    >
      <Icon className="size-3.5" strokeWidth={2} />
      {label}
    </Button>
  );
}

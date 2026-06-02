"use client";

import {
  BarChart3,
  Boxes,
  History,
  ScanLine,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { BrandScreenshotId } from "@/lib/brand/config";

type ProductScreenshotProps = {
  id: BrandScreenshotId;
  className?: string;
  active?: boolean;
  frameless?: boolean;
};

export function ProductScreenshot({
  id,
  className,
  active = true,
  frameless = false,
}: ProductScreenshotProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xl shadow-black/20 ring-1 ring-white/5 transition-opacity duration-300",
        !active && "opacity-40",
        frameless && "rounded-none border-0 shadow-none ring-0",
        className,
      )}
    >
      {!frameless ? <ScreenshotChrome id={id} /> : null}
      {id === "pos" ? <PosScreenshot /> : null}
      {id === "dashboard" ? <DashboardScreenshot /> : null}
      {id === "stock" ? <StockScreenshot /> : null}
      {id === "history" ? <HistoryScreenshot /> : null}
    </div>
  );
}

function ScreenshotChrome({ id }: { id: BrandScreenshotId }) {
  const labels: Record<BrandScreenshotId, string> = {
    pos: "mercatto.app/pos",
    dashboard: "mercatto.app/dashboard",
    stock: "mercatto.app/stock",
    history: "mercatto.app/historial",
  };

  return (
    <div className="flex items-center gap-2 border-b border-border/60 bg-muted/40 px-3 py-2">
      <div className="flex gap-1.5">
        <span className="size-2.5 rounded-full bg-red-500/80" />
        <span className="size-2.5 rounded-full bg-amber-500/80" />
        <span className="size-2.5 rounded-full bg-emerald-500/80" />
      </div>
      <div className="mx-auto max-w-[70%] truncate rounded-md bg-background/80 px-3 py-0.5 text-[10px] text-muted-foreground">
        {labels[id]}
      </div>
    </div>
  );
}

function PosScreenshot() {
  return (
    <div className="grid min-h-[280px] grid-cols-[1fr_140px] bg-background">
      <div className="border-r border-border/60 p-3">
        <div className="mb-3 flex h-10 items-center gap-2 rounded-xl border-2 border-primary/30 bg-muted/30 px-3 ring-4 ring-primary/5">
          <ScanLine className="size-4 text-primary" />
          <span className="text-xs text-muted-foreground">Escaneá un código…</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { name: "Leche entera", cat: "Lácteos", price: "$1.290", color: "#fbbf24" },
            { name: "Pan hallulla", cat: "Panadería", price: "$890", color: "#d97706" },
            { name: "Tomate kg", cat: "Verdulería", price: "$1.590", color: "#22c55e" },
            { name: "Coca-Cola", cat: "Bebidas", price: "$1.100", color: "#3b82f6" },
            { name: "Detergente", cat: "Limpieza", price: "$2.490", color: "#6366f1" },
            { name: "Jamón", cat: "Carnicería", price: "$3.200", color: "#f97316" },
          ].map((item) => (
            <div
              key={item.name}
              className="rounded-lg border border-border/70 bg-card p-2"
              style={{ borderLeftWidth: 3, borderLeftColor: item.color }}
            >
              <p className="truncate text-[8px] uppercase text-muted-foreground">
                {item.cat}
              </p>
              <p className="truncate text-[10px] font-semibold">{item.name}</p>
              <p className="text-[10px] font-bold tabular-nums text-primary">
                {item.price}
              </p>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-sidebar p-2.5 text-sidebar-foreground">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold">
          <ShoppingCart className="size-3.5 text-primary" />
          Carrito
        </div>
        <div className="space-y-1.5">
          {["Leche x2", "Pan x1"].map((line) => (
            <div
              key={line}
              className="rounded-md bg-sidebar-accent/70 px-2 py-1.5 text-[10px]"
            >
              {line}
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-lg bg-primary py-2 text-center text-[10px] font-bold text-primary-foreground">
          Cobrar $3.470
        </div>
      </div>
    </div>
  );
}

function DashboardScreenshot() {
  return (
    <div className="min-h-[280px] bg-background p-4">
      <div className="mb-4">
        <p className="text-sm font-bold">Panel de control</p>
        <p className="text-xs text-muted-foreground">Resumen del negocio</p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Ventas hoy", value: "$842.500", icon: TrendingUp },
          { label: "Productos", value: "248", icon: Boxes },
          { label: "Stock bajo", value: "6", icon: BarChart3, warn: true },
        ].map(({ label, value, icon: Icon, warn }) => (
          <div key={label} className="rounded-xl border border-border/70 bg-card p-3">
            <Icon
              className={cn("mb-2 size-4", warn ? "text-amber-500" : "text-primary")}
            />
            <p className="text-[10px] text-muted-foreground">{label}</p>
            <p
              className={cn(
                "text-sm font-bold tabular-nums",
                warn ? "text-amber-500" : "text-foreground",
              )}
            >
              {value}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-xl border border-border/70 bg-card p-3">
        <p className="mb-2 text-[10px] font-medium text-muted-foreground">
          Ventas de la semana
        </p>
        <div className="flex h-16 items-end gap-1">
          {[38, 52, 44, 68, 58, 72, 64].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-sm bg-primary/80"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function StockScreenshot() {
  const rows = [
    { name: "Arroz 1kg", stock: 4, status: "Crítico" },
    { name: "Aceite", stock: 12, status: "Bajo" },
    { name: "Agua 2L", stock: 48, status: "Normal" },
  ];

  return (
    <div className="min-h-[280px] bg-background p-4">
      <p className="mb-3 text-sm font-bold">Stock</p>
      <div className="overflow-hidden rounded-xl border border-border/70">
        <div className="grid grid-cols-[1fr_auto_auto] gap-2 border-b border-border/60 bg-muted/30 px-3 py-2 text-[10px] font-medium text-muted-foreground">
          <span>Producto</span>
          <span>Stock</span>
          <span>Estado</span>
        </div>
        {rows.map((row) => (
          <div
            key={row.name}
            className="grid grid-cols-[1fr_auto_auto] items-center gap-2 border-b border-border/40 px-3 py-2.5 last:border-0"
          >
            <span className="text-xs font-medium">{row.name}</span>
            <span className="text-xs tabular-nums">{row.stock}</span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-medium",
                row.status === "Crítico" && "bg-destructive/10 text-destructive",
                row.status === "Bajo" && "bg-amber-500/10 text-amber-600",
                row.status === "Normal" && "bg-primary/10 text-primary",
              )}
            >
              {row.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function HistoryScreenshot() {
  return (
    <div className="min-h-[280px] bg-background p-4">
      <p className="mb-3 text-sm font-bold">Historial</p>
      <div className="space-y-2">
        {[
          { type: "Venta", detail: "Ticket #1042", amount: "+$24.350" },
          { type: "Movimiento", detail: "Ajuste arroz", amount: "+12 u." },
          { type: "Venta", detail: "Ticket #1041", amount: "+$8.990" },
        ].map((row) => (
          <div
            key={row.detail}
            className="flex items-center justify-between rounded-xl border border-border/70 bg-card px-3 py-2.5"
          >
            <div>
              <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                {row.type}
              </span>
              <p className="mt-1 text-xs text-muted-foreground">{row.detail}</p>
            </div>
            <span className="text-xs font-bold tabular-nums text-primary">
              {row.amount}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

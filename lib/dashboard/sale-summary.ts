import { startOfDay } from "@/lib/history/filters";

import type { DashboardRecentSale } from "./api";

export function buildSaleSummary(sale: Pick<
  DashboardRecentSale,
  "itemCount" | "topProductName" | "secondProductName"
>): string {
  const top = sale.topProductName?.trim();
  const second = sale.secondProductName?.trim();
  const count = sale.itemCount;

  if (!top || count === 0) return "Venta registrada";
  if (count === 1) return top;
  if (count === 2 && second) return `${top}, ${second}`;
  return `${top} + ${count - 1} más`;
}

export function formatSaleTime(iso: string, now = new Date()) {
  const date = new Date(iso);
  const diffMs = now.getTime() - date.getTime();
  const mins = Math.floor(diffMs / 60_000);

  const todayStart = startOfDay(now).getTime();
  const dateStart = startOfDay(date).getTime();
  const isToday = dateStart === todayStart;

  if (isToday && mins < 60) {
    if (mins < 1) return "Hace un momento";
    return `Hace ${mins} min`;
  }

  const clock = new Intl.DateTimeFormat("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

  if (isToday) return `${clock} hs`;

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateStart === startOfDay(yesterday).getTime()) {
    return `Ayer ${clock} hs`;
  }

  const dayLabel = new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    month: "short",
  }).format(date);

  return `${dayLabel} · ${clock} hs`;
}

export function saleProductCountLabel(count: number) {
  if (count === 0) return "Sin detalle";
  if (count === 1) return "1 producto";
  return `${count} productos`;
}

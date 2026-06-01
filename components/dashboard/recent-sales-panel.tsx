"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Banknote,
  CreditCard,
  QrCode,
  Receipt,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  fetchRecentSales,
  type DashboardRecentSale,
} from "@/lib/dashboard/api";
import {
  buildSaleSummary,
  formatSaleTime,
  saleProductCountLabel,
} from "@/lib/dashboard/sale-summary";
import { formatCurrency } from "@/lib/format";
import {
  paymentMethodLabel,
  type PaymentMethod,
} from "@/lib/payments/constants";
import { shortSaleId } from "@/lib/ticket";
import { supabase } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const PAYMENT_ICONS: Record<PaymentMethod, LucideIcon> = {
  cash: Banknote,
  card: CreditCard,
  qr: QrCode,
  transfer: ArrowLeftRight,
};

type RecentSalesPanelProps = {
  initialSales: DashboardRecentSale[];
  salesTodayCount: number;
  loading?: boolean;
};

export function RecentSalesPanel({
  initialSales,
  salesTodayCount,
  loading = false,
}: RecentSalesPanelProps) {
  const [sales, setSales] = useState(initialSales);
  const [flashId, setFlashId] = useState<string | null>(null);
  const knownIdsRef = useRef(new Set(initialSales.map((s) => s.id)));

  useEffect(() => {
    setSales(initialSales);
    knownIdsRef.current = new Set(initialSales.map((s) => s.id));
  }, [initialSales]);

  const refreshRecent = useCallback(async () => {
    const next = await fetchRecentSales(5);
    const newSale = next.find((s) => !knownIdsRef.current.has(s.id));
    if (newSale) {
      setFlashId(newSale.id);
      window.setTimeout(() => setFlashId(null), 600);
    }
    knownIdsRef.current = new Set(next.map((s) => s.id));
    setSales(next);
  }, []);

  useEffect(() => {
    const channel = supabase
      .channel("dashboard-recent-sales")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "sales" },
        () => {
          void refreshRecent();
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [refreshRecent]);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Últimas ventas</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 p-0 pb-2">
        {loading ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            Cargando actividad…
          </p>
        ) : sales.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-muted">
              <Receipt className="size-6 text-muted-foreground" strokeWidth={1.75} />
            </span>
            <p className="text-sm font-medium">Todavía no hay ventas hoy</p>
            <p className="text-xs text-muted-foreground">
              Cuando cobres en caja, aparecerán acá al instante.
            </p>
          </div>
        ) : salesTodayCount === 0 ? (
          <p className="px-4 pt-2 pb-1 text-xs text-muted-foreground">
            Sin ventas hoy · últimas registradas
          </p>
        ) : null}

        {!loading && sales.length > 0 ? (
          <ul>
            {sales.map((sale) => (
              <RecentSaleRow
                key={sale.id}
                sale={sale}
                flash={flashId === sale.id}
              />
            ))}
          </ul>
        ) : null}

        <div className="px-4 pt-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-muted-foreground hover:text-foreground"
            nativeButton={false}
            render={<Link href="/historial" />}
          >
            Ver historial
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function RecentSaleRow({
  sale,
  flash,
}: {
  sale: DashboardRecentSale;
  flash: boolean;
}) {
  const Icon = PAYMENT_ICONS[sale.paymentMethod];
  const summary = buildSaleSummary(sale);
  const timeLabel = formatSaleTime(sale.createdAt);
  const countLabel = saleProductCountLabel(sale.itemCount);

  return (
    <li
      className={cn(
        "border-b border-border/50 px-4 py-4 transition-all duration-500 last:border-0 sm:px-5",
        flash && "animate-in fade-in slide-in-from-top-2 bg-primary/5",
      )}
    >
      <p className="line-clamp-2 text-sm font-semibold leading-snug text-foreground">
        {summary}
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Icon className="size-3.5 shrink-0 text-primary/80" strokeWidth={2} />
          {paymentMethodLabel(sale.paymentMethod)}
        </span>
        <span className="text-border">·</span>
        <span>{countLabel}</span>
        <span className="text-border">·</span>
        <span>{timeLabel}</span>
      </div>

      <div className="mt-2.5 flex items-end justify-between gap-3">
        <span className="font-mono text-[10px] text-muted-foreground/70">
          Venta #{shortSaleId(sale.id)}
        </span>
        <span className="shrink-0 text-lg font-bold tabular-nums tracking-tight text-primary">
          {formatCurrency(sale.total)}
        </span>
      </div>
    </li>
  );
}

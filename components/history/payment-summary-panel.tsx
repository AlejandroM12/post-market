"use client";

import {
  ArrowLeftRight,
  Banknote,
  CreditCard,
  QrCode,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PaymentMethodSummary } from "@/lib/history/api";
import { formatCurrency } from "@/lib/format";
import type { PaymentMethod } from "@/lib/payments/constants";
import { cn } from "@/lib/utils";

const METHOD_ICONS: Record<PaymentMethod, LucideIcon> = {
  cash: Banknote,
  card: CreditCard,
  qr: QrCode,
  transfer: ArrowLeftRight,
};

type PaymentSummaryPanelProps = {
  summary: PaymentMethodSummary[];
  loading: boolean;
  activeMethod?: PaymentMethod | null;
  onSelectMethod?: (method: PaymentMethod | null) => void;
};

export function PaymentSummaryPanel({
  summary,
  loading,
  activeMethod = null,
  onSelectMethod,
}: PaymentSummaryPanelProps) {
  const withSales = summary.filter((row) => row.saleCount > 0);
  const grandTotal = withSales.reduce((sum, row) => sum + row.totalAmount, 0);

  if (loading) {
    return (
      <Card className="mb-6">
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Cargando resumen de pagos…
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-6">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Pagos por método</CardTitle>
        <CardDescription>
          Totales del período seleccionado
          {grandTotal > 0 ? ` · ${formatCurrency(grandTotal)} en ventas` : ""}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {summary.map((row) => {
            const Icon = METHOD_ICONS[row.paymentMethod];
            const isActive = activeMethod === row.paymentMethod;
            const hasSales = row.saleCount > 0;

            return (
              <button
                key={row.paymentMethod}
                type="button"
                disabled={!onSelectMethod}
                onClick={() => {
                  if (!onSelectMethod) return;
                  onSelectMethod(isActive ? null : row.paymentMethod);
                }}
                className={cn(
                  "flex flex-col items-start rounded-xl border p-3 text-left transition-all duration-150",
                  onSelectMethod && "hover:border-border hover:bg-muted/40",
                  isActive
                    ? "border-primary bg-primary/5 ring-2 ring-primary/25"
                    : "border-border/70 bg-card",
                  !hasSales && "opacity-60",
                )}
              >
                <div className="mb-2 flex w-full items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex size-8 items-center justify-center rounded-lg",
                      isActive
                        ? "bg-primary/15 text-primary"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    <Icon className="size-4" strokeWidth={2} />
                  </span>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {row.saleCount} venta{row.saleCount === 1 ? "" : "s"}
                  </span>
                </div>
                <span className="text-sm font-medium">{row.label}</span>
                <span className="mt-1 text-lg font-bold tabular-nums">
                  {formatCurrency(row.totalAmount)}
                </span>
              </button>
            );
          })}
        </div>
        {onSelectMethod ? (
          <p className="mt-3 text-xs text-muted-foreground">
            Tocá un método para filtrar el historial de ventas. Volvé a tocar para
            quitar el filtro.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}

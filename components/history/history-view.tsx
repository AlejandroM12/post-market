"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye } from "lucide-react";

import { HistoryCharts } from "@/components/history/history-charts";
import { PaymentSummaryPanel } from "@/components/history/payment-summary-panel";
import { SaleDetailDialog } from "@/components/history/sale-detail-dialog";
import { TopProductsPanel } from "@/components/history/top-products-panel";
import { AppHeader } from "@/components/layout/app-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  HISTORY_KIND_FILTERS,
  HISTORY_KIND_LABELS,
  HISTORY_PAGE_SIZE,
  type HistoryKindFilter,
} from "@/lib/history/constants";
import {
  defaultHistoryFromDate,
  formatHistoryDateTime,
  toDateInputValue,
} from "@/lib/history/filters";
import { useHistoryFeed } from "@/lib/hooks/use-history-feed";
import { useHistoryStats } from "@/lib/hooks/use-history-stats";
import { useHistoryTopProducts } from "@/lib/hooks/use-history-top-products";
import { usePaymentSummary } from "@/lib/hooks/use-payment-summary";
import {
  paymentMethodLabel,
  type PaymentMethod,
} from "@/lib/payments/constants";
import { cn } from "@/lib/utils";

export function HistoryView() {
  const [kindFilter, setKindFilter] = useState<HistoryKindFilter>("all");
  const [fromDate, setFromDate] = useState(defaultHistoryFromDate);
  const [toDate, setToDate] = useState(toDateInputValue(new Date()));
  const [page, setPage] = useState(0);
  const [selectedSaleId, setSelectedSaleId] = useState<string | null>(null);
  const [saleDialogOpen, setSaleDialogOpen] = useState(false);
  const [paymentFilter, setPaymentFilter] = useState<PaymentMethod | null>(null);

  useEffect(() => {
    setPage(0);
  }, [kindFilter, fromDate, toDate, paymentFilter]);

  useEffect(() => {
    if (kindFilter !== "all" && kindFilter !== "sale" && paymentFilter) {
      setPaymentFilter(null);
    }
  }, [kindFilter, paymentFilter]);

  const { entries, totalCount, loading, error, reload } = useHistoryFeed({
    kind: kindFilter,
    fromDate,
    toDate,
    page,
    paymentMethod: paymentFilter,
  });

  const {
    stats,
    loading: statsLoading,
    reload: reloadStats,
  } = useHistoryStats(fromDate, toDate);

  const {
    products: topProducts,
    loading: topProductsLoading,
    reload: reloadTopProducts,
  } = useHistoryTopProducts(fromDate, toDate);

  const {
    summary: paymentSummary,
    loading: paymentSummaryLoading,
    reload: reloadPaymentSummary,
  } = usePaymentSummary(fromDate, toDate);

  const totalPages = Math.max(1, Math.ceil(totalCount / HISTORY_PAGE_SIZE));
  const pageStart = totalCount === 0 ? 0 : page * HISTORY_PAGE_SIZE + 1;
  const pageEnd = Math.min((page + 1) * HISTORY_PAGE_SIZE, totalCount);

  function resetDates() {
    setFromDate(defaultHistoryFromDate());
    setToDate(toDateInputValue(new Date()));
  }

  function openSaleDetail(referenceId: string) {
    setSelectedSaleId(referenceId);
    setSaleDialogOpen(true);
  }

  function handleRefresh() {
    void reload();
    void reloadStats();
    void reloadTopProducts();
    void reloadPaymentSummary();
  }

  function handlePaymentFilter(method: PaymentMethod | null) {
    setPaymentFilter(method);
    if (method && kindFilter !== "all" && kindFilter !== "sale") {
      setKindFilter("sale");
    }
  }

  return (
    <>
      <AppHeader
        title="Historial"
        description="Ventas, movimientos, cargas y ediciones de productos"
        actions={
          <Button variant="outline" onClick={handleRefresh}>
            Actualizar
          </Button>
        }
      />

      <div className="flex-1 overflow-y-auto p-6">
        <div className="mb-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {HISTORY_KIND_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setKindFilter(f.id)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                  kindFilter === f.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-accent",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4">
            <div className="space-y-1.5">
              <label htmlFor="history-from" className="text-sm font-medium">
                Desde
              </label>
              <Input
                id="history-from"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-[11rem]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="history-to" className="text-sm font-medium">
                Hasta
              </label>
              <Input
                id="history-to"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-[11rem]"
              />
            </div>
            <Button type="button" variant="ghost" onClick={resetDates}>
              Últimos 30 días
            </Button>
            <p className="w-full text-sm text-muted-foreground">
              {totalCount} registro{totalCount === 1 ? "" : "s"} en el rango
              seleccionado
              {paymentFilter
                ? ` · solo ${paymentMethodLabel(paymentFilter).toLowerCase()}`
                : ""}
            </p>
          </div>
        </div>

        <PaymentSummaryPanel
          summary={paymentSummary}
          loading={paymentSummaryLoading}
          activeMethod={paymentFilter}
          onSelectMethod={handlePaymentFilter}
        />

        <section className="mb-6">
          <h2 className="mb-3 text-sm font-semibold text-foreground">
            Registros
          </h2>
          <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha y hora</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Detalle</TableHead>
                <TableHead className="text-right">Monto / cambio</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-12 text-center">
                    Cargando historial…
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-12 text-center">
                    <p className="font-medium text-destructive">
                      No se pudo cargar el historial
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {error}
                    </p>
                  </TableCell>
                </TableRow>
              ) : entries.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-12 text-center text-sm text-muted-foreground"
                  >
                    No hay registros para estos filtros
                  </TableCell>
                </TableRow>
              ) : (
                entries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {formatHistoryDateTime(entry.at)}
                    </TableCell>
                    <TableCell>
                      <KindBadge kind={entry.kind} />
                    </TableCell>
                    <TableCell className="max-w-[16rem] sm:max-w-xs lg:max-w-md">
                      <p
                        className={cn(
                          "font-medium leading-snug",
                          entry.kind === "sale" && "line-clamp-2",
                        )}
                      >
                        {entry.title}
                      </p>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {entry.detail}
                      </p>
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {entry.amountLabel ? (
                        <span className="text-foreground">
                          {entry.amountLabel}
                        </span>
                      ) : entry.changeLabel ? (
                        <span
                          className={cn(
                            entry.changeLabel.startsWith("+")
                              ? "text-primary"
                              : "text-destructive",
                          )}
                        >
                          {entry.changeLabel}
                        </span>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {entry.kind === "sale" && entry.referenceId ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Ver detalle de venta"
                          onClick={() => openSaleDetail(entry.referenceId!)}
                        >
                          <Eye className="size-4" />
                        </Button>
                      ) : null}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {totalCount > HISTORY_PAGE_SIZE ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
              <p className="text-sm text-muted-foreground">
                Mostrando {pageStart}–{pageEnd} de {totalCount}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page === 0 || loading}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  <ChevronLeft className="size-4" />
                  Anterior
                </Button>
                <span className="text-sm tabular-nums text-muted-foreground">
                  Página {page + 1} de {totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages - 1 || loading}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Siguiente
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          ) : null}
          </div>
        </section>

        <HistoryCharts stats={stats} loading={statsLoading} />

        <TopProductsPanel
          products={topProducts}
          loading={topProductsLoading}
        />
      </div>

      <SaleDetailDialog
        saleId={selectedSaleId}
        open={saleDialogOpen}
        onOpenChange={setSaleDialogOpen}
      />
    </>
  );
}

function KindBadge({ kind }: { kind: keyof typeof HISTORY_KIND_LABELS }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-md px-2 py-0.5 text-xs font-semibold",
        kind === "sale" && "bg-primary/10 text-primary",
        kind === "movement" && "bg-blue-500/15 text-blue-700 dark:text-blue-400",
        kind === "import" && "bg-amber-500/15 text-amber-800 dark:text-amber-400",
        kind === "edit" && "bg-violet-500/15 text-violet-700 dark:text-violet-400",
      )}
    >
      {HISTORY_KIND_LABELS[kind]}
    </span>
  );
}

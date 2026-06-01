"use client";

import { useEffect, useState } from "react";
import { Printer } from "lucide-react";

import { useBusinessSettings } from "@/components/business/business-settings-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fetchSaleDetail, type SaleDetail } from "@/lib/history/api";
import { formatHistoryDateTime } from "@/lib/history/filters";
import { formatCurrency, formatWeightKg } from "@/lib/format";
import { printSaleTicket } from "@/lib/ticket-print";
import {
  buildTicketFromSaleDetail,
  paymentMethodLabel,
  shortSaleId,
} from "@/lib/ticket";

type SaleDetailDialogProps = {
  saleId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function SaleDetailDialog({
  saleId,
  open,
  onOpenChange,
}: SaleDetailDialogProps) {
  const { ticketInfo } = useBusinessSettings();
  const [detail, setDetail] = useState<SaleDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !saleId) {
      setDetail(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    void fetchSaleDetail(saleId)
      .then((data) => {
        if (!cancelled) setDetail(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "No se pudo cargar la venta",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, saleId]);

  function handleReprint() {
    if (!detail) return;
    printSaleTicket(buildTicketFromSaleDetail(detail), ticketInfo);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {saleId ? `Venta #${shortSaleId(saleId)}` : "Detalle de venta"}
          </DialogTitle>
          <DialogDescription>
            Productos incluidos en el ticket
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Cargando detalle…
          </p>
        ) : error ? (
          <p className="py-8 text-center text-sm text-destructive">{error}</p>
        ) : detail ? (
          <div className="space-y-4">
            <div className="grid gap-2 rounded-lg border bg-muted/30 p-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Fecha</span>
                <span>{formatHistoryDateTime(detail.createdAt)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Pago</span>
                <span>{paymentMethodLabel(detail.paymentMethod)}</span>
              </div>
              <div className="flex justify-between gap-4 font-semibold">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatCurrency(detail.total)}
                </span>
              </div>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Producto</TableHead>
                  <TableHead className="text-right">Cant.</TableHead>
                  <TableHead className="text-right">Subtotal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {detail.items.map((item, index) => (
                  <TableRow key={`${item.name}-${index}`}>
                    <TableCell>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.isWeightBased
                          ? `${formatCurrency(item.unitPrice)}/kg`
                          : `${formatCurrency(item.unitPrice)} c/u`}
                      </p>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {item.isWeightBased
                        ? `${formatWeightKg(item.quantity)} kg`
                        : item.quantity}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCurrency(item.subtotal)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : null}

        <DialogFooter className="gap-2 sm:justify-between">
          <Button
            type="button"
            variant="secondary"
            disabled={!detail || loading}
            onClick={handleReprint}
          >
            <Printer className="size-4" />
            Imprimir ticket
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cerrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

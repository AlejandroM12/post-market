"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatWeightKg } from "@/lib/format";
import type { StockMovement } from "@/lib/stock/types";
import { cn } from "@/lib/utils";

function formatMovementDate(iso: string) {
  return new Intl.DateTimeFormat("es-CL", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso));
}

type StockMovementsPanelProps = {
  movements: StockMovement[];
  loading: boolean;
  error: string | null;
};

export function StockMovementsPanel({
  movements,
  loading,
  error,
}: StockMovementsPanelProps) {

  return (
    <div className="rounded-xl border bg-card">
      <div className="border-b px-4 py-3">
        <h2 className="font-semibold">Registro de ajustes</h2>
        <p className="text-sm text-muted-foreground">
          Entradas y salidas que no pasaron por la caja
        </p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Fecha</TableHead>
            <TableHead>Producto</TableHead>
            <TableHead>Motivo</TableHead>
            <TableHead className="text-right">Cambio</TableHead>
            <TableHead className="text-right">Stock final</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={5} className="py-8 text-center text-sm">
                Cargando movimientos…
              </TableCell>
            </TableRow>
          ) : error ? (
            <TableRow>
              <TableCell colSpan={5} className="py-8 text-center text-sm text-destructive">
                No se pudieron cargar los movimientos
              </TableCell>
            </TableRow>
          ) : movements.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                Aún no hay ajustes registrados
              </TableCell>
            </TableRow>
          ) : (
            movements.map((m) => {
              const isWeight = m.products?.is_weight_based ?? false;
              const change = Number(m.quantity_change);
              const after = Number(m.stock_after);

              return (
                <TableRow key={m.id}>
                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                    {formatMovementDate(m.created_at)}
                  </TableCell>
                  <TableCell className="font-medium">
                    {m.products?.name ?? "—"}
                  </TableCell>
                  <TableCell className="max-w-[200px] text-sm">
                    <span>{m.reason}</span>
                    {m.note ? (
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {m.note}
                      </span>
                    ) : null}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "text-right font-semibold tabular-nums",
                      change > 0 ? "text-primary" : "text-destructive",
                    )}
                  >
                    {change > 0 ? "+" : ""}
                    {isWeight ? `${formatWeightKg(Math.abs(change))} kg` : change}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {isWeight ? `${formatWeightKg(after)} kg` : after}
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatWeightKg } from "@/lib/format";
import { notify } from "@/lib/notify";
import { STOCK_ADJUSTMENT_REASONS } from "@/lib/stock/constants";
import type { DbProduct } from "@/lib/products/types";
import { roundWeightKg } from "@/lib/products/weight";
import { supabase } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type StockAdjustDialogProps = {
  product: DbProduct | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdjusted: () => void;
};

type Direction = "add" | "remove";

export function StockAdjustDialog({
  product,
  open,
  onOpenChange,
  onAdjusted,
}: StockAdjustDialogProps) {
  const [direction, setDirection] = useState<Direction>("remove");
  const [quantity, setQuantity] = useState("1");
  const [reason, setReason] = useState<string>(STOCK_ADJUSTMENT_REASONS[0].label);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !product) return;
    setDirection("remove");
    setQuantity(product.is_weight_based ? "1.000" : "1");
    setReason(STOCK_ADJUSTMENT_REASONS[0].label);
    setNote("");
  }, [open, product]);

  if (!product) return null;

  const unitLabel = product.is_weight_based ? "kg" : "unidades";
  const parsedQty = product.is_weight_based
    ? roundWeightKg(Number(quantity.replace(",", ".")))
    : Number(quantity.replace(",", "."));

  const signedChange =
    direction === "add"
      ? parsedQty
      : product.is_weight_based
        ? -roundWeightKg(parsedQty)
        : -parsedQty;

  const previewStock = Number(product.stock) + (Number.isFinite(signedChange) ? signedChange : 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
    if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
      notify.warning("Cantidad inválida", "Ingresa un número mayor a cero.");
      return;
    }
    if (previewStock < 0) {
      notify.noStock();
      return;
    }

    setSaving(true);
    const { error } = await supabase.rpc("adjust_stock", {
      p_product_id: product.id,
      p_quantity_change: signedChange,
      p_reason: reason,
      p_note: note.trim() || null,
    });

    setSaving(false);

    if (error) {
      notify.actionFailed(error.message);
      return;
    }

    const qtyLabel = product.is_weight_based
      ? `${formatWeightKg(parsedQty)} kg`
      : String(parsedQty);

    notify.stockAdjusted(product.name, direction === "add" ? `+${qtyLabel}` : `-${qtyLabel}`);
    onAdjusted();
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ajustar stock</DialogTitle>
          <DialogDescription>
            {product.name} — stock actual:{" "}
            {product.is_weight_based
              ? `${formatWeightKg(product.stock)} kg`
              : product.stock}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant={direction === "remove" ? "default" : "outline"}
              onClick={() => setDirection("remove")}
            >
              Quitar
            </Button>
            <Button
              type="button"
              variant={direction === "add" ? "default" : "outline"}
              onClick={() => setDirection("add")}
            >
              Agregar
            </Button>
          </div>

          <div className="space-y-2">
            <label htmlFor="adjust-qty" className="text-sm font-medium">
              Cantidad ({unitLabel})
            </label>
            <Input
              id="adjust-qty"
              inputMode="decimal"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
            <p className="text-sm text-muted-foreground">
              Quedará en:{" "}
              <span className="font-medium text-foreground">
                {Number.isFinite(previewStock)
                  ? product.is_weight_based
                    ? `${formatWeightKg(Math.max(0, previewStock))} kg`
                    : Math.max(0, previewStock)
                  : "—"}
              </span>
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="adjust-reason" className="text-sm font-medium">
              Motivo
            </label>
            <select
              id="adjust-reason"
              className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            >
              {STOCK_ADJUSTMENT_REASONS.map((r) => (
                <option key={r.id} value={r.label}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="adjust-note" className="text-sm font-medium">
              Nota (opcional)
            </label>
            <Input
              id="adjust-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ej. conteo de fin de turno"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando…" : "Confirmar ajuste"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

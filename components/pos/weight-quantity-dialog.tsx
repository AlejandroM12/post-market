"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { WeightBadge } from "@/components/product/category-visual";
import { formatCurrency } from "@/lib/format";
import type { DbProduct } from "@/lib/products/types";
import { isValidWeightKg, roundWeightKg } from "@/lib/products/weight";

type WeightQuantityDialogProps = {
  product: DbProduct | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (product: DbProduct, weightKg: number) => void;
};

export function WeightQuantityDialog({
  product,
  open,
  onOpenChange,
  onConfirm,
}: WeightQuantityDialogProps) {
  const [value, setValue] = useState("1.000");

  useEffect(() => {
    if (open && product) setValue("1.000");
  }, [open, product]);

  if (!product) return null;

  const weightKg = roundWeightKg(Number(value.replace(",", ".")));
  const preview =
    isValidWeightKg(weightKg) && product
      ? formatCurrency(product.price * weightKg)
      : "—";

  function handleConfirm() {
    if (!product || !isValidWeightKg(weightKg)) return;
    if (weightKg > Number(product.stock)) return;
    onConfirm(product, weightKg);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-4 sm:max-w-sm">
        <DialogHeader>
          <div className="flex items-start gap-2">
            <DialogTitle className="flex-1 leading-snug">
              {product.name}
            </DialogTitle>
            <WeightBadge />
          </div>
        </DialogHeader>

        <div className="space-y-2">
          <label htmlFor="weight-kg" className="text-sm font-semibold">
            Ingresar peso (kg)
          </label>
          <Input
            id="weight-kg"
            type="text"
            inputMode="decimal"
            className="h-14 text-2xl font-bold tabular-nums"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleConfirm();
              }
            }}
            autoFocus
          />
          <p className="text-sm tabular-nums text-muted-foreground">
            {formatCurrency(product.price)}/kg · Total{" "}
            <span className="font-bold text-foreground">{preview}</span>
          </p>
        </div>

        <DialogFooter className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-11"
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            className="h-11 bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
            onClick={handleConfirm}
            disabled={
              !isValidWeightKg(weightKg) ||
              weightKg > Number(product.stock)
            }
          >
            Agregar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

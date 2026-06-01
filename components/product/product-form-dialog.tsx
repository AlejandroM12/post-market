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
import { getCurrentTenantId } from "@/lib/auth/tenant";
import {
  collectProductEditChanges,
  logProductEdit,
} from "@/lib/history/product-edit-log";
import { normalizeCategory, getFilterCategories, canonicalizeCategory } from "@/lib/products/categories";
import { ProductCategoryImage } from "@/components/product/product-category-image";
import type { DbProduct } from "@/lib/products/types";
import { notify } from "@/lib/notify";
import { supabase } from "@/lib/supabase/client";

type ProductFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
  product?: DbProduct | null;
  products?: DbProduct[];
};

export function ProductFormDialog({
  open,
  onOpenChange,
  onSaved,
  product,
  products = [],
}: ProductFormDialogProps) {
  const isEdit = Boolean(product);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [barcode, setBarcode] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [category, setCategory] = useState("");
  const [isWeightBased, setIsWeightBased] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (product) {
      setName(product.name);
      setBarcode(product.barcode ?? "");
      setPrice(String(product.price));
      setStock(String(product.stock));
      setCategory(canonicalizeCategory(product.category ?? "") ?? "");
      setIsWeightBased(product.is_weight_based);
    } else {
      setName("");
      setBarcode("");
      setPrice("");
      setStock("");
      setCategory("");
      setIsWeightBased(false);
    }
  }, [open, product]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const tenantId = await getCurrentTenantId();
    if (!tenantId) {
      notify.error("Sesión expirada", "Vuelve a iniciar sesión o configura tu perfil.");
      setSaving(false);
      return;
    }

    const parsedPrice = Number(price.replace(",", "."));

    if (isEdit && product) {
      const normalizedCategory = normalizeCategory(category);
      const changes = collectProductEditChanges(product, {
        name,
        barcode,
        price: parsedPrice,
        isWeightBased,
        category: normalizedCategory,
      });

      const { error } = await supabase
        .from("products")
        .update({
          name: name.trim(),
          barcode: barcode.trim() || null,
          price: parsedPrice,
          is_weight_based: isWeightBased,
          category: normalizedCategory,
        })
        .eq("id", product.id);

      if (error) {
        notify.actionFailed(error.message);
        setSaving(false);
        return;
      }

      await logProductEdit(product.id, name.trim(), changes);

      notify.success("Producto actualizado", name.trim());
    } else {
      const parsedStock = Number(stock.replace(",", "."));

      const { error } = await supabase.from("products").insert({
        tenant_id: tenantId,
        name: name.trim(),
        barcode: barcode.trim() || null,
        price: parsedPrice,
        stock: parsedStock,
        is_weight_based: isWeightBased,
        category: normalizeCategory(category),
      });

      if (error) {
        notify.actionFailed(error.message);
        setSaving(false);
        return;
      }

      notify.success("Producto creado", name.trim());
    }

    onSaved();
    onOpenChange(false);
    setSaving(false);
  }

  const categorySuggestions = getFilterCategories(products);
  const categoryListId = "product-category-suggestions";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar producto" : "Nuevo producto"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Para cambiar el stock usa Ajustar en la pantalla Stock."
              : "Para productos por peso, el precio es por kilogramo y el código suele ser el PLU de la balanza (5 dígitos)."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="product-name" className="text-sm font-medium">
              Nombre
            </label>
            <Input
              id="product-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="product-barcode" className="text-sm font-medium">
              Código / PLU
            </label>
            <Input
              id="product-barcode"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder={isWeightBased ? "Ej. 21001" : "Código de barras"}
            />
          </div>

          <div className={isEdit ? "space-y-2" : "grid gap-4 sm:grid-cols-2"}>
            <div className="space-y-2">
              <label htmlFor="product-price" className="text-sm font-medium">
                {isWeightBased ? "Precio por kg" : "Precio"}
              </label>
              <Input
                id="product-price"
                inputMode="decimal"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
            {!isEdit ? (
              <div className="space-y-2">
                <label htmlFor="product-stock" className="text-sm font-medium">
                  {isWeightBased ? "Stock (kg)" : "Stock"}
                </label>
                <Input
                  id="product-stock"
                  inputMode="decimal"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  required
                />
              </div>
            ) : null}
          </div>

          <div className="space-y-2">
            <label htmlFor="product-category" className="text-sm font-medium">
              Categoría
            </label>
            <div className="flex items-center gap-3">
              <ProductCategoryImage category={category || null} size="sm" />
              <Input
                id="product-category"
                list={categoryListId}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Ej. Bebidas, Mate, Golosinas…"
                className="flex-1"
              />
              <datalist id={categoryListId}>
                {categorySuggestions.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>
            <p className="text-xs text-muted-foreground">
              Elegí una sugerida o escribí la categoría de tu negocio. Se crea sola al guardar.
            </p>
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-lg border p-3">
            <input
              type="checkbox"
              className="size-4 rounded border-input"
              checked={isWeightBased}
              onChange={(e) => setIsWeightBased(e.target.checked)}
            />
            <span className="text-sm font-medium">Producto por peso</span>
          </label>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando…" : isEdit ? "Guardar cambios" : "Guardar producto"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import Link from "next/link";
import { ArrowDownUp, History } from "lucide-react";
import { useMemo, useState } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { CategoryFilter } from "@/components/product/category-filter";
import { StockAdjustDialog } from "@/components/stock/stock-adjust-dialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatWeightKg } from "@/lib/format";
import { useProducts } from "@/lib/hooks/use-products";
import {
  CRITICAL_STOCK_THRESHOLD,
  LOW_STOCK_THRESHOLD,
} from "@/lib/products/constants";
import {
  getProductCategoryLabel,
  productMatchesCategory,
} from "@/lib/products/categories";
import type { DbProduct } from "@/lib/products/types";
import { cn } from "@/lib/utils";

function stockStatus(stock: number) {
  if (stock <= CRITICAL_STOCK_THRESHOLD) {
    return { label: "Crítico", className: "text-destructive" };
  }
  if (stock <= LOW_STOCK_THRESHOLD) {
    return { label: "Bajo", className: "text-amber-600 dark:text-amber-400" };
  }
  return { label: "Normal", className: "text-primary" };
}

export function StockView() {
  const { products, loading, error, reload: reloadProducts } = useProducts();
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [adjustProduct, setAdjustProduct] = useState<DbProduct | null>(null);
  const [adjustOpen, setAdjustOpen] = useState(false);

  const sorted = useMemo(() => {
    return [...products]
      .filter((p) => productMatchesCategory(p, categoryFilter))
      .sort((a, b) => Number(a.stock) - Number(b.stock));
  }, [products, categoryFilter]);

  function openAdjust(product: DbProduct) {
    setAdjustProduct(product);
    setAdjustOpen(true);
  }

  function handleAdjusted() {
    void reloadProducts();
  }

  return (
    <>
      <AppHeader
        title="Stock"
        description="Inventario y ajustes manuales"
        actions={
          <Button variant="outline" nativeButton={false} render={<Link href="/historial" />}>
            <History className="size-4" />
            Ver historial
          </Button>
        }
      />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-6">
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-primary" />
            Normal — más de {LOW_STOCK_THRESHOLD} u.
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-amber-500" />
            Bajo — {CRITICAL_STOCK_THRESHOLD + 1} a {LOW_STOCK_THRESHOLD} u.
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-destructive" />
            Crítico — {CRITICAL_STOCK_THRESHOLD} u. o menos
          </div>
        </div>

        {!loading && !error ? (
          <CategoryFilter
            products={products}
            value={categoryFilter}
            onChange={setCategoryFilter}
          />
        ) : null}

        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cód. barras</TableHead>
                <TableHead>Producto</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead className="text-right">Cantidad</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center">
                    Cargando inventario…
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center">
                    <p className="font-medium text-destructive">
                      No se pudo cargar el inventario
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {error}
                    </p>
                  </TableCell>
                </TableRow>
              ) : sorted.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center">
                    <p className="text-sm text-muted-foreground">
                      No hay productos en el catálogo
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                sorted.map((product) => {
                  const status = stockStatus(Number(product.stock));
                  return (
                    <TableRow key={product.id}>
                      <TableCell className="font-mono text-xs">
                        {product.barcode ?? "—"}
                      </TableCell>
                      <TableCell className="font-medium">
                        {product.name}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {getProductCategoryLabel(product)}
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {product.is_weight_based
                          ? `${formatWeightKg(product.stock)} kg`
                          : product.stock}
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "text-sm font-medium",
                            status.className,
                          )}
                        >
                          {status.label}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openAdjust(product)}
                        >
                          <ArrowDownUp className="size-3.5" />
                          Ajustar
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
        </div>
      </div>

      <StockAdjustDialog
        product={adjustProduct}
        open={adjustOpen}
        onOpenChange={setAdjustOpen}
        onAdjusted={handleAdjusted}
      />
    </>
  );
}

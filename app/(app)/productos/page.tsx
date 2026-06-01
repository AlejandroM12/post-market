"use client";

import { FileUp, Pencil, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { ProductCategoryImage } from "@/components/product/product-category-image";
import { CategoryFilter } from "@/components/product/category-filter";
import { ProductFormDialog } from "@/components/product/product-form-dialog";
import { ProductImportDialog } from "@/components/product/product-import-dialog";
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
import { formatUnitPrice, formatWeightKg } from "@/lib/format";
import { useProducts } from "@/lib/hooks/use-products";
import {
  getProductCategoryLabel,
  productMatchesCategory,
} from "@/lib/products/categories";
import type { DbProduct } from "@/lib/products/types";

export default function ProductosPage() {
  const { products, loading, error, reload } = useProducts();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<DbProduct | null>(null);

  function openCreate() {
    setEditProduct(null);
    setFormOpen(true);
  }

  function openEdit(product: DbProduct) {
    setEditProduct(product);
    setFormOpen(true);
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (!productMatchesCategory(p, categoryFilter)) return false;
      if (!q) return true;
      const barcode = (p.barcode ?? "").toLowerCase();
      const cat = (p.category ?? "").toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        barcode.includes(q) ||
        cat.includes(q)
      );
    });
  }, [products, query, categoryFilter]);

  return (
    <>
      <AppHeader
        title="Productos"
        description="Catálogo de productos"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setImportOpen(true)}>
              <FileUp className="size-4" />
              Cargar lista
            </Button>
            <Button onClick={openCreate}>
              <Plus className="size-4" />
              Nuevo producto
            </Button>
          </div>
        }
      />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mb-4 space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Buscar por nombre, código o categoría…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          {!loading && !error ? (
            <CategoryFilter
              products={products}
              value={categoryFilter}
              onChange={setCategoryFilter}
            />
          ) : null}
        </div>

        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14" />
                <TableHead>Cód. barras / PLU</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="text-right">Precio</TableHead>
                <TableHead className="text-right">Stock</TableHead>
                <TableHead className="text-right w-[100px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-10 text-center">
                    Cargando productos…
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-10 text-center">
                    <p className="font-medium text-destructive">
                      No se pudieron cargar los productos
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {error}
                    </p>
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-10 text-center">
                    <p className="text-sm text-muted-foreground">
                      No hay productos para mostrar
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <ProductCategoryImage
                        category={product.category}
                        size="sm"
                      />
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {product.barcode ?? "—"}
                    </TableCell>
                    <TableCell className="text-base font-semibold">
                      {product.name}
                    </TableCell>
                    <TableCell className="text-base text-muted-foreground">
                      {getProductCategoryLabel(product)}
                    </TableCell>
                    <TableCell className="text-base text-muted-foreground">
                      {product.is_weight_based ? "Por peso" : "Unidad"}
                    </TableCell>
                    <TableCell className="text-right text-base font-semibold tabular-nums">
                      {formatUnitPrice(product)}
                    </TableCell>
                    <TableCell className="text-right text-base tabular-nums">
                      {product.is_weight_based
                        ? `${formatWeightKg(product.stock)} kg`
                        : product.stock}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(product)}
                      >
                        <Pencil className="size-3.5" />
                        Editar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <ProductFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        onSaved={() => void reload()}
        product={editProduct}
        products={products}
      />

      <ProductImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onImported={() => void reload()}
      />
    </>
  );
}

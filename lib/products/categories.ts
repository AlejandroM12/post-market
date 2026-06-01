import type { DbProduct } from "./types";
import { normalizeCategoryKey } from "./category-images";

export const UNCATEGORIZED_LABEL = "Sin categoría";

/** Categorías sugeridas al cargar productos (el negocio puede agregar las suyas). */
export const PRODUCT_CATEGORIES = [
  "Almacén",
  "Bebidas",
  "Snacks",
  "Golosinas",
  "Lácteos",
  "Limpieza",
  "Verdulería",
  "Carnicería",
  "Panadería",
  "Otros",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

const LEGACY_CATEGORY_ALIASES: Record<string, ProductCategory> = {
  Abarrotes: "Almacén",
  Fiambres: "Carnicería",
};

export function canonicalizeCategory(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  return LEGACY_CATEGORY_ALIASES[trimmed] ?? trimmed;
}

export function normalizeCategory(value: string): string | null {
  return canonicalizeCategory(value);
}

export function getProductCategoryLabel(product: Pick<DbProduct, "category">) {
  return product.category?.trim() || UNCATEGORIZED_LABEL;
}

/** Categorías distintas en productos (sin incluir "Sin categoría"). */
export function getDistinctCategories(products: DbProduct[]): string[] {
  const byKey = new Map<string, string>();
  for (const product of products) {
    const cat = product.category?.trim();
    if (!cat) continue;
    const key = normalizeCategoryKey(cat);
    if (!byKey.has(key)) byKey.set(key, cat);
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b, "es"));
}

/** Sugeridas primero; luego categorías propias del negocio (ej. Mate). */
export function getFilterCategories(products: DbProduct[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const cat of PRODUCT_CATEGORIES) {
    seen.add(normalizeCategoryKey(cat));
    result.push(cat);
  }

  for (const cat of getDistinctCategories(products)) {
    const label = canonicalizeCategory(cat) ?? cat;
    const key = normalizeCategoryKey(label);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(label);
  }

  return result;
}

export function categoriesMatch(
  a: string | null | undefined,
  b: string | null | undefined,
) {
  if (!a?.trim() || !b?.trim()) return false;
  return normalizeCategoryKey(a) === normalizeCategoryKey(b);
}

export function productMatchesCategory(
  product: DbProduct,
  filter: string | null,
) {
  if (!filter || filter === "all") return true;
  if (filter === UNCATEGORIZED_LABEL) {
    return !product.category?.trim();
  }
  const productCategory = canonicalizeCategory(product.category ?? "");
  return categoriesMatch(productCategory, filter);
}

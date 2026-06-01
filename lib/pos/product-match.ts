import type { DbProduct } from "@/lib/products/types";
import { normalizePlu } from "@/lib/scale-barcode";

export function matchesPlu(product: DbProduct, plu: string) {
  if (!product.is_weight_based || !product.barcode) return false;
  return normalizePlu(product.barcode) === normalizePlu(plu);
}

export function findProductByPlu(products: DbProduct[], plu: string) {
  return products.find((p) => matchesPlu(p, plu));
}

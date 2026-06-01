import type { DbProduct } from "@/lib/products/types";

export type Product = DbProduct;

export type CartItem = {
  product: Product;
  quantity: number;
};

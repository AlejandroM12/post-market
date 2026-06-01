export type StockMovement = {
  id: string;
  tenant_id: string;
  product_id: string;
  quantity_change: number;
  reason: string;
  note: string | null;
  stock_before: number;
  stock_after: number;
  created_at: string;
  products: {
    name: string;
    is_weight_based: boolean;
  } | null;
};

export const STOCK_ADJUSTMENT_REASONS = [
  { id: "personal", label: "Consumo personal / dueño" },
  { id: "shrinkage", label: "Merma / vencido" },
  { id: "breakage", label: "Rotura / daño" },
  { id: "delivery", label: "Entrada de mercadería" },
  { id: "count", label: "Conteo físico" },
  { id: "other", label: "Otro" },
] as const;

export type StockAdjustmentReasonId =
  (typeof STOCK_ADJUSTMENT_REASONS)[number]["id"];

export const STOCK_MOVEMENT_COLUMNS =
  "id, tenant_id, product_id, quantity_change, reason, note, stock_before, stock_after, created_at, products(name, is_weight_based)" as const;

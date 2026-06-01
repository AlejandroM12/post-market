export const PRODUCT_COLUMNS =
  "id, tenant_id, name, barcode, price, stock, is_weight_based, category, created_at" as const;

export const LOW_STOCK_THRESHOLD = 10;
export const CRITICAL_STOCK_THRESHOLD = 5;

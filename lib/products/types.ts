export type DbProduct = {
  id: string;
  tenant_id: string;
  name: string;
  barcode: string | null;
  price: number;
  stock: number;
  is_weight_based: boolean;
  category: string | null;
  created_at: string;
};

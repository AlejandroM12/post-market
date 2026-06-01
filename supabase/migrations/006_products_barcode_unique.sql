-- PostgREST / Supabase upsert (ON CONFLICT) requiere UNIQUE CONSTRAINT,
-- no basta con un índice único parcial.

drop index if exists public.products_tenant_barcode_idx;

alter table public.products
  drop constraint if exists products_tenant_barcode_unique;

alter table public.products
  add constraint products_tenant_barcode_unique unique (tenant_id, barcode);

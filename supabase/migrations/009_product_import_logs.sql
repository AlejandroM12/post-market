-- Registro de cargas masivas (CSV)

create table if not exists public.product_import_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  products_count integer not null check (products_count > 0),
  import_mode text not null check (import_mode in ('insert', 'upsert')),
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create index if not exists product_import_logs_tenant_created_idx
  on public.product_import_logs (tenant_id, created_at desc);

alter table public.product_import_logs enable row level security;

drop policy if exists "product_import_logs_select_tenant" on public.product_import_logs;
create policy "product_import_logs_select_tenant"
  on public.product_import_logs
  for select
  to authenticated
  using (tenant_id = public.current_tenant_id());

drop policy if exists "product_import_logs_insert_tenant" on public.product_import_logs;
create policy "product_import_logs_insert_tenant"
  on public.product_import_logs
  for insert
  to authenticated
  with check (tenant_id = public.current_tenant_id());

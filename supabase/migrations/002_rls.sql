-- =============================================================================
-- POS Market — Row Level Security (multi-tenant por tenant_id)
-- Ejecutar en Supabase → SQL Editor (después de crear tablas y users_profiles)
-- =============================================================================

-- Función: tenant del usuario autenticado (bypass RLS con security definer)
create or replace function public.current_tenant_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select tenant_id
  from public.users_profiles
  where id = auth.uid();
$$;

revoke all on function public.current_tenant_id() from public;
grant execute on function public.current_tenant_id() to authenticated;

-- -----------------------------------------------------------------------------
-- users_profiles
-- -----------------------------------------------------------------------------
alter table public.users_profiles enable row level security;

drop policy if exists "profiles_select_tenant" on public.users_profiles;
create policy "profiles_select_tenant"
  on public.users_profiles
  for select
  to authenticated
  using (
    id = auth.uid()
    or tenant_id = public.current_tenant_id()
  );

drop policy if exists "profiles_update_own" on public.users_profiles;
create policy "profiles_update_own"
  on public.users_profiles
  for update
  to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and tenant_id = public.current_tenant_id()
  );

-- Sin INSERT/DELETE para authenticated: el perfil se crea manual o con trigger/service role

-- -----------------------------------------------------------------------------
-- products
-- -----------------------------------------------------------------------------
alter table public.products enable row level security;

drop policy if exists "products_select_tenant" on public.products;
create policy "products_select_tenant"
  on public.products
  for select
  to authenticated
  using (tenant_id = public.current_tenant_id());

drop policy if exists "products_insert_tenant" on public.products;
create policy "products_insert_tenant"
  on public.products
  for insert
  to authenticated
  with check (tenant_id = public.current_tenant_id());

drop policy if exists "products_update_tenant" on public.products;
create policy "products_update_tenant"
  on public.products
  for update
  to authenticated
  using (tenant_id = public.current_tenant_id())
  with check (tenant_id = public.current_tenant_id());

drop policy if exists "products_delete_tenant" on public.products;
create policy "products_delete_tenant"
  on public.products
  for delete
  to authenticated
  using (tenant_id = public.current_tenant_id());

-- -----------------------------------------------------------------------------
-- sales
-- -----------------------------------------------------------------------------
alter table public.sales enable row level security;

drop policy if exists "sales_select_tenant" on public.sales;
create policy "sales_select_tenant"
  on public.sales
  for select
  to authenticated
  using (tenant_id = public.current_tenant_id());

drop policy if exists "sales_insert_tenant" on public.sales;
create policy "sales_insert_tenant"
  on public.sales
  for insert
  to authenticated
  with check (tenant_id = public.current_tenant_id());

drop policy if exists "sales_update_tenant" on public.sales;
create policy "sales_update_tenant"
  on public.sales
  for update
  to authenticated
  using (tenant_id = public.current_tenant_id())
  with check (tenant_id = public.current_tenant_id());

drop policy if exists "sales_delete_tenant" on public.sales;
create policy "sales_delete_tenant"
  on public.sales
  for delete
  to authenticated
  using (tenant_id = public.current_tenant_id());

-- -----------------------------------------------------------------------------
-- sale_items (aislamiento vía sales + productos del mismo tenant)
-- -----------------------------------------------------------------------------
alter table public.sale_items enable row level security;

drop policy if exists "sale_items_select_tenant" on public.sale_items;
create policy "sale_items_select_tenant"
  on public.sale_items
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.sales s
      where s.id = sale_items.sale_id
        and s.tenant_id = public.current_tenant_id()
    )
  );

drop policy if exists "sale_items_insert_tenant" on public.sale_items;
create policy "sale_items_insert_tenant"
  on public.sale_items
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.sales s
      where s.id = sale_items.sale_id
        and s.tenant_id = public.current_tenant_id()
    )
    and exists (
      select 1
      from public.products p
      where p.id = sale_items.product_id
        and p.tenant_id = public.current_tenant_id()
    )
  );

drop policy if exists "sale_items_update_tenant" on public.sale_items;
create policy "sale_items_update_tenant"
  on public.sale_items
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.sales s
      where s.id = sale_items.sale_id
        and s.tenant_id = public.current_tenant_id()
    )
  )
  with check (
    exists (
      select 1
      from public.sales s
      where s.id = sale_items.sale_id
        and s.tenant_id = public.current_tenant_id()
    )
    and exists (
      select 1
      from public.products p
      where p.id = sale_items.product_id
        and p.tenant_id = public.current_tenant_id()
    )
  );

drop policy if exists "sale_items_delete_tenant" on public.sale_items;
create policy "sale_items_delete_tenant"
  on public.sale_items
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.sales s
      where s.id = sale_items.sale_id
        and s.tenant_id = public.current_tenant_id()
    )
  );

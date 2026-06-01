-- Roles de usuario: cajero y supervisor (mismo tenant_id / negocio)

alter table public.users_profiles
  add column if not exists role text default 'supervisor';

-- Filas previas pueden tener NULL, vacío u otro valor (p. ej. intento parcial de migración)
update public.users_profiles
set role = 'supervisor'
where role is null
   or trim(role) = ''
   or role not in ('cashier', 'supervisor');

alter table public.users_profiles
  alter column role set default 'supervisor';

alter table public.users_profiles
  alter column role set not null;

alter table public.users_profiles
  drop constraint if exists users_profiles_role_check;

alter table public.users_profiles
  add constraint users_profiles_role_check
  check (role in ('cashier', 'supervisor'));

comment on column public.users_profiles.role is
  'cashier = solo caja; supervisor = acceso completo al negocio';

-- Rol del usuario autenticado
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role from public.users_profiles where id = auth.uid()),
    'cashier'
  );
$$;

revoke all on function public.current_user_role() from public;
grant execute on function public.current_user_role() to authenticated;

create or replace function public.is_supervisor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_role() = 'supervisor';
$$;

revoke all on function public.is_supervisor() from public;
grant execute on function public.is_supervisor() to authenticated;

-- -----------------------------------------------------------------------------
-- RLS: operaciones sensibles solo supervisor
-- -----------------------------------------------------------------------------

-- Productos: cajero puede leer (caja), supervisor gestiona catálogo
drop policy if exists "products_insert_tenant" on public.products;
create policy "products_insert_tenant"
  on public.products
  for insert
  to authenticated
  with check (
    tenant_id = public.current_tenant_id()
    and public.is_supervisor()
  );

drop policy if exists "products_update_tenant" on public.products;
create policy "products_update_tenant"
  on public.products
  for update
  to authenticated
  using (
    tenant_id = public.current_tenant_id()
    and public.is_supervisor()
  )
  with check (
    tenant_id = public.current_tenant_id()
    and public.is_supervisor()
  );

drop policy if exists "products_delete_tenant" on public.products;
create policy "products_delete_tenant"
  on public.products
  for delete
  to authenticated
  using (
    tenant_id = public.current_tenant_id()
    and public.is_supervisor()
  );

-- Ventas: cajero registra vía RPC; lectura de ventas solo supervisor
drop policy if exists "sales_select_tenant" on public.sales;
create policy "sales_select_tenant"
  on public.sales
  for select
  to authenticated
  using (
    tenant_id = public.current_tenant_id()
    and public.is_supervisor()
  );

drop policy if exists "sales_update_tenant" on public.sales;
create policy "sales_update_tenant"
  on public.sales
  for update
  to authenticated
  using (
    tenant_id = public.current_tenant_id()
    and public.is_supervisor()
  )
  with check (
    tenant_id = public.current_tenant_id()
    and public.is_supervisor()
  );

drop policy if exists "sales_delete_tenant" on public.sales;
create policy "sales_delete_tenant"
  on public.sales
  for delete
  to authenticated
  using (
    tenant_id = public.current_tenant_id()
    and public.is_supervisor()
  );

-- Configuración del negocio: solo supervisor escribe
drop policy if exists "tenant_settings_insert_tenant" on public.tenant_settings;
create policy "tenant_settings_insert_tenant"
  on public.tenant_settings
  for insert
  to authenticated
  with check (
    tenant_id = public.current_tenant_id()
    and public.is_supervisor()
  );

drop policy if exists "tenant_settings_update_tenant" on public.tenant_settings;
create policy "tenant_settings_update_tenant"
  on public.tenant_settings
  for update
  to authenticated
  using (
    tenant_id = public.current_tenant_id()
    and public.is_supervisor()
  )
  with check (
    tenant_id = public.current_tenant_id()
    and public.is_supervisor()
  );

-- Movimientos / logs: lectura solo supervisor
drop policy if exists "stock_movements_select_tenant" on public.stock_movements;
create policy "stock_movements_select_tenant"
  on public.stock_movements
  for select
  to authenticated
  using (
    tenant_id = public.current_tenant_id()
    and public.is_supervisor()
  );

drop policy if exists "stock_movements_insert_tenant" on public.stock_movements;
create policy "stock_movements_insert_tenant"
  on public.stock_movements
  for insert
  to authenticated
  with check (
    tenant_id = public.current_tenant_id()
    and public.is_supervisor()
  );

drop policy if exists "product_import_logs_insert_tenant" on public.product_import_logs;
create policy "product_import_logs_insert_tenant"
  on public.product_import_logs
  for insert
  to authenticated
  with check (
    tenant_id = public.current_tenant_id()
    and public.is_supervisor()
  );

drop policy if exists "product_edit_logs_insert_tenant" on public.product_edit_logs;
create policy "product_edit_logs_insert_tenant"
  on public.product_edit_logs
  for insert
  to authenticated
  with check (
    tenant_id = public.current_tenant_id()
    and public.is_supervisor()
  );

-- Perfiles: supervisor puede ver compañeros del mismo negocio (ya existe select por tenant)

-- RPC adjust_stock: validar rol supervisor
create or replace function public.adjust_stock(
  p_product_id uuid,
  p_quantity_change numeric,
  p_reason text,
  p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tenant uuid;
  v_stock numeric(12, 3);
  v_new_stock numeric(12, 3);
  v_movement_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;

  if not public.is_supervisor() then
    raise exception 'forbidden_role';
  end if;

  v_tenant := public.current_tenant_id();
  if v_tenant is null then
    raise exception 'missing_tenant_profile';
  end if;

  if p_product_id is null then
    raise exception 'product_id_required';
  end if;

  if p_quantity_change is null or p_quantity_change = 0 then
    raise exception 'zero_change';
  end if;

  if p_reason is null or trim(p_reason) = '' then
    raise exception 'reason_required';
  end if;

  select p.stock
    into v_stock
  from public.products p
  where p.id = p_product_id
    and p.tenant_id = v_tenant
  for update;

  if not found then
    raise exception 'product_not_found_or_not_in_tenant';
  end if;

  v_new_stock := v_stock + p_quantity_change;

  if v_new_stock < 0 then
    raise exception 'insufficient_stock';
  end if;

  update public.products
    set stock = v_new_stock
  where id = p_product_id
    and tenant_id = v_tenant;

  insert into public.stock_movements (
    tenant_id,
    product_id,
    quantity_change,
    reason,
    note,
    stock_before,
    stock_after,
    created_by
  )
  values (
    v_tenant,
    p_product_id,
    p_quantity_change,
    trim(p_reason),
    nullif(trim(p_note), ''),
    v_stock,
    v_new_stock,
    auth.uid()
  )
  returning id into v_movement_id;

  return v_movement_id;
end;
$$;

revoke all on function public.adjust_stock(uuid, numeric, text, text) from public;
grant execute on function public.adjust_stock(uuid, numeric, text, text) to authenticated;

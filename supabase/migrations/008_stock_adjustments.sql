-- Movimientos de stock (ajustes sin venta) + RPC adjust_stock

create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  product_id uuid not null references public.products (id) on delete restrict,
  quantity_change numeric(12, 3) not null,
  reason text not null,
  note text,
  stock_before numeric(12, 3) not null,
  stock_after numeric(12, 3) not null,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create index if not exists stock_movements_tenant_created_idx
  on public.stock_movements (tenant_id, created_at desc);

create index if not exists stock_movements_product_idx
  on public.stock_movements (product_id, created_at desc);

alter table public.stock_movements enable row level security;

drop policy if exists "stock_movements_select_tenant" on public.stock_movements;
create policy "stock_movements_select_tenant"
  on public.stock_movements
  for select
  to authenticated
  using (tenant_id = public.current_tenant_id());

drop policy if exists "stock_movements_insert_tenant" on public.stock_movements;
create policy "stock_movements_insert_tenant"
  on public.stock_movements
  for insert
  to authenticated
  with check (tenant_id = public.current_tenant_id());

-- Ajuste transaccional: valida tenant, actualiza stock, registra movimiento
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

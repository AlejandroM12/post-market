-- =============================================================================
-- POS Market — RPC transaccional para registrar ventas y descontar stock
-- Ejecutar en Supabase → SQL Editor
-- =============================================================================

create extension if not exists "pgcrypto";

-- Un item de venta (para RPC)
do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'sale_item_input'
  ) then
    create type public.sale_item_input as (
      product_id uuid,
      quantity numeric
    );
  end if;
end $$;

-- Crea una venta:
-- - valida auth
-- - valida que productos pertenezcan al tenant
-- - valida stock disponible
-- - inserta sales + sale_items
-- - descuenta stock
create or replace function public.create_sale(
  payment_method text,
  items public.sale_item_input[]
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tenant uuid;
  v_sale_id uuid;
  v_total numeric(12,2) := 0;
  v_item public.sale_item_input;
  v_price numeric(12,2);
  v_stock numeric(12,3);
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;

  v_tenant := public.current_tenant_id();
  if v_tenant is null then
    raise exception 'missing_tenant_profile';
  end if;

  if items is null or array_length(items, 1) is null or array_length(items, 1) = 0 then
    raise exception 'empty_items';
  end if;

  -- Creamos la venta primero (total se actualiza al final)
  insert into public.sales (tenant_id, total, payment_method)
  values (v_tenant, 0, payment_method)
  returning id into v_sale_id;

  foreach v_item in array items loop
    if v_item.product_id is null then
      raise exception 'product_id_required';
    end if;
    if v_item.quantity is null or v_item.quantity <= 0 then
      raise exception 'invalid_quantity';
    end if;

    -- lock del producto para evitar ventas concurrentes dejando stock negativo
    select p.price, p.stock
      into v_price, v_stock
    from public.products p
    where p.id = v_item.product_id
      and p.tenant_id = v_tenant
    for update;

    if not found then
      raise exception 'product_not_found_or_not_in_tenant';
    end if;

    if v_stock < v_item.quantity then
      raise exception 'insufficient_stock';
    end if;

    insert into public.sale_items (sale_id, product_id, quantity, price, subtotal)
    values (
      v_sale_id,
      v_item.product_id,
      v_item.quantity,
      v_price,
      round(v_price * v_item.quantity, 2)
    );

    update public.products
      set stock = stock - v_item.quantity
    where id = v_item.product_id
      and tenant_id = v_tenant;

    v_total := v_total + round(v_price * v_item.quantity, 2);
  end loop;

  update public.sales
    set total = round(v_total, 2)
  where id = v_sale_id
    and tenant_id = v_tenant;

  return v_sale_id;
end;
$$;

revoke all on function public.create_sale(text, public.sale_item_input[]) from public;
grant execute on function public.create_sale(text, public.sale_item_input[]) to authenticated;


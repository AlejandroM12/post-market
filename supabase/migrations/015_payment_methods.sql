-- Métodos de pago: efectivo, tarjeta, QR y transferencia

alter table public.sales
  drop constraint if exists sales_payment_method_check;

update public.sales
set payment_method = 'cash'
where payment_method is null
   or payment_method not in ('cash', 'card', 'qr', 'transfer');

alter table public.sales
  add constraint sales_payment_method_check
  check (payment_method in ('cash', 'card', 'qr', 'transfer'));

comment on column public.sales.payment_method is
  'cash | card | qr | transfer';

-- Etiqueta legible para historial y reportes
create or replace function public.payment_method_label(p_method text)
returns text
language sql
immutable
as $$
  select case p_method
    when 'card' then 'Tarjeta'
    when 'qr' then 'QR'
    when 'transfer' then 'Transferencia'
    else 'Efectivo'
  end;
$$;

-- Validación en create_sale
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

  if payment_method not in ('cash', 'card', 'qr', 'transfer') then
    raise exception 'invalid_payment_method';
  end if;

  if items is null or array_length(items, 1) is null or array_length(items, 1) = 0 then
    raise exception 'empty_items';
  end if;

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

-- Feed historial: etiquetas de pago + filtro opcional por método
drop function if exists public.get_history_feed(text, timestamptz, timestamptz, int, int);

create or replace function public.get_history_feed(
  p_kind text default 'all',
  p_from timestamptz default null,
  p_to timestamptz default null,
  p_limit int default 50,
  p_offset int default 0,
  p_payment_method text default null
)
returns table (
  entry_key text,
  kind text,
  occurred_at timestamptz,
  title text,
  detail text,
  amount numeric,
  quantity_change numeric,
  reference_id uuid,
  is_weight_based boolean,
  total_count bigint
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tenant uuid;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;

  v_tenant := public.current_tenant_id();
  if v_tenant is null then
    raise exception 'missing_tenant_profile';
  end if;

  if p_limit < 1 or p_limit > 200 then
    raise exception 'invalid_limit';
  end if;

  if p_offset < 0 then
    raise exception 'invalid_offset';
  end if;

  if p_payment_method is not null
     and p_payment_method not in ('cash', 'card', 'qr', 'transfer') then
    raise exception 'invalid_payment_method';
  end if;

  return query
  with combined as (
    select
      ('sale-' || s.id::text) as entry_key,
      'sale'::text as kind,
      s.created_at as occurred_at,
      ('Venta #' || upper(left(replace(s.id::text, '-', ''), 8))) as title,
      public.payment_method_label(s.payment_method) as detail,
      s.total as amount,
      null::numeric as quantity_change,
      s.id as reference_id,
      false as is_weight_based,
      s.payment_method as payment_method
    from public.sales s
    where s.tenant_id = v_tenant
      and (p_from is null or s.created_at >= p_from)
      and (p_to is null or s.created_at <= p_to)

    union all

    select
      ('movement-' || m.id::text),
      'movement',
      m.created_at,
      p.name,
      case
        when m.note is not null and btrim(m.note) <> '' then m.reason || ' — ' || m.note
        else m.reason
      end,
      null::numeric,
      m.quantity_change,
      m.id,
      coalesce(p.is_weight_based, false),
      null::text
    from public.stock_movements m
    join public.products p on p.id = m.product_id
    where m.tenant_id = v_tenant
      and (p_from is null or m.created_at >= p_from)
      and (p_to is null or m.created_at <= p_to)

    union all

    select
      ('import-' || l.id::text),
      'import',
      l.created_at,
      'Carga de lista',
      l.products_count::text || ' producto' ||
        case when l.products_count = 1 then '' else 's' end ||
        ' — ' ||
        case
          when l.import_mode = 'upsert' then 'actualizar existentes'
          else 'solo productos nuevos'
        end,
      null::numeric,
      null::numeric,
      l.id,
      false,
      null::text
    from public.product_import_logs l
    where l.tenant_id = v_tenant
      and (p_from is null or l.created_at >= p_from)
      and (p_to is null or l.created_at <= p_to)

    union all

    select
      ('edit-' || e.id::text),
      'edit',
      e.created_at,
      e.product_name,
      e.summary,
      null::numeric,
      null::numeric,
      e.id,
      false,
      null::text
    from public.product_edit_logs e
    where e.tenant_id = v_tenant
      and (p_from is null or e.created_at >= p_from)
      and (p_to is null or e.created_at <= p_to)
  ),
  filtered as (
    select *
    from combined c
    where (p_kind = 'all' or c.kind = p_kind)
      and (
        p_payment_method is null
        or (c.kind = 'sale' and c.payment_method = p_payment_method)
      )
  )
  select
    f.entry_key,
    f.kind,
    f.occurred_at,
    f.title,
    f.detail,
    f.amount,
    f.quantity_change,
    f.reference_id,
    f.is_weight_based,
    count(*) over () as total_count
  from filtered f
  order by f.occurred_at desc
  limit p_limit
  offset p_offset;
end;
$$;

revoke all on function public.get_history_feed(text, timestamptz, timestamptz, int, int, text) from public;
grant execute on function public.get_history_feed(text, timestamptz, timestamptz, int, int, text) to authenticated;

-- Resumen por método de pago (transferencias, QR, etc.) en un rango de fechas
create or replace function public.get_payment_method_summary(
  p_from timestamptz,
  p_to timestamptz
)
returns table (
  payment_method text,
  label text,
  sale_count bigint,
  total_amount numeric
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tenant uuid;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;

  v_tenant := public.current_tenant_id();
  if v_tenant is null then
    raise exception 'missing_tenant_profile';
  end if;

  return query
  with methods as (
    select unnest(array['cash', 'card', 'qr', 'transfer']::text[]) as payment_method
  ),
  agg as (
    select
      s.payment_method,
      count(*)::bigint as sale_count,
      coalesce(sum(s.total), 0) as total_amount
    from public.sales s
    where s.tenant_id = v_tenant
      and (p_from is null or s.created_at >= p_from)
      and (p_to is null or s.created_at <= p_to)
    group by s.payment_method
  )
  select
    m.payment_method,
    public.payment_method_label(m.payment_method) as label,
    coalesce(a.sale_count, 0) as sale_count,
    coalesce(a.total_amount, 0) as total_amount
  from methods m
  left join agg a on a.payment_method = m.payment_method
  order by coalesce(a.total_amount, 0) desc, m.payment_method;
end;
$$;

revoke all on function public.get_payment_method_summary(timestamptz, timestamptz) from public;
grant execute on function public.get_payment_method_summary(timestamptz, timestamptz) to authenticated;

-- Resumen humano de ítems por venta (historial + dashboard)

create or replace function public.sale_items_display(p_sale_id uuid, p_tenant uuid)
returns table (
  summary text,
  item_count bigint,
  top_product_name text,
  second_product_name text
)
language sql
stable
security definer
set search_path = public
as $$
  with ranked as (
    select
      p.name,
      row_number() over (order by si.subtotal desc, p.name) as rn
    from public.sale_items si
    join public.products p on p.id = si.product_id
    where si.sale_id = p_sale_id
      and p.tenant_id = p_tenant
  ),
  agg as (
    select
      count(*)::bigint as item_count,
      max(name) filter (where rn = 1) as top_name,
      max(name) filter (where rn = 2) as second_name
    from ranked
  )
  select
    case
      when agg.item_count = 0 then 'Venta registrada'
      when agg.item_count = 1 then agg.top_name
      when agg.item_count = 2 then agg.top_name || ', ' || agg.second_name
      else agg.top_name || ' + ' || (agg.item_count - 1)::text || ' más'
    end,
    agg.item_count,
    agg.top_name,
    agg.second_name
  from agg;
$$;

revoke all on function public.sale_items_display(uuid, uuid) from public;
grant execute on function public.sale_items_display(uuid, uuid) to authenticated;

-- Historial: ventas con productos en título y pago + ticket en detalle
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
      coalesce(disp.summary, 'Venta registrada') as title,
      public.payment_method_label(s.payment_method)
        || case
          when coalesce(disp.item_count, 0) > 0 then
            ' · ' || disp.item_count::text || ' producto'
              || case when disp.item_count = 1 then '' else 's' end
          else ''
        end
        || ' · #'
        || upper(left(replace(s.id::text, '-', ''), 8)) as detail,
      s.total as amount,
      null::numeric as quantity_change,
      s.id as reference_id,
      false as is_weight_based,
      s.payment_method as payment_method
    from public.sales s
    left join lateral public.sale_items_display(s.id, v_tenant) disp on true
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

-- Dashboard: reutilizar sale_items_display
drop function if exists public.get_recent_sales(int);

create or replace function public.get_recent_sales(p_limit int default 5)
returns table (
  id uuid,
  total numeric,
  payment_method text,
  created_at timestamptz,
  item_count bigint,
  top_product_name text,
  second_product_name text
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

  if p_limit < 1 or p_limit > 10 then
    raise exception 'invalid_limit';
  end if;

  return query
  select
    s.id,
    s.total,
    s.payment_method,
    s.created_at,
    coalesce(disp.item_count, 0)::bigint,
    disp.top_product_name,
    disp.second_product_name
  from public.sales s
  left join lateral public.sale_items_display(s.id, v_tenant) disp on true
  where s.tenant_id = v_tenant
  order by s.created_at desc
  limit p_limit;
end;
$$;

revoke all on function public.get_history_feed(text, timestamptz, timestamptz, int, int, text) from public;
grant execute on function public.get_history_feed(text, timestamptz, timestamptz, int, int, text) to authenticated;

revoke all on function public.get_recent_sales(int) from public;
grant execute on function public.get_recent_sales(int) to authenticated;

-- Historial: ediciones de productos + consultas paginadas y estadísticas

create table if not exists public.product_edit_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  summary text not null,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create index if not exists product_edit_logs_tenant_created_idx
  on public.product_edit_logs (tenant_id, created_at desc);

alter table public.product_edit_logs enable row level security;

drop policy if exists "product_edit_logs_select_tenant" on public.product_edit_logs;
create policy "product_edit_logs_select_tenant"
  on public.product_edit_logs
  for select
  to authenticated
  using (tenant_id = public.current_tenant_id());

drop policy if exists "product_edit_logs_insert_tenant" on public.product_edit_logs;
create policy "product_edit_logs_insert_tenant"
  on public.product_edit_logs
  for insert
  to authenticated
  with check (tenant_id = public.current_tenant_id());

-- Feed unificado con filtros en servidor y paginación
create or replace function public.get_history_feed(
  p_kind text default 'all',
  p_from timestamptz default null,
  p_to timestamptz default null,
  p_limit int default 50,
  p_offset int default 0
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

  return query
  with combined as (
    select
      ('sale-' || s.id::text) as entry_key,
      'sale'::text as kind,
      s.created_at as occurred_at,
      ('Venta #' || upper(left(replace(s.id::text, '-', ''), 8))) as title,
      case
        when s.payment_method = 'card' then 'Tarjeta'
        else 'Efectivo'
      end as detail,
      s.total as amount,
      null::numeric as quantity_change,
      s.id as reference_id,
      false as is_weight_based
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
      coalesce(p.is_weight_based, false)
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
      false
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
      false
    from public.product_edit_logs e
    where e.tenant_id = v_tenant
      and (p_from is null or e.created_at >= p_from)
      and (p_to is null or e.created_at <= p_to)
  ),
  filtered as (
    select *
    from combined c
    where p_kind = 'all' or c.kind = p_kind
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

revoke all on function public.get_history_feed(text, timestamptz, timestamptz, int, int) from public;
grant execute on function public.get_history_feed(text, timestamptz, timestamptz, int, int) to authenticated;

-- Estadísticas diarias para gráficos del historial
create or replace function public.get_history_daily_stats(
  p_from timestamptz,
  p_to timestamptz
)
returns table (
  day date,
  sales_count bigint,
  sales_total numeric,
  movements_count bigint,
  imports_count bigint,
  edits_count bigint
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
  with days as (
    select generate_series(
      date_trunc('day', p_from)::date,
      date_trunc('day', p_to)::date,
      interval '1 day'
    )::date as day
  ),
  sales_agg as (
    select
      date_trunc('day', s.created_at)::date as day,
      count(*)::bigint as sales_count,
      coalesce(sum(s.total), 0) as sales_total
    from public.sales s
    where s.tenant_id = v_tenant
      and s.created_at >= p_from
      and s.created_at <= p_to
    group by 1
  ),
  movements_agg as (
    select
      date_trunc('day', m.created_at)::date as day,
      count(*)::bigint as movements_count
    from public.stock_movements m
    where m.tenant_id = v_tenant
      and m.created_at >= p_from
      and m.created_at <= p_to
    group by 1
  ),
  imports_agg as (
    select
      date_trunc('day', l.created_at)::date as day,
      count(*)::bigint as imports_count
    from public.product_import_logs l
    where l.tenant_id = v_tenant
      and l.created_at >= p_from
      and l.created_at <= p_to
    group by 1
  ),
  edits_agg as (
    select
      date_trunc('day', e.created_at)::date as day,
      count(*)::bigint as edits_count
    from public.product_edit_logs e
    where e.tenant_id = v_tenant
      and e.created_at >= p_from
      and e.created_at <= p_to
    group by 1
  )
  select
    d.day,
    coalesce(sa.sales_count, 0),
    coalesce(sa.sales_total, 0),
    coalesce(ma.movements_count, 0),
    coalesce(ia.imports_count, 0),
    coalesce(ea.edits_count, 0)
  from days d
  left join sales_agg sa on sa.day = d.day
  left join movements_agg ma on ma.day = d.day
  left join imports_agg ia on ia.day = d.day
  left join edits_agg ea on ea.day = d.day
  order by d.day;
end;
$$;

revoke all on function public.get_history_daily_stats(timestamptz, timestamptz) from public;
grant execute on function public.get_history_daily_stats(timestamptz, timestamptz) to authenticated;

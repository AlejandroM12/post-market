-- Ventas recientes enriquecidas para dashboard (productos + resumen humano)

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
    coalesce(agg.item_count, 0)::bigint,
    agg.top_product_name,
    agg.second_product_name
  from public.sales s
  left join lateral (
    with ranked as (
      select
        si.sale_id,
        p.name,
        row_number() over (
          partition by si.sale_id
          order by si.subtotal desc, p.name
        ) as rn
      from public.sale_items si
      join public.products p on p.id = si.product_id
      where si.sale_id = s.id
        and p.tenant_id = v_tenant
    )
    select
      count(*)::bigint as item_count,
      max(r.name) filter (where r.rn = 1) as top_product_name,
      max(r.name) filter (where r.rn = 2) as second_product_name
    from ranked r
  ) agg on true
  where s.tenant_id = v_tenant
  order by s.created_at desc
  limit p_limit;
end;
$$;

revoke all on function public.get_recent_sales(int) from public;
grant execute on function public.get_recent_sales(int) to authenticated;

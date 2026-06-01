-- Consultas para dashboard (categorías top + ventas recientes)

create or replace function public.get_top_categories(
  p_from timestamptz,
  p_to timestamptz,
  p_limit int default 5
)
returns table (
  category text,
  total_revenue numeric,
  total_quantity numeric,
  sale_count bigint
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

  if p_limit < 1 or p_limit > 20 then
    raise exception 'invalid_limit';
  end if;

  return query
  select
    coalesce(nullif(btrim(p.category), ''), 'Sin categoría') as category,
    coalesce(sum(si.subtotal), 0) as total_revenue,
    coalesce(sum(si.quantity), 0) as total_quantity,
    count(distinct s.id)::bigint as sale_count
  from public.sale_items si
  join public.sales s on s.id = si.sale_id
  join public.products p on p.id = si.product_id
  where s.tenant_id = v_tenant
    and p.tenant_id = v_tenant
    and s.created_at >= p_from
    and s.created_at <= p_to
  group by 1
  order by sum(si.subtotal) desc nulls last
  limit p_limit;
end;
$$;

create or replace function public.get_recent_sales(p_limit int default 8)
returns table (
  id uuid,
  total numeric,
  payment_method text,
  created_at timestamptz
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

  if p_limit < 1 or p_limit > 30 then
    raise exception 'invalid_limit';
  end if;

  return query
  select
    s.id,
    s.total,
    s.payment_method,
    s.created_at
  from public.sales s
  where s.tenant_id = v_tenant
  order by s.created_at desc
  limit p_limit;
end;
$$;

revoke all on function public.get_top_categories(timestamptz, timestamptz, int) from public;
grant execute on function public.get_top_categories(timestamptz, timestamptz, int) to authenticated;

revoke all on function public.get_recent_sales(int) from public;
grant execute on function public.get_recent_sales(int) to authenticated;

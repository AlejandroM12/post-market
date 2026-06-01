-- Ranking de productos más vendidos por período

create or replace function public.get_top_selling_products(
  p_from timestamptz,
  p_to timestamptz,
  p_limit int default 10
)
returns table (
  product_id uuid,
  product_name text,
  is_weight_based boolean,
  total_quantity numeric,
  total_revenue numeric,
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

  if p_limit < 1 or p_limit > 50 then
    raise exception 'invalid_limit';
  end if;

  return query
  select
    p.id,
    p.name,
    coalesce(p.is_weight_based, false),
    coalesce(sum(si.quantity), 0),
    coalesce(sum(si.subtotal), 0),
    count(distinct si.sale_id)::bigint
  from public.sale_items si
  join public.sales s on s.id = si.sale_id
  join public.products p on p.id = si.product_id
  where s.tenant_id = v_tenant
    and p.tenant_id = v_tenant
    and s.created_at >= p_from
    and s.created_at <= p_to
  group by p.id, p.name, p.is_weight_based
  order by sum(si.quantity) desc, sum(si.subtotal) desc
  limit p_limit;
end;
$$;

revoke all on function public.get_top_selling_products(timestamptz, timestamptz, int) from public;
grant execute on function public.get_top_selling_products(timestamptz, timestamptz, int) to authenticated;

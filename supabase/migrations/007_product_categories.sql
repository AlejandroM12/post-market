-- Categorías de producto (texto libre por negocio; filtrable en caja y catálogo)

alter table public.products
  add column if not exists category text;

create index if not exists products_tenant_category_idx
  on public.products (tenant_id, category)
  where category is not null;

comment on column public.products.category is
  'Categoría del producto (ej. Bebidas, Lácteos). Nullable = sin categoría.';

-- Asigna categorías al catálogo seed existente (por nombre).
-- Orden: categorías específicas primero; Bebidas al final (evita falsos positivos).

update public.products set category = 'Lácteos'
where category is null and (
  name ilike '%leche%' or name ilike '%yogurt%' or name ilike '%yoghurt%'
  or name ilike '%queso%' or name ilike '%mantequilla%'
);

update public.products set category = 'Snacks'
where category is null and (
  name ilike '%papas%' or name ilike '%snack%' or name ilike '%galleta%'
  or name ilike '%chocolate%' or name ilike '%cereal%' or name ilike '%maní%'
  or name ilike '%mani%' or name ilike '%ramen%'
);

update public.products set category = 'Panadería'
where category is null and (
  name ilike '%pan %' or name ilike '%marraqueta%' or name ilike '%hallulla%'
  or name ilike '%empanada%' or name ilike '%completo%'
);

update public.products set category = 'Verdulería'
where category is null and (
  name ilike '%tomate%' or name ilike '%palta%' or name ilike '%papa %'
  or name ilike '%zanahoria%' or name ilike '%manzana%'
);

update public.products set category = 'Carnicería'
where category is null and (
  name ilike '%pollo%' or name ilike '%carne%' or name ilike '%chuleta%'
);

update public.products set category = 'Limpieza'
where category is null and (
  name ilike '%detergente%' or name ilike '%lavavajilla%' or name ilike '%cloro%'
  or name ilike '%papel hig%' or name ilike '%servilleta%'
  or name ilike '%desodorante%' or name ilike '%shampoo%'
  or name ilike '%jabón%' or name ilike '%jabon%' or name ilike '%pasta dental%'
);

update public.products set category = 'Abarrotes'
where category is null and (
  name ilike '%arroz%' or name ilike '%fideo%' or name ilike '%aceite%'
  or name ilike '%azúcar%' or name ilike '%azucar%' or name ilike '%sal %'
  or name ilike '%atún%' or name ilike '%atun%'
);

update public.products set category = 'Bebidas'
where category is null and (
  name ilike '%coca%' or name ilike '%sprite%' or name ilike '%fanta%'
  or name ilike '%agua%' or name ilike '%jugo%' or name ilike '%bebida%'
  or name ilike '%té %' or name ilike '% té %' or name ilike 'té %'
  or name ilike '% te %' or name ilike 'te %'
  or name ilike '%energética%' or name ilike '%isotónica%'
);

update public.products set category = 'Otros'
where category is null;

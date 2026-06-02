-- Fix false "Bebidas" from migration 007 pattern '%te %' matching words like
-- tomate, aceite, chocolate, detergente, desodorante, etc.

-- Reset anything labeled Bebidas that is not actually a beverage
update public.products
set category = null
where category = 'Bebidas'
  and not (
    name ilike '%coca%'
    or name ilike '%sprite%'
    or name ilike '%fanta%'
    or name ilike '%pepsi%'
    or name ilike '%schweppes%'
    or name ilike '%agua%'
    or name ilike '%jugo%'
    or name ilike '%bebida%'
    or name ilike '%cerveza%'
    or name ilike '%vino%'
    or name ilike '%energética%'
    or name ilike '%isotónica%'
    or name ilike '%gatorade%'
    or name ilike '%powerade%'
    or name ilike '%té %'
    or name ilike '% té %'
    or name ilike 'té %'
    or name ilike '% te %'
    or name ilike 'te %'
    or name ilike '%café%'
    or name ilike '%cafe%'
  );

-- Re-assign (specific categories first; Bebidas last)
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
  name ilike '%detergente%'
  or name ilike '%lavavajilla%'
  or name ilike '%cloro%'
  or name ilike '%papel hig%'
  or name ilike '%servilleta%'
  or name ilike '%desodorante%'
  or name ilike '%shampoo%'
  or name ilike '%jabón%'
  or name ilike '%jabon%'
  or name ilike '%pasta dental%'
  or name ilike '%toalla húmed%'
  or name ilike '%toalla humed%'
);

update public.products set category = 'Almacén'
where category is null and (
  name ilike '%arroz%' or name ilike '%fideo%' or name ilike '%aceite%'
  or name ilike '%azúcar%' or name ilike '%azucar%' or name ilike '%sal %'
  or name ilike '%atún%' or name ilike '%atun%'
);

update public.products set category = 'Bebidas'
where category is null and (
  name ilike '%coca%'
  or name ilike '%sprite%'
  or name ilike '%fanta%'
  or name ilike '%pepsi%'
  or name ilike '%agua%'
  or name ilike '%jugo%'
  or name ilike '%bebida%'
  or name ilike '%cerveza%'
  or name ilike '%energética%'
  or name ilike '%isotónica%'
  or name ilike '%té %'
  or name ilike '% té %'
  or name ilike 'té %'
  or name ilike '% te %'
  or name ilike 'te %'
);

update public.products set category = 'Otros'
where category is null;

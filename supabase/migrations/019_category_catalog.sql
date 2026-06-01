-- Catálogo unificado: Almacén, Golosinas; fin de Abarrotes / Fiambres

update public.products
set category = 'Almacén'
where category = 'Abarrotes';

update public.products
set category = 'Carnicería'
where category = 'Fiambres';

update public.products
set category = 'Golosinas'
where category = 'Snacks'
  and (
    name ilike '%caramelo%'
    or name ilike '%chicle%'
    or name ilike '%golosina%'
    or name ilike '%chocolate%'
    or name ilike '%menta%'
    or name ilike '%turron%'
    or name ilike '%turrón%'
    or name ilike '%alfajor%'
  );

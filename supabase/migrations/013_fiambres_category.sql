-- Ajuste de categorías del seed para iconos más precisos

update public.products
set category = 'Fiambres'
where category = 'Otros'
  and (
    name ilike '%jamón%'
    or name ilike '%jamon%'
    or name ilike '%salchicha%'
    or name ilike '%hot dog%'
    or name ilike '%hamburguesa%'
    or name ilike '%pizza%'
  );

update public.products
set category = 'Snacks'
where category = 'Otros'
  and (
    name ilike '%caramelo%'
    or name ilike '%chicle%'
    or name ilike '%helado%'
  );

update public.products
set category = 'Panadería'
where category = 'Otros'
  and (
    name ilike '%sandwich%'
    or name ilike '%empanada%'
    or name ilike '%completo%'
  );

update public.products
set category = 'Bebidas'
where category = 'Otros'
  and (name ilike '%café%' or name ilike '%cafe%');

-- Productos por peso (verdulería, carnicería, panadería)
-- PLU de 5 dígitos = campo barcode (compatible con etiquetas de balanza EAN 20–29)

with tenants as (
  select distinct tenant_id from public.users_profiles
)
insert into public.products (tenant_id, name, barcode, price, stock, is_weight_based)
select
  t.tenant_id,
  v.name,
  v.barcode,
  v.price,
  v.stock,
  true
from tenants t
cross join (
  values
    ('Tomate kg', '21001', 1990, 80),
    ('Palta Hass kg', '21002', 4990, 40),
    ('Papa kg', '21003', 990, 120),
    ('Zanahoria kg', '21004', 890, 60),
    ('Manzana kg', '21005', 1490, 70),
    ('Pollo entero kg', '22001', 3990, 50),
    ('Carne molida kg', '22002', 8990, 35),
    ('Chuleta cerdo kg', '22003', 6990, 30),
    ('Pan hallulla kg', '23001', 1990, 25),
    ('Pan marraqueta kg', '23002', 1790, 20)
) as v(name, barcode, price, stock)
on conflict do nothing;

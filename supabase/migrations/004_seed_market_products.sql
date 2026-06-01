-- =============================================================================
-- Catálogo minimarket / kiosco (Chile) — seed masivo
-- Ejecutar en Supabase → SQL Editor (después de users_profiles con tenant_id)
-- =============================================================================

-- Barcode único por negocio (no global)
alter table public.products
  drop constraint if exists products_barcode_key;

drop index if exists public.products_barcode_idx;
drop index if exists public.products_tenant_barcode_idx;

alter table public.products
  drop constraint if exists products_tenant_barcode_unique;

alter table public.products
  add constraint products_tenant_barcode_unique unique (tenant_id, barcode);

-- Inserta catálogo para cada tenant distinto en users_profiles
with tenants as (
  select distinct tenant_id from public.users_profiles
),
catalog as (
  select * from (values
    -- Bebidas
    ('Coca-Cola 350ml', '7801000000001', 990, 72),
    ('Coca-Cola 1.5L', '7801000000002', 1890, 36),
    ('Coca-Cola Zero 350ml', '7801000000003', 990, 48),
    ('Sprite 350ml', '7801000000004', 890, 60),
    ('Fanta 350ml', '7801000000005', 890, 55),
    ('Agua mineral 500ml', '7801000000006', 590, 120),
    ('Agua mineral 2L', '7801000000007', 990, 48),
    ('Jugo Néctar durazno 1L', '7801000000008', 1290, 30),
    ('Jugo Néctar piña 1L', '7801000000009', 1290, 28),
    ('Bebida energética 250ml', '7801000000010', 1490, 40),
    ('Bebida isotónica 500ml', '7801000000011', 1190, 35),
    ('Té frío durazno 500ml', '7801000000012', 990, 32),
    ('Leche chocolate 200ml', '7801000000013', 690, 45),
    -- Lácteos
    ('Leche entera 1L', '7802000000001', 1290, 48),
    ('Leche descremada 1L', '7802000000002', 1290, 36),
    ('Leche semidescremada 1L', '7802000000003', 1250, 40),
    ('Yogurt natural 1L', '7802000000004', 1890, 24),
    ('Yogurt frutilla 125g', '7802000000005', 490, 50),
    ('Queso laminado 200g', '7802000000006', 2790, 20),
    ('Mantequilla 125g', '7802000000007', 1990, 18),
    ('Huevos docena', '7802000000008', 3290, 30),
    ('Crema para café 1L', '7802000000009', 2490, 15),
    -- Panadería / snacks
    ('Pan de molde', '7803000000001', 2490, 25),
    ('Pan hallulla 6u', '7803000000002', 990, 40),
    ('Marraqueta 4u', '7803000000003', 890, 35),
    ('Galletas surtidas 140g', '7803000000004', 890, 55),
    ('Galletas chocolate 120g', '7803000000005', 990, 48),
    ('Papas fritas 150g', '7803000000006', 1190, 60),
    ('Papas fritas 40g', '7803000000007', 590, 80),
    ('Maní salado 100g', '7803000000008', 790, 45),
    ('Chocolate barra 40g', '7803000000009', 690, 70),
    ('Caramelos surtidos 80g', '7803000000010', 490, 40),
    ('Chicles surtidos', '7803000000011', 390, 50),
    -- Abarrotes
    ('Arroz 1kg', '7804000000001', 1590, 50),
    ('Arroz 500g', '7804000000002', 990, 40),
    ('Fideos spaghetti 400g', '7804000000003', 890, 55),
    ('Fideos instantáneos', '7804000000004', 590, 90),
    ('Aceite 900ml', '7804000000005', 2490, 32),
    ('Azúcar 1kg', '7804000000006', 1290, 40),
    ('Sal 1kg', '7804000000007', 690, 35),
    ('Harina 1kg', '7804000000008', 1090, 30),
    ('Atún lomitos 160g', '7804000000009', 1490, 45),
    ('Porotos negros lata', '7804000000010', 990, 38),
    ('Salsa de tomate 200g', '7804000000011', 790, 42),
    ('Mayonesa 397g', '7804000000012', 1990, 25),
    ('Ketchup 250g', '7804000000013', 1290, 28),
    ('Café molido 250g', '7804000000014', 3490, 22),
    ('Té surtido 20u', '7804000000015', 1490, 20),
    -- Fiambres / congelados básicos
    ('Jamón laminado 200g', '7805000000001', 2790, 18),
    ('Salchichas 400g', '7805000000002', 1990, 25),
    ('Hot dog pan 6u', '7805000000003', 1290, 20),
    ('Hamburguesa congelada 4u', '7805000000004', 3990, 12),
    ('Pizza congelada familiar', '7805000000005', 4990, 10),
    -- Limpieza / higiene
    ('Detergente ropa 3kg', '7806000000001', 5990, 15),
    ('Detergente platos 500ml', '7806000000002', 1290, 28),
    ('Cloro 1L', '7806000000003', 990, 30),
    ('Lavaloza 750ml', '7806000000004', 1490, 25),
    ('Papel higiénico 4u', '7806000000005', 2990, 35),
    ('Servilletas 100u', '7806000000006', 890, 40),
    ('Toalla papel 2u', '7806000000007', 2490, 22),
    ('Jabón líquido 750ml', '7806000000008', 1990, 20),
    ('Shampoo 200ml', '7806000000009', 2490, 18),
    ('Pasta dental 90g', '7806000000010', 1490, 30),
    ('Cepillo dental', '7806000000011', 990, 25),
    ('Desodorante 150ml', '7806000000012', 2990, 20),
    -- Misc kiosco
    ('Encendedor', '7807000000001', 590, 30),
    ('Pilas AA 2u', '7807000000002', 1290, 25),
    ('Bolsa reutilizable', '7807000000003', 390, 50),
    ('Cigarrillos caja', '7807000000004', 4500, 8),
    ('Helado paleta', '7807000000005', 690, 40),
    ('Helado vaso 90ml', '7807000000006', 990, 35),
    ('Sandwich jamón queso', '7807000000007', 1990, 15),
    ('Empanada de pino', '7807000000008', 1290, 20),
    ('Completo italiano', '7807000000009', 2490, 12),
    ('Café americano', '7807000000010', 1490, 999)
  ) as c(name, barcode, price, stock)
)
insert into public.products (tenant_id, name, barcode, price, stock, is_weight_based)
select
  t.tenant_id,
  c.name,
  c.barcode,
  c.price,
  c.stock,
  false
from tenants t
cross join catalog c
on conflict (tenant_id, barcode) do update set
  name = excluded.name,
  price = excluded.price,
  stock = excluded.stock;

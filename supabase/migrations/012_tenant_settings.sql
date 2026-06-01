-- Configuración del negocio (datos en ticket)

create table if not exists public.tenant_settings (
  tenant_id uuid primary key,
  business_name text not null default 'Mi negocio',
  business_tagline text,
  tax_id text,
  address text,
  phone text,
  ticket_footer text not null default 'Gracias por su compra',
  updated_at timestamptz not null default now()
);

alter table public.tenant_settings enable row level security;

drop policy if exists "tenant_settings_select_tenant" on public.tenant_settings;
create policy "tenant_settings_select_tenant"
  on public.tenant_settings
  for select
  to authenticated
  using (tenant_id = public.current_tenant_id());

drop policy if exists "tenant_settings_insert_tenant" on public.tenant_settings;
create policy "tenant_settings_insert_tenant"
  on public.tenant_settings
  for insert
  to authenticated
  with check (tenant_id = public.current_tenant_id());

drop policy if exists "tenant_settings_update_tenant" on public.tenant_settings;
create policy "tenant_settings_update_tenant"
  on public.tenant_settings
  for update
  to authenticated
  using (tenant_id = public.current_tenant_id())
  with check (tenant_id = public.current_tenant_id());

insert into public.tenant_settings (tenant_id, business_name)
select distinct tenant_id, 'Mi negocio'
from public.users_profiles
where tenant_id is not null
on conflict (tenant_id) do nothing;

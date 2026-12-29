-- =====================================================================
-- La Nostra Compra — Migració per a Històric, Supermercats i Imports
-- =====================================================================
-- Com executar-la (només cal fer-ho 1 cop):
-- 1. Entra al teu projecte de Supabase → SQL Editor → New query.
-- 2. Enganxa tot aquest contingut i prem "Run".
-- (No esborra ni toca cap producte que ja tinguis a la llista actual!)
-- =====================================================================

-- 1. Taula de compres (cada tiquet / viatge al súper)
create table if not exists public.purchase_trips (
  id uuid primary key default gen_random_uuid(),
  list_code text not null,
  supermarket text check (supermarket is null or char_length(supermarket) <= 60),
  total_amount numeric(10, 2) check (total_amount is null or total_amount >= 0),
  items_count integer not null default 0 check (items_count >= 0),
  purchased_by text not null default 'a' check (purchased_by in ('a', 'b')),
  purchased_at timestamptz not null default now(),
  constraint chk_amount_requires_supermarket check (
    total_amount is null or char_length(trim(coalesce(supermarket, ''))) > 0
  )
);

create index if not exists idx_purchase_trips_list_code
  on public.purchase_trips (list_code, purchased_at desc);

-- 2. Taula de productes comprats vinculats a cada compra
create table if not exists public.purchase_history_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.purchase_trips(id) on delete cascade,
  list_code text not null,
  name text not null check (char_length(trim(name)) > 0 and char_length(name) <= 120),
  qty integer not null default 1 check (qty >= 1 and qty <= 999),
  unit text not null default '' check (char_length(unit) <= 20),
  category text not null default 'altres',
  added_by text not null default 'a' check (added_by in ('a', 'b')),
  purchased_at timestamptz not null default now()
);

create index if not exists idx_purchase_history_items_list_code
  on public.purchase_history_items (list_code, purchased_at desc);

create index if not exists idx_purchase_history_items_trip_id
  on public.purchase_history_items (trip_id);

-- 3. Permisos i Row Level Security (RLS)
grant select, insert, update, delete on public.purchase_trips to anon, authenticated;
grant select, insert, update, delete on public.purchase_history_items to anon, authenticated;

alter table public.purchase_trips enable row level security;
alter table public.purchase_history_items enable row level security;

drop policy if exists "purchase_trips_read" on public.purchase_trips;
drop policy if exists "purchase_trips_insert" on public.purchase_trips;
drop policy if exists "purchase_trips_update" on public.purchase_trips;
drop policy if exists "purchase_trips_delete" on public.purchase_trips;

create policy "purchase_trips_read" on public.purchase_trips
  for select using (char_length(list_code) >= 4);

create policy "purchase_trips_insert" on public.purchase_trips
  for insert with check (char_length(list_code) >= 4);

create policy "purchase_trips_update" on public.purchase_trips
  for update using (char_length(list_code) >= 4) with check (char_length(list_code) >= 4);

create policy "purchase_trips_delete" on public.purchase_trips
  for delete using (char_length(list_code) >= 4);

drop policy if exists "purchase_history_items_read" on public.purchase_history_items;
drop policy if exists "purchase_history_items_insert" on public.purchase_history_items;
drop policy if exists "purchase_history_items_update" on public.purchase_history_items;
drop policy if exists "purchase_history_items_delete" on public.purchase_history_items;

create policy "purchase_history_items_read" on public.purchase_history_items
  for select using (char_length(list_code) >= 4);

create policy "purchase_history_items_insert" on public.purchase_history_items
  for insert with check (char_length(list_code) >= 4);

create policy "purchase_history_items_update" on public.purchase_history_items
  for update using (char_length(list_code) >= 4) with check (char_length(list_code) >= 4);

create policy "purchase_history_items_delete" on public.purchase_history_items
  for delete using (char_length(list_code) >= 4);

-- 4. Activar sincronització en temps real (Supabase Realtime)
alter table public.purchase_trips replica identity full;
alter table public.purchase_history_items replica identity full;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'purchase_trips'
  ) then
    alter publication supabase_realtime add table public.purchase_trips;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'purchase_history_items'
  ) then
    alter publication supabase_realtime add table public.purchase_history_items;
  end if;
end $$;

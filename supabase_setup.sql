-- =====================================================================
-- La Nostra Compra — Configuració inicial de la base de dades (Supabase)
-- =====================================================================
-- Com utilitzar aquest fitxer:
-- 1. Entra al teu projecte de Supabase → SQL Editor → New query.
-- 2. Enganxa tot aquest contingut i prem "Run".
-- =====================================================================

-- 1. Taula de productes de la llista
create table if not exists public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  list_code text not null,
  name text not null check (char_length(trim(name)) > 0 and char_length(name) <= 120),
  qty integer not null default 1 check (qty >= 1 and qty <= 999),
  unit text not null default '' check (char_length(unit) <= 20),
  category text not null default 'altres',
  added_by text not null default 'a' check (added_by in ('a', 'b')),
  bought boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Índex per carregar ràpidament la llista pel seu codi
create index if not exists idx_shopping_items_list_code
  on public.shopping_items (list_code, created_at desc);

-- 2. Taula de configuració compartida (noms de la parella)
create table if not exists public.list_settings (
  list_code text primary key,
  name_a text not null default 'Jo' check (char_length(name_a) <= 24),
  name_b text not null default 'Parella' check (char_length(name_b) <= 24),
  updated_at timestamptz not null default now()
);

-- 3. Funció per actualitzar updated_at automàticament
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_shopping_items_updated_at on public.shopping_items;
create trigger trg_shopping_items_updated_at
  before update on public.shopping_items
  for each row execute function public.set_updated_at();

drop trigger if exists trg_list_settings_updated_at on public.list_settings;
create trigger trg_list_settings_updated_at
  before update on public.list_settings
  for each row execute function public.set_updated_at();

-- 4. Permisos i Row Level Security (RLS)
-- NOTA DE SEGURETAT:
-- Aquesta configuració fa servir un codi de llista compartit (p. ex. "casa-k7x2m9p4")
-- sense necessitat de crear comptes ni iniciar sessió cada cop.
-- Si fas servir un codi llarg i aleatori (l'app t'en genera un), ningú el pot endevinar.
-- Si en el futur vols seguretat estricta amb usuari i contrasenya (Supabase Auth),
-- revisa la secció "Seguretat avançada" del README.md.

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.shopping_items to anon, authenticated;
grant select, insert, update, delete on public.list_settings to anon, authenticated;

alter table public.shopping_items enable row level security;
alter table public.list_settings enable row level security;

drop policy if exists "shopping_items_read" on public.shopping_items;
drop policy if exists "shopping_items_insert" on public.shopping_items;
drop policy if exists "shopping_items_update" on public.shopping_items;
drop policy if exists "shopping_items_delete" on public.shopping_items;

create policy "shopping_items_read" on public.shopping_items
  for select using (char_length(list_code) >= 4);

create policy "shopping_items_insert" on public.shopping_items
  for insert with check (char_length(list_code) >= 4);

create policy "shopping_items_update" on public.shopping_items
  for update using (char_length(list_code) >= 4) with check (char_length(list_code) >= 4);

create policy "shopping_items_delete" on public.shopping_items
  for delete using (char_length(list_code) >= 4);

drop policy if exists "list_settings_read" on public.list_settings;
drop policy if exists "list_settings_insert" on public.list_settings;
drop policy if exists "list_settings_update" on public.list_settings;
drop policy if exists "list_settings_delete" on public.list_settings;

create policy "list_settings_read" on public.list_settings
  for select using (char_length(list_code) >= 4);

create policy "list_settings_insert" on public.list_settings
  for insert with check (char_length(list_code) >= 4);

create policy "list_settings_update" on public.list_settings
  for update using (char_length(list_code) >= 4) with check (char_length(list_code) >= 4);

create policy "list_settings_delete" on public.list_settings
  for delete using (char_length(list_code) >= 4);

-- 5. Activar sincronització en temps real (Supabase Realtime)
-- REPLICA IDENTITY FULL permet que els esdeveniments DELETE portin el list_code
-- i s'actualitzin a l'instant a l'altre mòbil.
alter table public.shopping_items replica identity full;
alter table public.list_settings replica identity full;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'shopping_items'
  ) then
    alter publication supabase_realtime add table public.shopping_items;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'list_settings'
  ) then
    alter publication supabase_realtime add table public.list_settings;
  end if;
end $$;

-- 6. Històric de compres (supermercat + import total opcional)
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

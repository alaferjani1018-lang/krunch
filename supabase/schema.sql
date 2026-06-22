-- =====================================================================
--  KRUNCH — Schema database (Supabase / PostgreSQL)
--  Esegui questo file in: Supabase > SQL Editor > New query > Run
-- =====================================================================

-- Estensione per UUID
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
--  RISTORANTI
-- ---------------------------------------------------------------------
create table if not exists public.restaurants (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  name          text not null,
  category      text not null default 'Burger',
  cover_url     text,
  hero_url      text,
  rating        numeric(2,1) default 4.5,
  prep_time_min int default 25,            -- tempo stimato in minuti
  is_open       boolean default true,
  delivery      boolean default true,      -- consegna disponibile
  pickup        boolean default true,      -- ritiro disponibile
  min_order     numeric(10,2) default 0,   -- importo minimo ordine
  delivery_fee  numeric(10,2) default 0,   -- costo consegna
  address       text,
  sort_order    int default 0,
  created_at    timestamptz default now()
);

-- ---------------------------------------------------------------------
--  CATEGORIE MENU (per ristorante): Burgers, Pizze, Panini, Box, Bevande, Dessert...
-- ---------------------------------------------------------------------
create table if not exists public.menu_categories (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name          text not null,
  sort_order    int default 0,
  created_at    timestamptz default now()
);

-- ---------------------------------------------------------------------
--  PRODOTTI
-- ---------------------------------------------------------------------
create table if not exists public.products (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  category_id   uuid references public.menu_categories(id) on delete set null,
  name          text not null,
  description   text,
  price         numeric(10,2) not null default 0,
  image_url     text,
  is_available  boolean default true,
  sort_order    int default 0,
  created_at    timestamptz default now()
);

-- ---------------------------------------------------------------------
--  ORDINI
-- ---------------------------------------------------------------------
do $$ begin
  create type order_status as enum
    ('new','preparing','ready','delivered','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type order_mode as enum ('delivery','pickup');
exception when duplicate_object then null; end $$;

create table if not exists public.orders (
  id             uuid primary key default gen_random_uuid(),
  order_number   serial,                       -- numero ordine leggibile
  restaurant_id  uuid references public.restaurants(id) on delete set null,
  status         order_status not null default 'new',
  mode           order_mode not null default 'delivery',
  -- dati cliente
  customer_name  text not null,
  customer_phone text not null,
  address        text,                          -- solo se delivery
  notes          text,
  -- fascia oraria scelta
  slot_day       text,                          -- 'today' | 'tomorrow'
  slot_time      text,                          -- es. '19:30'
  -- importi
  subtotal       numeric(10,2) not null default 0,
  delivery_fee   numeric(10,2) not null default 0,
  total          numeric(10,2) not null default 0,
  created_at     timestamptz default now()
);

create table if not exists public.order_items (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references public.orders(id) on delete cascade,
  product_id   uuid references public.products(id) on delete set null,
  name         text not null,                  -- copia del nome al momento dell'ordine
  unit_price   numeric(10,2) not null,
  quantity     int not null default 1
);

create index if not exists idx_products_restaurant on public.products(restaurant_id);
create index if not exists idx_categories_restaurant on public.menu_categories(restaurant_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_order_items_order on public.order_items(order_id);

-- =====================================================================
--  ROW LEVEL SECURITY
--  Pubblico: può LEGGERE il catalogo e CREARE ordini.
--  Admin (utente loggato): può fare tutto.
-- =====================================================================
alter table public.restaurants     enable row level security;
alter table public.menu_categories enable row level security;
alter table public.products        enable row level security;
alter table public.orders          enable row level security;
alter table public.order_items     enable row level security;

-- Lettura pubblica del catalogo
create policy "public read restaurants"
  on public.restaurants for select using (true);
create policy "public read categories"
  on public.menu_categories for select using (true);
create policy "public read products"
  on public.products for select using (true);

-- Creazione ordini da parte dei clienti (anon)
create policy "public create orders"
  on public.orders for insert with check (true);
create policy "public create order_items"
  on public.order_items for insert with check (true);

-- Admin (authenticated) = controllo totale su tutto
create policy "admin all restaurants"
  on public.restaurants for all to authenticated using (true) with check (true);
create policy "admin all categories"
  on public.menu_categories for all to authenticated using (true) with check (true);
create policy "admin all products"
  on public.products for all to authenticated using (true) with check (true);
create policy "admin read orders"
  on public.orders for select to authenticated using (true);
create policy "admin update orders"
  on public.orders for update to authenticated using (true) with check (true);
create policy "admin read order_items"
  on public.order_items for select to authenticated using (true);

-- Realtime per la dashboard ordini
alter publication supabase_realtime add table public.orders;

-- =====================================================================
--  STORAGE — bucket pubblico per le immagini caricate dall'admin
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('krunch-images', 'krunch-images', true)
on conflict (id) do nothing;

create policy "public read images"
  on storage.objects for select
  using (bucket_id = 'krunch-images');

create policy "admin upload images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'krunch-images');

create policy "admin update images"
  on storage.objects for update to authenticated
  using (bucket_id = 'krunch-images');

create policy "admin delete images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'krunch-images');

-- =====================================================================
--  FUNZIONE: conferma ordine pubblica (sicura)
--  Permette al cliente di vedere SOLO il proprio ordine tramite l'id (UUID),
--  senza esporre l'intera tabella ordini agli utenti anonimi.
-- =====================================================================
create or replace function public.get_order_confirmation(oid uuid)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'order_number', o.order_number,
    'status', o.status,
    'mode', o.mode,
    'customer_name', o.customer_name,
    'slot_day', o.slot_day,
    'slot_time', o.slot_time,
    'subtotal', o.subtotal,
    'delivery_fee', o.delivery_fee,
    'total', o.total,
    'created_at', o.created_at,
    'restaurant', (select name from restaurants where id = o.restaurant_id),
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'name', oi.name, 'quantity', oi.quantity, 'unit_price', oi.unit_price
      ))
      from order_items oi where oi.order_id = o.id
    ), '[]'::jsonb)
  )
  from orders o
  where o.id = oid;
$$;

grant execute on function public.get_order_confirmation(uuid) to anon, authenticated;

-- =====================================================================
--  KRUNCH — Dati di esempio (seed)
--  Esegui DOPO schema.sql, in Supabase > SQL Editor.
--  Le immagini usano Unsplash come placeholder: sostituiscile dall'admin.
-- =====================================================================

-- Pulizia (utile se rilanci il seed)
truncate public.order_items, public.orders, public.products,
         public.menu_categories, public.restaurants restart identity cascade;

-- ---- RISTORANTE 1: Krunch Burger ----
with r as (
  insert into public.restaurants
    (slug, name, category, cover_url, hero_url, rating, prep_time_min, is_open,
     delivery, pickup, min_order, delivery_fee, address, sort_order)
  values
    ('krunch-burger', 'Krunch Burger', 'Burger',
     'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
     'https://images.unsplash.com/photo-1550547660-d9450f859349?w=1400&q=80',
     4.8, 20, true, true, true, 15, 4.50, 'Rue du Marché 12, Genève', 1)
  returning id
),
c_burger as (
  insert into public.menu_categories (restaurant_id, name, sort_order)
  select id, 'Burgers', 1 from r returning id
),
c_box as (
  insert into public.menu_categories (restaurant_id, name, sort_order)
  select id, 'Box', 2 from r returning id
),
c_drink as (
  insert into public.menu_categories (restaurant_id, name, sort_order)
  select id, 'Bevande', 3 from r returning id
)
insert into public.products (restaurant_id, category_id, name, description, price, image_url, sort_order)
select (select id from r), (select id from c_burger),
       'Double Krunch', 'Doppio manzo, cheddar fuso, bacon croccante, salsa Krunch', 14.90,
       'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=600&q=80', 1
union all
select (select id from r), (select id from c_burger),
       'Chicken Krunch', 'Pollo fritto croccante, lattuga, maionese affumicata', 12.50,
       'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=600&q=80', 2
union all
select (select id from r), (select id from c_box),
       'Box Sharing', '2 burger, patatine, 4 nuggets, 2 bibite', 29.90,
       'https://images.unsplash.com/photo-1610440042657-612c34d95e9f?w=600&q=80', 1
union all
select (select id from r), (select id from c_drink),
       'Limonata artigianale', 'Limone fresco, menta', 4.50,
       'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=600&q=80', 1;

-- ---- RISTORANTE 2: Napoli Slice ----
with r as (
  insert into public.restaurants
    (slug, name, category, cover_url, hero_url, rating, prep_time_min, is_open,
     delivery, pickup, min_order, delivery_fee, address, sort_order)
  values
    ('napoli-slice', 'Napoli Slice', 'Pizza',
     'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
     'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=1400&q=80',
     4.6, 30, true, true, true, 20, 5.00, 'Boulevard Helvétique 8, Genève', 2)
  returning id
),
c_pizza as (
  insert into public.menu_categories (restaurant_id, name, sort_order)
  select id, 'Pizze', 1 from r returning id
),
c_dessert as (
  insert into public.menu_categories (restaurant_id, name, sort_order)
  select id, 'Dessert', 2 from r returning id
)
insert into public.products (restaurant_id, category_id, name, description, price, image_url, sort_order)
select (select id from r), (select id from c_pizza),
       'Margherita DOP', 'Pomodoro San Marzano, mozzarella di bufala, basilico', 13.00,
       'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=600&q=80', 1
union all
select (select id from r), (select id from c_pizza),
       'Diavola', 'Salame piccante, mozzarella, pomodoro', 15.50,
       'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600&q=80', 2
union all
select (select id from r), (select id from c_dessert),
       'Tiramisù', 'Classico, fatto in casa', 6.50,
       'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&q=80', 1;

-- ---- RISTORANTE 3: Street Panini (chiuso, per testare lo stato) ----
with r as (
  insert into public.restaurants
    (slug, name, category, cover_url, hero_url, rating, prep_time_min, is_open,
     delivery, pickup, min_order, delivery_fee, address, sort_order)
  values
    ('street-panini', 'Street Panini', 'Panini',
     'https://images.unsplash.com/photo-1553909489-cd47e0907980?w=800&q=80',
     'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=1400&q=80',
     4.4, 18, false, true, true, 10, 3.50, 'Rue de Carouge 45, Genève', 3)
  returning id
),
c_panini as (
  insert into public.menu_categories (restaurant_id, name, sort_order)
  select id, 'Panini', 1 from r returning id
)
insert into public.products (restaurant_id, category_id, name, description, price, image_url, sort_order)
select (select id from r), (select id from c_panini),
       'Panino Porchetta', 'Porchetta arrosto, rucola, pecorino', 9.90,
       'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&q=80', 1;

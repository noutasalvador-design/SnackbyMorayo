-- SnackbyMorayo — Neon PostgreSQL
-- Execute once in the Neon SQL Editor. Keep all payment and customer records private.

create extension if not exists pgcrypto;

create table if not exists site_settings (\n  id integer primary key default 1 check (id=1),\n  settings jsonb not null default '{}'::jsonb,\n  updated_at timestamptz not null default now()\n);\n\ncreate table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  image_url text not null default '',
  retail_price_xof integer check (retail_price_xof is null or retail_price_xof >= 0),
  wholesale_price_xof integer check (wholesale_price_xof is null or wholesale_price_xof >= 0),
  wholesale_min_quantity integer not null default 12 check (wholesale_min_quantity > 0),
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigserial unique,
  customer_name text not null,
  customer_phone text not null,
  delivery_address text not null,
  delivery_city text not null,
  delivery_note text not null default '',
  order_type text not null default 'retail' check (order_type in ('retail','wholesale','event')),
  status text not null default 'pending' check (status in ('pending','confirmed','preparing','ready','out_for_delivery','delivered','cancelled')),
  payment_method text not null default 'cash_on_delivery' check (payment_method in ('saspay','cash_on_delivery','cash_pickup')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','pending','paid','failed','refunded')),
  subtotal_xof integer not null check (subtotal_xof >= 0),
  delivery_fee_xof integer not null default 0 check (delivery_fee_xof >= 0),
  total_xof integer not null check (total_xof >= 0),
  event_type text,
  event_date date,
  event_people integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price_xof integer not null check (unit_price_xof >= 0),
  line_total_xof integer not null check (line_total_xof >= 0)
);

create table if not exists payment_transactions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  provider text not null default 'SasPay',
  reference text not null unique,
  provider_session_id text unique,
  amount_xof integer not null check (amount_xof >= 0),
  currency text not null default 'XOF' check (currency = 'XOF'),
  status text not null default 'pending' check (status in ('pending','paid','failed','cancelled')),
  payload jsonb not null default '{}'::jsonb,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists event_quotes (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  event_type text not null,
  event_date date,
  delivery_city text,
  delivery_address text,
  people_count integer,
  requested_drinks text not null default '',
  notes text not null default '',
  status text not null default 'new' check (status in ('new','contacted','quoted','accepted','declined')),
  created_at timestamptz not null default now()
);

create table if not exists admin_audit_log (
  id bigserial primary key,
  admin_email text not null,
  action text not null,
  entity_type text not null,
  entity_id text,
  created_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on orders(created_at desc);
create index if not exists orders_status_idx on orders(status);
create index if not exists payments_order_id_idx on payment_transactions(order_id);
create index if not exists products_active_sort_idx on products(active, sort_order);

insert into products (name,slug,description,image_url,retail_price_xof,wholesale_price_xof,sort_order)
values
('Jus d’ananas','jus-ananas','Une saveur tropicale et généreuse, idéale pour une pause rafraîchissante.','https://images.pexels.com/photos/5817623/pexels-photo-5817623.jpeg?auto=compress&dpr=1&h=750&w=1260',null,null,1),
('Jus de baobab','jus-baobab','Une boisson traditionnelle à la saveur douce et singulière.','https://alikifood.com/cdn/shop/articles/c71470d4-7edc-47be-b071-9a76e9c9967d.png?v=1757515943',null,null,2),
('Jus de citron','jus-citron','Une note acidulée et fraîche pour les amateurs de sensations citronnées.','https://images.pexels.com/photos/8679368/pexels-photo-8679368.jpeg?auto=compress&dpr=1&h=750&w=1260',null,null,3),
('Bissap','bissap','La couleur intense et le goût délicatement acidulé de l’hibiscus.','https://images.pexels.com/photos/19352808/pexels-photo-19352808/free-photo-of-close-up-of-a-drink.jpeg?auto=compress&dpr=1&h=750&w=1260',null,null,4),
('Yaourt','yaourt','Une pause douce et crémeuse à savourer à tout moment.','https://images.pexels.com/photos/10421049/pexels-photo-10421049.jpeg?auto=compress&dpr=1&h=750&w=1260',null,null,5),
('Jus de tamarin','jus-tamarin','Une saveur fruitée et acidulée qui rappelle les goûts d’ici.','https://images.pexels.com/photos/34467107/pexels-photo-34467107/free-photo-of-refreshing-tamarind-juice-with-lime-on-wooden-tray.jpeg?auto=compress&dpr=1&h=750&w=1260',null,null,6)
on conflict (slug) do nothing;

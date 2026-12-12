-- CHUTI WORLD – core schema
create extension if not exists pgcrypto;

create type public.order_status as enum
  ('pending_payment','placed','confirmed','processing','shipped','out_for_delivery','delivered','cancelled','returned');
create type public.payment_method as enum ('razorpay','cod');
create type public.payment_status as enum ('pending','paid','failed','refunded');
create type public.cod_collection_status as enum ('not_applicable','pending','collected');

create or replace function public.set_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

-- 1. profiles -------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text check (full_name is null or char_length(full_name) <= 120),
  phone text check (phone is null or phone ~ '^[6-9][0-9]{9}$'),
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

-- 2. user_roles (written ONLY by the service role) -------------------------
create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin')),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

-- 4. categories -----------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. products -------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 200),
  description text not null default '',
  specifications jsonb not null default '[]'::jsonb,   -- [{"label":"..","value":".."}]
  price numeric(10,2) not null check (price >= 0),
  discount_price numeric(10,2) check (discount_price is null or (discount_price >= 0 and discount_price < price)),
  effective_price numeric(10,2) generated always as (coalesce(discount_price, price)) stored,
  category_id uuid references public.categories(id) on delete set null,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  is_active boolean not null default true,
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_products_category on public.products(category_id);
create index idx_products_listing on public.products(is_active, is_archived, created_at desc);
create index idx_products_effective_price on public.products(effective_price);
create trigger trg_products_updated before update on public.products
  for each row execute function public.set_updated_at();

-- 5. product_images -------------------------------------------------------
create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt text,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);
create index idx_product_images_product on public.product_images(product_id, sort_order);

-- 6. cart_items -----------------------------------------------------------
create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quantity integer not null check (quantity between 1 and 99),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id)
);
create index idx_cart_items_user on public.cart_items(user_id);

-- 7. wishlists ------------------------------------------------------------
create table public.wishlists (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- 8. addresses ------------------------------------------------------------
create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 120),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  line1 text not null check (char_length(line1) between 1 and 200),
  area text not null check (char_length(area) between 1 and 120),
  city text not null check (char_length(city) between 1 and 80),
  state text not null check (char_length(state) between 1 and 80),
  pincode text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index idx_addresses_user on public.addresses(user_id);

-- 12. coupons -------------------------------------------------------------
create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null check (code = upper(code) and code ~ '^[A-Z0-9_-]{3,30}$'),
  discount_type text not null check (discount_type in ('percent','fixed')),
  value numeric(10,2) not null check (value > 0),
  min_order_amount numeric(10,2) not null default 0 check (min_order_amount >= 0),
  max_uses integer check (max_uses is null or max_uses > 0),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (discount_type <> 'percent' or value <= 100)
);
create unique index uq_coupons_code on public.coupons(code);

-- 9. orders ---------------------------------------------------------------
create sequence public.order_number_seq start 1001;
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('CW' || nextval('public.order_number_seq')),
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text not null,
  shipping_address jsonb not null,
  delivery_instructions text,
  subtotal numeric(10,2) not null check (subtotal >= 0),
  shipping_charge numeric(10,2) not null default 0 check (shipping_charge >= 0),
  discount_amount numeric(10,2) not null default 0 check (discount_amount >= 0),
  total numeric(10,2) not null check (total >= 0),
  coupon_id uuid references public.coupons(id) on delete set null,
  coupon_code text,
  payment_method public.payment_method not null,
  payment_status public.payment_status not null default 'pending',
  order_status public.order_status not null,
  cod_collection_status public.cod_collection_status not null default 'not_applicable',
  stock_deducted boolean not null default false,
  stock_restored boolean not null default false,
  idempotency_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index uq_orders_idem on public.orders(user_id, idempotency_key) where idempotency_key is not null;
create index idx_orders_user on public.orders(user_id, created_at desc);
create index idx_orders_status on public.orders(order_status);
create index idx_orders_payment on public.orders(payment_status);
create index idx_orders_created on public.orders(created_at desc);
create trigger trg_orders_updated before update on public.orders
  for each row execute function public.set_updated_at();

-- 10. order_items (snapshots: history survives product deletion) -----------
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_slug text,
  image_url text,
  unit_price numeric(10,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(10,2) not null check (line_total >= 0)
);
create index idx_order_items_order on public.order_items(order_id);
create index idx_order_items_product on public.order_items(product_id);

-- 11. payments ------------------------------------------------------------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider text not null default 'razorpay',
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  razorpay_signature text,
  amount_paise bigint not null check (amount_paise > 0),
  currency text not null default 'INR',
  status text not null default 'created' check (status in ('created','paid','failed')),
  failure_reason text,
  raw jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_payments_order on public.payments(order_id);
-- at most one open Razorpay order per CHUTI order
create unique index uq_payments_open on public.payments(order_id) where status = 'created';
create trigger trg_payments_updated before update on public.payments
  for each row execute function public.set_updated_at();

-- 13. coupon_redemptions --------------------------------------------------
create table public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  order_id uuid not null unique references public.orders(id) on delete cascade,
  discount_amount numeric(10,2) not null,
  created_at timestamptz not null default now()
);
create index idx_redemptions_coupon on public.coupon_redemptions(coupon_id);

-- 14. inventory_transactions ---------------------------------------------
create table public.inventory_transactions (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete set null,
  order_id uuid references public.orders(id) on delete set null,
  change_qty integer not null check (change_qty <> 0),
  reason text not null check (reason in ('order_deduction','order_restore','manual_adjustment','initial_stock')),
  note text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index idx_inv_product on public.inventory_transactions(product_id, created_at desc);
-- guarantees a stock deduction / restoration happens at most once per order line
create unique index uq_inv_order_once on public.inventory_transactions(order_id, product_id, reason)
  where reason in ('order_deduction','order_restore');

-- store settings (shipping, COD, policies, announcement ...) ---------------
create table public.store_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- new auth user -> profile (role is NEVER taken from user metadata) --------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id, new.email,
    nullif(left(new.raw_user_meta_data->>'full_name', 120), ''),
    case when new.raw_user_meta_data->>'phone' ~ '^[6-9][0-9]{9}$' then new.raw_user_meta_data->>'phone' end
  ) on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

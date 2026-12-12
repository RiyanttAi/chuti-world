-- CHUTI WORLD – Row Level Security
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlists enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.coupons enable row level security;
alter table public.coupon_redemptions enable row level security;
alter table public.inventory_transactions enable row level security;
alter table public.store_settings enable row level security;

-- profiles: own row only (table has no role column, so nothing to escalate)
create policy profiles_select_own on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy profiles_update_own on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- user_roles: read own role; NO insert/update/delete policy => only the service role can write
create policy roles_select_own on public.user_roles for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- catalogue
create policy categories_public_read on public.categories for select using (is_active or public.is_admin());
create policy categories_admin_write on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy products_public_read on public.products for select using ((is_active and not is_archived) or public.is_admin());
create policy products_admin_write on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy images_public_read on public.product_images for select using (
  exists (select 1 from public.products p where p.id = product_id and p.is_active and not p.is_archived) or public.is_admin());
create policy images_admin_write on public.product_images for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- private customer data
create policy cart_own on public.cart_items for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy wishlist_own on public.wishlists for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy addresses_own on public.addresses for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy addresses_admin_read on public.addresses for select to authenticated using (public.is_admin());

-- orders: customers may only READ their own. All writes go through service-role functions.
create policy orders_select_own on public.orders for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy order_items_select_own on public.order_items for select to authenticated using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));

-- payments / inventory: admin read only (customers never touch payment status)
create policy payments_admin_read on public.payments for select to authenticated using (public.is_admin());
create policy inventory_admin_read on public.inventory_transactions for select to authenticated using (public.is_admin());

-- coupons: no public read (validated server-side only)
create policy coupons_admin_all on public.coupons for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy redemptions_read on public.coupon_redemptions for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- settings are public-readable (shipping, policies...) and admin-writable
create policy settings_public_read on public.store_settings for select using (true);
create policy settings_admin_write on public.store_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Storage bucket for product images (public read, admin write)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy "product images public read" on storage.objects for select using (bucket_id = 'product-images');
create policy "product images admin write" on storage.objects for all to authenticated
  using (bucket_id = 'product-images' and public.is_admin()) with check (bucket_id = 'product-images' and public.is_admin());

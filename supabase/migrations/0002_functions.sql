-- CHUTI WORLD – transactional functions. Callable ONLY with the service role.

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'admin');
$$;

-- Coupon resolution (locks the coupon row while the caller's transaction runs)
create or replace function public.resolve_coupon(p_code text, p_subtotal numeric)
returns table (coupon_id uuid, code text, discount numeric)
language plpgsql security definer set search_path = public as $$
declare c public.coupons%rowtype; used int; d numeric;
begin
  select * into c from public.coupons where upper(coupons.code) = upper(trim(p_code)) for update;
  if not found or not c.is_active or (c.expires_at is not null and c.expires_at <= now()) then
    raise exception 'COUPON_INVALID';
  end if;
  if p_subtotal < c.min_order_amount then raise exception 'COUPON_MIN_ORDER'; end if;
  if c.max_uses is not null then
    select count(*) into used from public.coupon_redemptions r where r.coupon_id = c.id;
    if used >= c.max_uses then raise exception 'COUPON_EXHAUSTED'; end if;
  end if;
  d := case when c.discount_type = 'percent' then round(p_subtotal * c.value / 100, 2) else least(c.value, p_subtotal) end;
  d := least(d, p_subtotal);
  return query select c.id, c.code, d;
end $$;

create or replace function public.place_order(
  p_user_id uuid, p_customer_name text, p_customer_phone text, p_customer_email text,
  p_address jsonb, p_instructions text, p_method public.payment_method,
  p_coupon_code text, p_items jsonb, p_idempotency_key text
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_order_id uuid; e jsonb; prod public.products%rowtype; qty int;
  v_subtotal numeric(10,2) := 0; v_ship numeric(10,2) := 0; v_disc numeric(10,2) := 0; v_total numeric(10,2);
  v_cfg_ship numeric := 0; v_free numeric; v_min numeric := 0; v_cod boolean := true;
  v_coupon_id uuid; v_coupon_code text; v_lines jsonb := '[]'::jsonb; l jsonb; v_img text;
begin
  if p_user_id is null then raise exception 'AUTH_REQUIRED'; end if;

  -- idempotency: the same key from the same user returns the same order
  if p_idempotency_key is not null then
    select id into v_order_id from public.orders where user_id = p_user_id and idempotency_key = p_idempotency_key;
    if found then return v_order_id; end if;
  end if;

  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'EMPTY_CART'; end if;

  select coalesce((value #>> '{}')::numeric, 0) into v_cfg_ship from public.store_settings where key = 'shipping_charge';
  select (value #>> '{}')::numeric into v_free from public.store_settings where key = 'free_shipping_threshold';
  select coalesce((value #>> '{}')::numeric, 0) into v_min from public.store_settings where key = 'min_order_amount';
  select coalesce((value #>> '{}')::boolean, true) into v_cod from public.store_settings where key = 'cod_enabled';
  if p_method = 'cod' and not v_cod then raise exception 'COD_DISABLED'; end if;

  -- lock products in a stable order (no deadlocks), validate stock, deduct
  for e in select x from jsonb_array_elements(p_items) x order by x->>'product_id' loop
    qty := (e->>'quantity')::int;
    if qty is null or qty < 1 or qty > 99 then raise exception 'INVALID_QUANTITY'; end if;
    select * into prod from public.products where id = (e->>'product_id')::uuid for update;
    if not found or not prod.is_active or prod.is_archived then raise exception 'PRODUCT_UNAVAILABLE:%', coalesce(prod.name, 'item'); end if;
    if prod.stock_quantity < qty then raise exception 'INSUFFICIENT_STOCK:%', prod.name; end if;
    update public.products set stock_quantity = stock_quantity - qty where id = prod.id;
    v_subtotal := v_subtotal + prod.effective_price * qty;
    select url into v_img from public.product_images where product_id = prod.id order by is_primary desc, sort_order limit 1;
    v_lines := v_lines || jsonb_build_object('product_id', prod.id, 'name', prod.name, 'slug', prod.slug,
                 'image', v_img, 'unit', prod.effective_price, 'qty', qty);
  end loop;

  if v_subtotal < v_min then raise exception 'MIN_ORDER:%', v_min; end if;

  if p_coupon_code is not null and trim(p_coupon_code) <> '' then
    select rc.coupon_id, rc.code, rc.discount into v_coupon_id, v_coupon_code, v_disc
      from public.resolve_coupon(p_coupon_code, v_subtotal) rc;
  end if;

  v_ship := case when v_free is not null and v_subtotal >= v_free then 0 else v_cfg_ship end;
  v_total := v_subtotal + v_ship - v_disc;

  insert into public.orders (user_id, customer_name, customer_phone, customer_email, shipping_address,
      delivery_instructions, subtotal, shipping_charge, discount_amount, total, coupon_id, coupon_code,
      payment_method, payment_status, order_status, cod_collection_status, stock_deducted, idempotency_key)
  values (p_user_id, p_customer_name, p_customer_phone, p_customer_email, p_address, nullif(p_instructions, ''),
      v_subtotal, v_ship, v_disc, v_total, v_coupon_id, v_coupon_code, p_method, 'pending',
      case when p_method = 'cod' then 'placed'::public.order_status else 'pending_payment'::public.order_status end,
      case when p_method = 'cod' then 'pending'::public.cod_collection_status else 'not_applicable'::public.cod_collection_status end,
      true, p_idempotency_key)
  returning id into v_order_id;

  for l in select x from jsonb_array_elements(v_lines) x loop
    insert into public.order_items (order_id, product_id, product_name, product_slug, image_url, unit_price, quantity, line_total)
    values (v_order_id, (l->>'product_id')::uuid, l->>'name', l->>'slug', l->>'image',
            (l->>'unit')::numeric, (l->>'qty')::int, (l->>'unit')::numeric * (l->>'qty')::int);
    insert into public.inventory_transactions (product_id, order_id, change_qty, reason, created_by)
    values ((l->>'product_id')::uuid, v_order_id, -((l->>'qty')::int), 'order_deduction', p_user_id);
  end loop;

  if v_coupon_id is not null then
    insert into public.coupon_redemptions (coupon_id, user_id, order_id, discount_amount)
    values (v_coupon_id, p_user_id, v_order_id, v_disc);
  end if;
  return v_order_id;
end $$;

-- Cancel + restore stock exactly once
create or replace function public.cancel_order(p_order_id uuid, p_actor uuid default null) returns void
language plpgsql security definer set search_path = public as $$
declare o public.orders%rowtype; r record;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  if o.order_status = 'cancelled' then return; end if;
  if o.order_status = 'delivered' then raise exception 'ORDER_ALREADY_DELIVERED'; end if;

  if o.stock_deducted and not o.stock_restored then
    for r in select product_id, quantity from public.order_items where order_id = p_order_id and product_id is not null loop
      update public.products set stock_quantity = stock_quantity + r.quantity where id = r.product_id;
      insert into public.inventory_transactions (product_id, order_id, change_qty, reason, created_by)
      values (r.product_id, p_order_id, r.quantity, 'order_restore', p_actor)
      on conflict (order_id, product_id, reason) where reason in ('order_deduction','order_restore') do nothing;
    end loop;
    update public.orders set stock_restored = true where id = p_order_id;
  end if;
  -- a cancelled order frees its coupon use
  delete from public.coupon_redemptions where order_id = p_order_id;
  update public.orders set order_status = 'cancelled',
    cod_collection_status = case when payment_method = 'cod' and cod_collection_status = 'pending' then 'not_applicable' else cod_collection_status end
  where id = p_order_id;
end $$;

-- Idempotent payment confirmation (called after signature / webhook verification)
create or replace function public.mark_payment_paid(
  p_razorpay_order_id text, p_razorpay_payment_id text, p_signature text, p_amount_paise bigint, p_raw jsonb default null
) returns uuid
language plpgsql security definer set search_path = public as $$
declare pay public.payments%rowtype; o public.orders%rowtype;
begin
  select * into pay from public.payments where razorpay_order_id = p_razorpay_order_id for update;
  if not found then raise exception 'PAYMENT_NOT_FOUND'; end if;
  select * into o from public.orders where id = pay.order_id for update;

  if pay.status = 'paid' then return o.id; end if;            -- already processed
  if p_amount_paise is not null and p_amount_paise <> pay.amount_paise then raise exception 'AMOUNT_MISMATCH'; end if;
  if pay.amount_paise <> round(o.total * 100) then raise exception 'AMOUNT_MISMATCH'; end if;

  if o.payment_status = 'paid' then
    -- a second, different payment for an already-paid order: record it, flag for refund, don't touch the order
    update public.payments set status = 'paid', razorpay_payment_id = p_razorpay_payment_id, razorpay_signature = p_signature,
      raw = p_raw, failure_reason = 'DUPLICATE_PAYMENT_REFUND_REQUIRED' where id = pay.id;
    return o.id;
  end if;

  update public.payments set status = 'paid', razorpay_payment_id = p_razorpay_payment_id,
    razorpay_signature = p_signature, raw = p_raw, failure_reason = null where id = pay.id;
  update public.orders set payment_status = 'paid',
    order_status = case when order_status = 'pending_payment' then 'placed'::public.order_status else order_status end
  where id = o.id;
  return o.id;
end $$;

create or replace function public.adjust_stock(p_product_id uuid, p_change int, p_note text, p_actor uuid) returns int
language plpgsql security definer set search_path = public as $$
declare cur int; nxt int;
begin
  if p_change = 0 then raise exception 'NO_CHANGE'; end if;
  select stock_quantity into cur from public.products where id = p_product_id for update;
  if not found then raise exception 'PRODUCT_NOT_FOUND'; end if;
  nxt := cur + p_change;
  if nxt < 0 then raise exception 'STOCK_CANNOT_BE_NEGATIVE'; end if;
  update public.products set stock_quantity = nxt where id = p_product_id;
  insert into public.inventory_transactions (product_id, change_qty, reason, note, created_by)
  values (p_product_id, p_change, 'manual_adjustment', nullif(p_note, ''), p_actor);
  return nxt;
end $$;

-- Cancel online orders that were never paid (schedule with pg_cron, or call from an admin cron)
create or replace function public.expire_unpaid_orders(p_max_age_minutes int default 60) returns int
language plpgsql security definer set search_path = public as $$
declare r record; n int := 0;
begin
  for r in select id from public.orders
    where order_status = 'pending_payment' and payment_status = 'pending'
      and created_at < now() - make_interval(mins => p_max_age_minutes) loop
    perform public.cancel_order(r.id, null); n := n + 1;
  end loop;
  return n;
end $$;

create or replace function public.get_best_sellers(p_limit int default 4)
returns table (product_id uuid, units bigint)
language sql stable security definer set search_path = public as $$
  select oi.product_id, sum(oi.quantity)::bigint
  from public.order_items oi join public.orders o on o.id = oi.order_id
  where oi.product_id is not null
    and o.order_status in ('placed','confirmed','processing','shipped','out_for_delivery','delivered')
  group by oi.product_id order by 2 desc limit p_limit;
$$;

-- lock down: transactional functions are service-role only
revoke all on function public.place_order(uuid,text,text,text,jsonb,text,public.payment_method,text,jsonb,text) from public, anon, authenticated;
revoke all on function public.cancel_order(uuid,uuid) from public, anon, authenticated;
revoke all on function public.mark_payment_paid(text,text,text,bigint,jsonb) from public, anon, authenticated;
revoke all on function public.adjust_stock(uuid,int,text,uuid) from public, anon, authenticated;
revoke all on function public.expire_unpaid_orders(int) from public, anon, authenticated;
revoke all on function public.resolve_coupon(text,numeric) from public, anon, authenticated;
grant execute on function public.place_order(uuid,text,text,text,jsonb,text,public.payment_method,text,jsonb,text) to service_role;
grant execute on function public.cancel_order(uuid,uuid) to service_role;
grant execute on function public.mark_payment_paid(text,text,text,bigint,jsonb) to service_role;
grant execute on function public.adjust_stock(uuid,int,text,uuid) to service_role;
grant execute on function public.expire_unpaid_orders(int) to service_role;
grant execute on function public.resolve_coupon(text,numeric) to service_role;
grant execute on function public.get_best_sellers(int) to anon, authenticated;

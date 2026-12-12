'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { couponSchema, firstError, productSchema } from '@/lib/validation';
import { slugify } from '@/lib/utils';
import { POLICY_SLUGS, POLICY_TITLES } from '@/config/business';

const refreshStore = () => { revalidatePath('/', 'layout'); };
const back = (path: string, kind: 'ok' | 'error', msg = '1') => redirect(`${path}?${kind}=${encodeURIComponent(msg)}`);
const uuid = z.string().uuid();
const str = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();

export async function adminLogout() { await createClient().auth.signOut(); redirect('/admin/login'); }

/* ---------- products ---------- */
export async function saveProduct(raw: unknown): Promise<{ ok: boolean; error?: string; id?: string }> {
  const admin = await requireAdmin();
  const p = productSchema.safeParse(raw);
  if (!p.success) return { ok: false, error: firstError(p.error) };
  const d = p.data; const db = createAdminClient();
  const row = {
    name: d.name, slug: d.slug, description: d.description, specifications: d.specifications, price: d.price, discount_price: d.discount_price,
    category_id: d.category_id, low_stock_threshold: d.low_stock_threshold, is_active: d.is_active, is_featured: d.is_featured, is_new_arrival: d.is_new_arrival,
  };
  const dup = (c?: string) => (c === '23505' ? 'That URL slug is already used by another product.' : 'Could not save the product.');
  let id = d.id;
  if (id) {
    const { data: cur } = await db.from('products').select('stock_quantity').eq('id', id).single();
    const { error } = await db.from('products').update(row).eq('id', id);
    if (error) return { ok: false, error: dup(error.code) };
    const diff = d.stock_quantity - (cur?.stock_quantity ?? 0);
    if (diff !== 0) {
      const r = await db.rpc('adjust_stock', { p_product_id: id, p_change: diff, p_note: 'Changed in product form', p_actor: admin.id });
      if (r.error) return { ok: false, error: 'Saved, but the stock change failed.' };
    }
  } else {
    const { data, error } = await db.from('products').insert({ ...row, stock_quantity: d.stock_quantity }).select('id').single();
    if (error || !data) return { ok: false, error: dup(error?.code) };
    id = data.id;
    if (d.stock_quantity > 0) await db.from('inventory_transactions').insert({ product_id: id, change_qty: d.stock_quantity, reason: 'initial_stock', created_by: admin.id });
  }
  await db.from('product_images').delete().eq('product_id', id);
  if (d.images.length) await db.from('product_images').insert(d.images.map((im, i) => ({ product_id: id, url: im.url, alt: im.alt, sort_order: i, is_primary: i === 0 })));
  refreshStore();
  return { ok: true, id };
}

export async function setProductArchived(fd: FormData) {
  await requireAdmin();
  const id = uuid.parse(fd.get('id')); const archived = fd.get('archived') === '1';
  await createAdminClient().from('products').update({ is_archived: archived, ...(archived ? { is_active: false } : {}) }).eq('id', id);
  refreshStore(); back('/admin/products', 'ok', archived ? 'Product archived' : 'Product restored');
}

export async function deleteProduct(fd: FormData) {
  await requireAdmin();
  const id = uuid.parse(fd.get('id'));
  // order_items keep their name/price snapshot; product_id becomes NULL, so order history is preserved
  const { error } = await createAdminClient().from('products').delete().eq('id', id);
  refreshStore();
  if (error) back('/admin/products', 'error', 'Could not delete the product');
  back('/admin/products', 'ok', 'Product deleted (order history kept)');
}

export async function toggleProductFlag(fd: FormData) {
  await requireAdmin();
  const id = uuid.parse(fd.get('id')); const field = z.enum(['is_active', 'is_featured', 'is_new_arrival']).parse(fd.get('field'));
  await createAdminClient().from('products').update({ [field]: fd.get('value') === '1' }).eq('id', id);
  refreshStore(); back('/admin/products', 'ok');
}

/* ---------- categories ---------- */
export async function saveCategory(fd: FormData) {
  await requireAdmin();
  const name = str(fd, 'name'); const slug = slugify(str(fd, 'slug') || name);
  if (!name || !slug) return back('/admin/categories', 'error', 'Enter a category name');
  const { error } = await createAdminClient().from('categories').insert({ name, slug, sort_order: Number(fd.get('sort_order')) || 0 });
  refreshStore();
  if (error) return back('/admin/categories', 'error', error.code === '23505' ? 'That category already exists' : 'Could not save the category');
  back('/admin/categories', 'ok', 'Category added');
}
export async function deleteCategory(fd: FormData) {
  await requireAdmin(); await createAdminClient().from('categories').delete().eq('id', uuid.parse(fd.get('id')));
  refreshStore(); back('/admin/categories', 'ok', 'Category deleted (its products are kept, uncategorised)');
}

/* ---------- orders ---------- */
const STATUSES = ['placed', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned'] as const;
export async function updateOrderStatus(fd: FormData) {
  const admin = await requireAdmin();
  const id = uuid.parse(fd.get('id')); const status = z.enum(STATUSES).parse(fd.get('status')); const path = `/admin/orders/${id}`;
  const db = createAdminClient();
  const { data: o } = await db.from('orders').select('order_status').eq('id', id).single();
  if (!o) return back('/admin/orders', 'error', 'Order not found');
  if (o.order_status === 'cancelled') return back(path, 'error', 'A cancelled order cannot be changed');
  if (o.order_status === 'pending_payment' && status !== 'cancelled') return back(path, 'error', 'This order is unpaid. Only cancelling is possible until payment is verified.');
  if (status === 'cancelled') {
    const { error } = await db.rpc('cancel_order', { p_order_id: id, p_actor: admin.id });
    if (error) return back(path, 'error', error.message.includes('DELIVERED') ? 'Delivered orders cannot be cancelled – mark as Returned instead' : 'Could not cancel the order');
  } else await db.from('orders').update({ order_status: status }).eq('id', id);
  back(path, 'ok', 'Order status updated');
}
export async function markCodCollected(fd: FormData) {
  await requireAdmin(); const id = uuid.parse(fd.get('id')); const db = createAdminClient();
  await db.from('orders').update({ cod_collection_status: 'collected', payment_status: 'paid' }).eq('id', id).eq('payment_method', 'cod').neq('order_status', 'cancelled');
  back(`/admin/orders/${id}`, 'ok', 'COD amount marked as collected');
}
export async function markRefunded(fd: FormData) {
  await requireAdmin(); const id = uuid.parse(fd.get('id'));
  await createAdminClient().from('orders').update({ payment_status: 'refunded' }).eq('id', id).eq('payment_status', 'paid');
  back(`/admin/orders/${id}`, 'ok', 'Marked as refunded (issue the refund itself in Razorpay or in cash)');
}

/* ---------- inventory ---------- */
export async function adjustStock(fd: FormData) {
  const admin = await requireAdmin();
  const p = z.object({ product_id: uuid, change: z.coerce.number().int().refine((n) => n !== 0, 'Enter a non-zero change'), note: z.string().max(200).optional() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return back('/admin/inventory', 'error', firstError(p.error));
  const { error } = await createAdminClient().rpc('adjust_stock', { p_product_id: p.data.product_id, p_change: p.data.change, p_note: p.data.note ?? '', p_actor: admin.id });
  refreshStore();
  if (error) return back('/admin/inventory', 'error', error.message.includes('NEGATIVE') ? 'Stock cannot go below zero' : 'Could not adjust stock');
  back('/admin/inventory', 'ok', 'Stock updated');
}

/* ---------- coupons ---------- */
export async function saveCoupon(fd: FormData) {
  await requireAdmin();
  const raw = Object.fromEntries([...fd].filter(([, v]) => v !== ''));
  const p = couponSchema.safeParse(raw);
  if (!p.success) return back('/admin/coupons', 'error', firstError(p.error));
  const c = p.data;
  const { error } = await createAdminClient().from('coupons').insert({
    code: c.code, discount_type: c.discount_type, value: c.value, min_order_amount: c.min_order_amount,
    max_uses: c.max_uses ?? null, expires_at: c.expires_at ? new Date(c.expires_at).toISOString() : null,
  });
  if (error) return back('/admin/coupons', 'error', error.code === '23505' ? 'That coupon code already exists' : 'Could not save the coupon');
  back('/admin/coupons', 'ok', 'Coupon created');
}
export async function toggleCoupon(fd: FormData) {
  await requireAdmin();
  await createAdminClient().from('coupons').update({ is_active: fd.get('value') === '1' }).eq('id', uuid.parse(fd.get('id')));
  back('/admin/coupons', 'ok');
}
export async function deleteCoupon(fd: FormData) {
  await requireAdmin(); await createAdminClient().from('coupons').delete().eq('id', uuid.parse(fd.get('id')));
  back('/admin/coupons', 'ok', 'Coupon deleted');
}

/* ---------- settings & policies ---------- */
export async function saveSettings(fd: FormData) {
  await requireAdmin();
  const num = (k: string) => { const v = str(fd, k); return v === '' ? null : Number(v); };
  const ship = num('shipping_charge') ?? 0; const free = num('free_shipping_threshold'); const min = num('min_order_amount') ?? 0;
  if ([ship, min].some((n) => Number.isNaN(n) || n < 0) || (free != null && (Number.isNaN(free) || free < 0))) return back('/admin/settings', 'error', 'Enter valid amounts');
  const testimonials = str(fd, 'testimonials').split('\n').map((l) => l.split('|')).filter((p) => p.length >= 2 && p[0].trim() && p[1].trim()).map((p) => ({ name: p[0].trim(), text: p.slice(1).join('|').trim() }));
  const rows = [
    { key: 'shipping_charge', value: ship }, { key: 'free_shipping_threshold', value: free }, { key: 'min_order_amount', value: min },
    { key: 'cod_enabled', value: fd.get('cod_enabled') === 'on' },
    { key: 'delivery_areas', value: str(fd, 'delivery_areas').split(/[\n,]/).map((s) => s.trim()).filter(Boolean) },
    { key: 'estimated_delivery_text', value: str(fd, 'estimated_delivery_text') || null },
    { key: 'announcement', value: str(fd, 'announcement') || null }, { key: 'testimonials', value: testimonials },
  ];
  const { error } = await createAdminClient().from('store_settings').upsert(rows.map((r) => ({ ...r, updated_at: new Date().toISOString() })));
  refreshStore();
  if (error) return back('/admin/settings', 'error', 'Could not save settings');
  back('/admin/settings', 'ok', 'Settings saved');
}
export async function savePolicy(fd: FormData) {
  await requireAdmin();
  const slug = z.enum(POLICY_SLUGS).parse(fd.get('slug'));
  await createAdminClient().from('store_settings').upsert({ key: `policy_${slug}`, value: { title: POLICY_TITLES[slug], body: String(fd.get('body') ?? '').slice(0, 20000) }, updated_at: new Date().toISOString() });
  revalidatePath(`/policies/${slug}`); back('/admin/settings', 'ok', `${POLICY_TITLES[slug]} saved`);
}

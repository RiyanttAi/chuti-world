import { createClient } from '@/lib/supabase/server';
import { parseSettings } from '@/lib/pricing';
import type { Category, Product } from '@/types';

const SELECT = '*, product_images(id,url,alt,sort_order,is_primary), categories(name,slug)';

export async function getSettings() {
  const { data } = await createClient().from('store_settings').select('key,value');
  return parseSettings(data ?? []);
}

export async function getCategories(): Promise<Category[]> {
  const { data } = await createClient().from('categories').select('*').eq('is_active', true).order('sort_order').order('name');
  return (data ?? []) as Category[];
}

export type ListOpts = {
  q?: string; category?: string; sort?: string; availability?: string; page?: number; pageSize?: number;
  featured?: boolean; newArrival?: boolean; ids?: string[]; limit?: number;
};

export async function listProducts(o: ListOpts = {}) {
  const pageSize = o.pageSize ?? 12; const page = Math.max(1, o.page ?? 1);
  let q = createClient()
    .from('products')
    .select(o.category ? SELECT.replace('categories(', 'categories!inner(') : SELECT, { count: 'exact' })
    .eq('is_active', true).eq('is_archived', false);
  if (o.q) q = q.ilike('name', `%${o.q.replace(/[%_\\]/g, (c) => `\\${c}`)}%`);
  if (o.category) q = q.eq('categories.slug', o.category);
  if (o.availability === 'in-stock') q = q.gt('stock_quantity', 0);
  if (o.featured) q = q.eq('is_featured', true);
  if (o.newArrival) q = q.eq('is_new_arrival', true);
  if (o.ids) q = q.in('id', o.ids);
  switch (o.sort) {
    case 'price-asc': q = q.order('effective_price', { ascending: true }); break;
    case 'price-desc': q = q.order('effective_price', { ascending: false }); break;
    case 'name': q = q.order('name', { ascending: true }); break;
    default: q = q.order('created_at', { ascending: false });
  }
  if (o.limit) q = q.limit(o.limit); else q = q.range((page - 1) * pageSize, page * pageSize - 1);
  const { data, count } = await q;
  return { products: (data ?? []) as unknown as Product[], count: count ?? 0, pageSize };
}

export async function getProductBySlug(slug: string) {
  const { data } = await createClient().from('products').select(SELECT).eq('slug', slug).eq('is_active', true).eq('is_archived', false).maybeSingle();
  return (data as unknown as Product) ?? null;
}

export async function getRelated(p: Product) {
  let q = createClient().from('products').select(SELECT).eq('is_active', true).eq('is_archived', false).neq('id', p.id).limit(4);
  if (p.category_id) q = q.eq('category_id', p.category_id);
  const { data } = await q;
  return (data ?? []) as unknown as Product[];
}

export async function getBestSellers() {
  const sb = createClient();
  const { data } = await sb.rpc('get_best_sellers', { p_limit: 4 });
  const ids = (data ?? []).map((r: { product_id: string }) => r.product_id);
  if (!ids.length) return [];
  return (await listProducts({ ids, limit: 4 })).products;
}

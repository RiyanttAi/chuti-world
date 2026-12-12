import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { createAdminClient } from '@/lib/supabase/admin';
import { ProductForm } from '@/components/ProductForm';

export const metadata: Metadata = { title: 'Edit product' };

export default async function EditProduct({ params }: { params: { id: string } }) {
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const db = createAdminClient();
  const [{ data: p }, { data: cats }] = await Promise.all([
    db.from('products').select('*, product_images(url,alt,sort_order,is_primary)').eq('id', params.id).maybeSingle(),
    db.from('categories').select('id,name').order('sort_order'),
  ]);
  if (!p) notFound();
  const images = [...(p.product_images ?? [])].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order);
  return (
    <div><h1 className="mb-5 text-3xl">Edit: {p.name}</h1>
      <ProductForm categories={cats ?? []} initial={{
        id: p.id, name: p.name, slug: p.slug, description: p.description, specifications: p.specifications ?? [], price: String(p.price),
        discount_price: p.discount_price == null ? '' : String(p.discount_price), category_id: p.category_id ?? '', stock_quantity: String(p.stock_quantity),
        low_stock_threshold: String(p.low_stock_threshold), is_active: p.is_active, is_featured: p.is_featured, is_new_arrival: p.is_new_arrival,
        images: images.map((i) => ({ url: i.url, alt: i.alt })),
      }} /></div>
  );
}

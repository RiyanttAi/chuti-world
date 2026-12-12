import Link from 'next/link';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { ProductCard } from '@/components/ProductCard';
import type { Product } from '@/types';

export const metadata: Metadata = { title: 'My wishlist', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function WishlistPage() {
  const sb = createClient();
  const { data: wl } = await sb.from('wishlists').select('product_id');
  const ids = (wl ?? []).map((w) => w.product_id);
  const { data } = ids.length
    ? await sb.from('products').select('*, product_images(id,url,alt,sort_order,is_primary), categories(name,slug)').in('id', ids)
    : { data: [] };
  const products = (data ?? []) as unknown as Product[];
  return (
    <div>
      <h1 className="text-3xl">My wishlist</h1>
      {products.length ? <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-3">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        : <div className="card mt-5 p-8 text-center"><p className="text-lg font-bold">Your wishlist is empty</p><p>Tap the heart on any toy to save it here.</p><Link href="/shop" className="btn-coral mt-4">Browse toys</Link></div>}
    </div>
  );
}

'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { CartLine, ProductImage } from '@/types';

export type CartProduct = {
  id: string; slug: string; name: string; price: number; effective_price: number; discount_price: number | null;
  stock_quantity: number; is_active: boolean; is_archived: boolean; product_images: ProductImage[];
};

export function useCartProducts(lines: CartLine[], ready: boolean) {
  const [products, setProducts] = useState<Record<string, CartProduct>>({});
  const [loading, setLoading] = useState(true);
  const key = lines.map((l) => l.product_id).sort().join(',');

  useEffect(() => {
    if (!ready) return;
    const ids = key ? key.split(',') : [];
    if (!ids.length) { setProducts({}); setLoading(false); return; }
    setLoading(true);
    createClient().from('products')
      .select('id,slug,name,price,effective_price,discount_price,stock_quantity,is_active,is_archived,product_images(id,url,alt,sort_order,is_primary)')
      .in('id', ids)
      .then(({ data }) => {
        setProducts(Object.fromEntries(((data ?? []) as unknown as CartProduct[]).map((p) => [p.id, p])));
        setLoading(false);
      });
  }, [key, ready]);

  return { products, loading };
}

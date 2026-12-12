import type { Metadata } from 'next';
import { createAdminClient } from '@/lib/supabase/admin';
import { ProductForm } from '@/components/ProductForm';

export const metadata: Metadata = { title: 'Add product' };

export default async function NewProduct() {
  const { data: cats } = await createAdminClient().from('categories').select('id,name').order('sort_order');
  return (
    <div><h1 className="mb-5 text-3xl">Add product</h1>
      <ProductForm categories={cats ?? []} initial={{ name: '', slug: '', description: '', specifications: [], price: '', discount_price: '', category_id: '', stock_quantity: '0', low_stock_threshold: '5', is_active: true, is_featured: false, is_new_arrival: false, images: [] }} /></div>
  );
}

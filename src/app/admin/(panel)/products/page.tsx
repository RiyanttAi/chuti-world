import Link from 'next/link';
import type { Metadata } from 'next';
import { createAdminClient } from '@/lib/supabase/admin';
import { Flash, Table } from '@/components/AdminUI';
import { ConfirmButton } from '@/components/ConfirmButton';
import { deleteProduct, setProductArchived, toggleProductFlag } from '../../actions';
import { formatINR } from '@/lib/utils';

export const metadata: Metadata = { title: 'Products' };

export default async function ProductsAdmin({ searchParams }: { searchParams: { q?: string; show?: string; ok?: string; error?: string } }) {
  let q = createAdminClient().from('products').select('id,name,slug,price,discount_price,stock_quantity,is_active,is_featured,is_new_arrival,is_archived').order('created_at', { ascending: false });
  if (searchParams.show === 'archived') q = q.eq('is_archived', true); else q = q.eq('is_archived', false);
  if (searchParams.q) q = q.ilike('name', `%${searchParams.q.replace(/[%_\\]/g, '')}%`);
  const { data } = await q;
  const flag = (id: string, field: string, on: boolean, label: string) => (
    <form action={toggleProductFlag}><input type="hidden" name="id" value={id} /><input type="hidden" name="field" value={field} /><input type="hidden" name="value" value={on ? '0' : '1'} />
      <button className={on ? 'badge-sun' : 'badge-muted'} aria-pressed={on} title={`Toggle ${label}`}>{label}</button></form>);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl">Products</h1><Link href="/admin/products/new" className="btn-coral">Add product</Link></div>
      <form className="mt-4 flex flex-wrap gap-2" role="search"><label className="sr-only" htmlFor="q">Search products</label><input id="q" name="q" defaultValue={searchParams.q} placeholder="Search products…" className="input max-w-xs" />
        <select name="show" defaultValue={searchParams.show ?? ''} className="input w-auto" aria-label="Show"><option value="">Active &amp; disabled</option><option value="archived">Archived</option></select><button className="btn-sky">Filter</button></form>
      <div className="mt-4"><Flash ok={searchParams.ok} error={searchParams.error} />
        <Table head={['Product', 'Price', 'Stock', 'Flags', 'Actions']}>
          {(data ?? []).map((p) => (
            <tr key={p.id}>
              <td className="px-3 py-2"><Link href={`/admin/products/${p.id}`} className="font-bold hover:text-sky">{p.name}</Link><br /><span className="text-xs">/{p.slug}</span></td>
              <td className="px-3 py-2">{formatINR(p.discount_price ?? p.price)}{p.discount_price != null && <span className="block text-xs line-through">{formatINR(p.price)}</span>}</td>
              <td className={`px-3 py-2 font-bold ${p.stock_quantity === 0 ? 'text-coral' : ''}`}>{p.stock_quantity}</td>
              <td className="px-3 py-2"><div className="flex flex-wrap gap-1">{flag(p.id, 'is_active', p.is_active, 'Active')}{flag(p.id, 'is_featured', p.is_featured, 'Featured')}{flag(p.id, 'is_new_arrival', p.is_new_arrival, 'New')}</div></td>
              <td className="px-3 py-2"><div className="flex flex-wrap gap-2">
                <Link href={`/admin/products/${p.id}`} className="btn-outline btn-sm">Edit</Link>
                <form action={setProductArchived}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="archived" value={p.is_archived ? '0' : '1'} />
                  <ConfirmButton className="btn-outline btn-sm" message={p.is_archived ? 'Restore this product?' : 'Archive this product? It will be hidden from the store.'}>{p.is_archived ? 'Restore' : 'Archive'}</ConfirmButton></form>
                <form action={deleteProduct}><input type="hidden" name="id" value={p.id} /><ConfirmButton message={`Permanently delete "${p.name}"? Past orders keep their details.`}>Delete</ConfirmButton></form>
              </div></td>
            </tr>))}
          {!data?.length && <tr><td colSpan={5} className="px-3 py-6 text-center">No products found.</td></tr>}
        </Table></div>
    </div>
  );
}

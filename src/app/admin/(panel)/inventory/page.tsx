import type { Metadata } from 'next';
import { createAdminClient } from '@/lib/supabase/admin';
import { Flash, Table } from '@/components/AdminUI';
import { adjustStock } from '../../actions';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Inventory' };

export default async function InventoryAdmin({ searchParams }: { searchParams: { ok?: string; error?: string } }) {
  const db = createAdminClient();
  const [{ data: products }, { data: tx }] = await Promise.all([
    db.from('products').select('id,name,stock_quantity,low_stock_threshold').eq('is_archived', false).order('stock_quantity'),
    db.from('inventory_transactions').select('id,change_qty,reason,note,created_at,products(name)').order('created_at', { ascending: false }).limit(25),
  ]);
  return (
    <div>
      <h1 className="text-3xl">Inventory</h1>
      <div className="mt-4"><Flash ok={searchParams.ok} error={searchParams.error} />
        <Table head={['Product', 'In stock', 'Adjust stock']}>
          {(products ?? []).map((p) => {
            const low = p.stock_quantity <= p.low_stock_threshold;
            return (
              <tr key={p.id}>
                <td className="px-3 py-2 font-bold">{p.name}{low && <span className="badge-sun ml-2">{p.stock_quantity === 0 ? 'Out of stock' : 'Low stock'}</span>}</td>
                <td className="px-3 py-2 text-lg font-extrabold">{p.stock_quantity}</td>
                <td className="px-3 py-2"><form action={adjustStock} className="flex flex-wrap gap-2"><input type="hidden" name="product_id" value={p.id} />
                  <label className="sr-only" htmlFor={`c-${p.id}`}>Change for {p.name}</label><input id={`c-${p.id}`} name="change" type="number" step="1" placeholder="+10 or -2" className="input w-28" required />
                  <label className="sr-only" htmlFor={`n-${p.id}`}>Note</label><input id={`n-${p.id}`} name="note" placeholder="Note (optional)" className="input w-44" maxLength={200} />
                  <button className="btn-sky btn-sm">Apply</button></form></td>
              </tr>);
          })}
        </Table></div>
      <h2 className="mt-8 text-xl">Recent stock movements</h2>
      <div className="mt-2"><Table head={['When', 'Product', 'Change', 'Reason']}>
        {(tx ?? []).map((t) => <tr key={t.id}><td className="px-3 py-2 text-xs">{formatDate(t.created_at)}</td><td className="px-3 py-2">{(t.products as unknown as { name: string } | null)?.name ?? 'Deleted product'}</td><td className="px-3 py-2 font-bold">{t.change_qty > 0 ? `+${t.change_qty}` : t.change_qty}</td><td className="px-3 py-2">{t.reason.replace('_', ' ')}{t.note ? ` – ${t.note}` : ''}</td></tr>)}
        {!tx?.length && <tr><td colSpan={4} className="px-3 py-6 text-center">No stock movements yet.</td></tr>}
      </Table></div>
    </div>
  );
}

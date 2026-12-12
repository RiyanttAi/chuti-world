import Link from 'next/link';
import { createAdminClient } from '@/lib/supabase/admin';
import { Stat } from '@/components/AdminUI';
import { formatINR } from '@/lib/utils';

export default async function Dashboard() {
  const db = createAdminClient();
  const [orders, products, customers, paid, open, delivered, stock] = await Promise.all([
    db.from('orders').select('id', { count: 'exact', head: true }),
    db.from('products').select('id', { count: 'exact', head: true }).eq('is_archived', false),
    db.from('profiles').select('id', { count: 'exact', head: true }),
    db.from('orders').select('total').eq('payment_status', 'paid').not('order_status', 'in', '(cancelled,returned)'),
    db.from('orders').select('id', { count: 'exact', head: true }).in('order_status', ['placed', 'confirmed', 'processing', 'shipped', 'out_for_delivery']),
    db.from('orders').select('id', { count: 'exact', head: true }).eq('order_status', 'delivered'),
    db.from('products').select('id,name,stock_quantity,low_stock_threshold').eq('is_archived', false).order('stock_quantity'),
  ]);
  const revenue = (paid.data ?? []).reduce((n, o) => n + Number(o.total), 0);
  const low = (stock.data ?? []).filter((p) => p.stock_quantity <= p.low_stock_threshold);
  return (
    <div>
      <h1 className="text-3xl">Dashboard</h1>
      <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total orders" value={orders.count ?? 0} /><Stat label="Total products" value={products.count ?? 0} />
        <Stat label="Total customers" value={customers.count ?? 0} /><Stat label="Revenue (paid orders)" value={formatINR(revenue)} />
        <Stat label="Open orders" value={open.count ?? 0} /><Stat label="Delivered orders" value={delivered.count ?? 0} />
        <Stat label="Low-stock products" value={low.length} warn={low.length > 0} />
      </div>
      <section className="card mt-6 p-5" aria-labelledby="low">
        <h2 id="low" className="text-xl">Low-stock products</h2>
        {low.length ? <ul className="mt-3 divide-y divide-line">{low.map((p) => <li key={p.id} className="flex justify-between py-2"><Link href={`/admin/products/${p.id}`} className="font-bold hover:text-sky">{p.name}</Link><span className={p.stock_quantity === 0 ? 'font-extrabold text-coral' : 'font-bold'}>{p.stock_quantity === 0 ? 'Out of stock' : `${p.stock_quantity} left`}</span></li>)}</ul>
          : <p className="mt-2">All products are well stocked.</p>}
        <Link href="/admin/inventory" className="btn-sky btn-sm mt-4">Manage inventory</Link>
      </section>
    </div>
  );
}

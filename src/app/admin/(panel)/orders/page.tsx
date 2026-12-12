import Link from 'next/link';
import type { Metadata } from 'next';
import { createAdminClient } from '@/lib/supabase/admin';
import { Table } from '@/components/AdminUI';
import { formatDate, formatINR, STATUS_LABELS } from '@/lib/utils';

export const metadata: Metadata = { title: 'Orders' };
const PAGE = 20;

export default async function OrdersAdmin({ searchParams: s }: { searchParams: { q?: string; status?: string; method?: string; pay?: string; page?: string } }) {
  const page = Math.max(1, Number(s.page) || 1);
  let q = createAdminClient().from('orders')
    .select('id,order_number,customer_name,customer_phone,total,payment_method,payment_status,order_status,cod_collection_status,created_at,order_items(product_name,quantity)', { count: 'exact' })
    .order('created_at', { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1);
  const term = s.q?.replace(/[,()%*\\]/g, ' ').trim();
  if (term) q = q.or(`order_number.ilike.%${term}%,customer_name.ilike.%${term}%,customer_phone.ilike.%${term}%`);
  if (s.status) q = q.eq('order_status', s.status as never);
  if (s.method === 'cod' || s.method === 'razorpay') q = q.eq('payment_method', s.method);
  if (s.pay) q = q.eq('payment_status', s.pay as never);
  const { data, count } = await q;
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE));
  const link = (p: number) => `/admin/orders?${new URLSearchParams({ ...(Object.fromEntries(Object.entries(s).filter(([, v]) => v)) as Record<string, string>), page: String(p) })}`;
  return (
    <div>
      <h1 className="text-3xl">Orders</h1>
      <form className="card mt-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5" role="search">
        <div className="lg:col-span-2"><label className="label" htmlFor="q">Search</label><input id="q" name="q" defaultValue={s.q} placeholder="Order no., name or phone" className="input" /></div>
        <div><label className="label" htmlFor="st">Order status</label><select id="st" name="status" defaultValue={s.status ?? ''} className="input"><option value="">All</option>{Object.entries(STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <div><label className="label" htmlFor="m">Payment method</label><select id="m" name="method" defaultValue={s.method ?? ''} className="input"><option value="">All</option><option value="cod">Cash on Delivery</option><option value="razorpay">Online</option></select></div>
        <div><label className="label" htmlFor="pay">Payment status</label><select id="pay" name="pay" defaultValue={s.pay ?? ''} className="input"><option value="">All</option><option value="pending">Pending</option><option value="paid">Paid</option><option value="failed">Failed</option><option value="refunded">Refunded</option></select></div>
        <div className="sm:col-span-2 lg:col-span-5"><button className="btn-sky">Apply</button> <Link href="/admin/orders" className="btn-outline">Clear</Link></div>
      </form>
      <div className="mt-4"><Table head={['Order', 'Customer', 'Products', 'Total', 'Payment', 'Status', 'Date']}>
        {(data ?? []).map((o) => (
          <tr key={o.id}>
            <td className="px-3 py-2"><Link href={`/admin/orders/${o.id}`} className="font-bold text-sky hover:underline">{o.order_number}</Link></td>
            <td className="px-3 py-2">{o.customer_name}<br /><a className="text-xs hover:underline" href={`tel:${o.customer_phone}`}>{o.customer_phone}</a></td>
            <td className="px-3 py-2">{o.order_items?.map((i, k) => <span key={k} className="block">{i.product_name} × {i.quantity}</span>)}</td>
            <td className="px-3 py-2 font-bold">{formatINR(o.total)}</td>
            <td className="px-3 py-2">{o.payment_method === 'cod' ? 'COD' : 'Online'}<br /><span className="text-xs">{o.payment_status}{o.payment_method === 'cod' ? ` · ${o.cod_collection_status.replace('_', ' ')}` : ''}</span></td>
            <td className="px-3 py-2"><span className="badge-muted">{STATUS_LABELS[o.order_status as keyof typeof STATUS_LABELS]}</span></td>
            <td className="px-3 py-2 text-xs">{formatDate(o.created_at)}</td>
          </tr>))}
        {!data?.length && <tr><td colSpan={7} className="px-3 py-6 text-center">No orders found.</td></tr>}
      </Table></div>
      {pages > 1 && <nav aria-label="Pagination" className="mt-4 flex items-center justify-center gap-3">{page > 1 && <Link className="btn-outline btn-sm" href={link(page - 1)}>Previous</Link>}<span>Page {page} of {pages}</span>{page < pages && <Link className="btn-outline btn-sm" href={link(page + 1)}>Next</Link>}</nav>}
    </div>
  );
}

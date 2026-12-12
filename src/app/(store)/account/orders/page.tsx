import Link from 'next/link';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { formatDate, formatINR, STATUS_LABELS } from '@/lib/utils';
import type { Order } from '@/types';

export const metadata: Metadata = { title: 'My orders', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const { data } = await createClient().from('orders').select('id,order_number,total,order_status,payment_status,payment_method,created_at').order('created_at', { ascending: false });
  const orders = (data ?? []) as unknown as Order[];
  return (
    <div>
      <h1 className="text-3xl">My orders</h1>
      {orders.length === 0 ? (
        <div className="card mt-5 p-8 text-center"><p className="text-lg font-bold">No orders yet</p><Link href="/shop" className="btn-coral mt-4">Start shopping</Link></div>
      ) : (
        <ul className="mt-5 space-y-3">
          {orders.map((o) => (
            <li key={o.id}><Link href={`/account/orders/${o.id}`} className="card flex flex-wrap items-center justify-between gap-3 p-4 hover:border-sky">
              <span><strong>{o.order_number}</strong><br /><span className="text-sm">{formatDate(o.created_at)}</span></span>
              <span className="badge-muted">{STATUS_LABELS[o.order_status]}</span>
              <span className="text-sm">{o.payment_method === 'cod' ? 'Cash on Delivery' : 'Online'} · {o.payment_status === 'paid' ? 'Paid' : o.payment_status}</span>
              <span className="text-lg font-extrabold">{formatINR(o.total)}</span>
            </Link></li>
          ))}
        </ul>
      )}
    </div>
  );
}

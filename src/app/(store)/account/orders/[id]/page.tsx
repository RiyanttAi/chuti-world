import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Check } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { PayNowButton } from '@/components/PayNowButton';
import { FLOW, formatDate, formatINR, STATUS_LABELS } from '@/lib/utils';
import type { Order } from '@/types';

export const metadata: Metadata = { title: 'Order details', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function OrderDetail({ params }: { params: { id: string } }) {
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const { data } = await createClient().from('orders').select('*, order_items(*)').eq('id', params.id).maybeSingle();
  if (!data) notFound();
  const o = data as unknown as Order;
  const idx = FLOW.indexOf(o.order_status);
  const ended = o.order_status === 'cancelled' || o.order_status === 'returned';
  return (
    <div>
      <Link href="/account/orders" className="font-bold text-sky hover:underline">← All orders</Link>
      <h1 className="mt-2 text-3xl">Order {o.order_number}</h1>
      <p>Placed {formatDate(o.created_at)}</p>

      <section className="card mt-5 p-5" aria-labelledby="track">
        <h2 id="track" className="text-xl">Order tracking</h2>
        {ended ? <p className="mt-3 font-bold">This order is {STATUS_LABELS[o.order_status].toLowerCase()}.</p>
          : o.order_status === 'pending_payment' ? <div className="mt-3"><p className="font-semibold">Awaiting payment.</p>{o.payment_method === 'razorpay' && <div className="mt-3"><PayNowButton orderId={o.id} /></div>}</div>
          : (
            <ol className="mt-4 grid gap-3 sm:grid-cols-6">
              {FLOW.map((s, i) => (
                <li key={s} className="flex items-center gap-2 sm:flex-col sm:text-center">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-full font-bold ${i <= idx ? 'bg-sky text-white' : 'bg-line'}`}>{i <= idx ? <Check size={16} aria-hidden /> : i + 1}</span>
                  <span className={`text-sm ${i === idx ? 'font-extrabold' : ''}`}>{STATUS_LABELS[s]}{i === idx && <span className="sr-only"> (current)</span>}</span>
                </li>))}
            </ol>)}
      </section>

      <section className="card mt-5 p-5">
        <ul className="divide-y divide-line">{o.order_items?.map((i) => <li key={i.id} className="flex justify-between gap-3 py-2"><span>{i.product_name} × {i.quantity}</span><span className="font-bold">{formatINR(i.line_total)}</span></li>)}</ul>
        <dl className="mt-3 space-y-1 border-t border-line pt-3">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatINR(o.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{o.shipping_charge === 0 ? 'Free' : formatINR(o.shipping_charge)}</dd></div>
          {o.discount_amount > 0 && <div className="flex justify-between"><dt>Discount</dt><dd>− {formatINR(o.discount_amount)}</dd></div>}
          <div className="flex justify-between text-lg font-extrabold"><dt>Total</dt><dd>{formatINR(o.total)}</dd></div>
        </dl>
        <p className="mt-3 text-sm"><strong>Payment:</strong> {o.payment_method === 'cod' ? 'Cash on Delivery' : 'Online'} – {o.payment_status === 'paid' ? 'Paid' : o.payment_status}</p>
        <p className="mt-1 text-sm"><strong>Delivering to:</strong> {o.shipping_address.full_name}, {o.shipping_address.line1}, {o.shipping_address.area}, {o.shipping_address.city}, {o.shipping_address.state} – {o.shipping_address.pincode}</p>
      </section>
    </div>
  );
}

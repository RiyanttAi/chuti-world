import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { CheckCircle2, Clock } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getSettings } from '@/lib/data';
import { PayNowButton } from '@/components/PayNowButton';
import { formatDate, formatINR, STATUS_LABELS } from '@/lib/utils';
import type { Order } from '@/types';

export const metadata: Metadata = { title: 'Order confirmation', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function Confirmation({ params, searchParams }: { params: { id: string }; searchParams: { status?: string; payment?: string } }) {
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const { data } = await createClient().from('orders').select('*, order_items(*)').eq('id', params.id).maybeSingle();
  if (!data) notFound();
  const o = data as unknown as Order; const settings = await getSettings();
  const paid = o.payment_status === 'paid'; const awaiting = o.order_status === 'pending_payment';
  const cancelled = o.order_status === 'cancelled';
  return (
    <div className="container-x max-w-3xl py-10">
      <div className="text-center">
        {awaiting || cancelled ? <Clock className="mx-auto text-sun" size={56} aria-hidden /> : <CheckCircle2 className="mx-auto text-sky" size={56} aria-hidden />}
        <h1 className="mt-3 text-3xl">{cancelled ? 'This order was cancelled' : awaiting ? 'Order saved – payment pending' : 'Thank you! Your order is placed'}</h1>
        <p className="mt-1 text-lg">Order number <strong>{o.order_number}</strong></p>
      </div>
      {awaiting && (
        <div className="card mt-6 p-5">
          {searchParams.status === 'pending'
            ? <p className="font-semibold">We have not received confirmation of your payment yet. This page will show Paid once Razorpay confirms it. If money was deducted, it is safe – contact us with your order number if this does not update.</p>
            : <p className="font-semibold">{searchParams.payment === 'unavailable' ? 'Online payment could not be started. ' : ''}Your order is reserved but not paid. Complete the payment to confirm it.</p>}
          {o.payment_method === 'razorpay' && <div className="mt-4"><PayNowButton orderId={o.id} /></div>}
        </div>
      )}
      <section className="card mt-6 p-5">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div><dt className="text-sm font-bold">Placed on</dt><dd>{formatDate(o.created_at)}</dd></div>
          <div><dt className="text-sm font-bold">Order status</dt><dd>{STATUS_LABELS[o.order_status]}</dd></div>
          <div><dt className="text-sm font-bold">Payment method</dt><dd>{o.payment_method === 'cod' ? 'Cash on Delivery' : 'Online (Razorpay)'}</dd></div>
          <div><dt className="text-sm font-bold">Payment status</dt><dd>{paid ? 'Paid' : o.payment_status === 'refunded' ? 'Refunded' : o.payment_method === 'cod' ? 'Pending – pay on delivery' : 'Pending'}</dd></div>
          {settings.estimated_delivery_text && <div className="sm:col-span-2"><dt className="text-sm font-bold">Estimated delivery</dt><dd>{settings.estimated_delivery_text}</dd></div>}
          <div className="sm:col-span-2"><dt className="text-sm font-bold">Delivering to</dt><dd>{o.shipping_address.full_name}, {o.shipping_address.line1}, {o.shipping_address.area}, {o.shipping_address.city}, {o.shipping_address.state} – {o.shipping_address.pincode}</dd></div>
        </dl>
        <ul className="mt-5 divide-y divide-line border-t border-line">
          {o.order_items?.map((i) => <li key={i.id} className="flex justify-between gap-3 py-2"><span>{i.product_name} × {i.quantity}</span><span className="font-bold">{formatINR(i.line_total)}</span></li>)}
        </ul>
        <dl className="mt-3 space-y-1 border-t border-line pt-3">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatINR(o.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{o.shipping_charge === 0 ? 'Free' : formatINR(o.shipping_charge)}</dd></div>
          {o.discount_amount > 0 && <div className="flex justify-between"><dt>Discount {o.coupon_code && `(${o.coupon_code})`}</dt><dd>− {formatINR(o.discount_amount)}</dd></div>}
          <div className="flex justify-between text-lg font-extrabold"><dt>Total</dt><dd>{formatINR(o.total)}</dd></div>
        </dl>
      </section>
      <div className="mt-6 flex flex-wrap justify-center gap-3"><Link href="/account/orders" className="btn-coral">View my orders</Link><Link href="/shop" className="btn-outline">Continue shopping</Link></div>
    </div>
  );
}

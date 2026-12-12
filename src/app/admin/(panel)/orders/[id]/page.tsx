import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { createAdminClient } from '@/lib/supabase/admin';
import { Flash } from '@/components/AdminUI';
import { ConfirmButton } from '@/components/ConfirmButton';
import { markCodCollected, markRefunded, updateOrderStatus } from '../../../actions';
import { formatDate, formatINR, STATUS_LABELS } from '@/lib/utils';
import type { Order } from '@/types';

export const metadata: Metadata = { title: 'Order' };

export default async function OrderAdmin({ params, searchParams }: { params: { id: string }; searchParams: { ok?: string; error?: string } }) {
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const db = createAdminClient();
  const { data } = await db.from('orders').select('*, order_items(*)').eq('id', params.id).maybeSingle();
  if (!data) notFound();
  const o = data as unknown as Order;
  const { data: pay } = await db.from('payments').select('razorpay_order_id,razorpay_payment_id,status,failure_reason').eq('order_id', o.id);
  const locked = o.order_status === 'cancelled'; const unpaid = o.order_status === 'pending_payment';
  const options = (unpaid ? ['cancelled'] : ['placed', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned']) as (keyof typeof STATUS_LABELS)[];
  const refundNeeded = pay?.some((p) => p.failure_reason === 'DUPLICATE_PAYMENT_REFUND_REQUIRED') || (locked && o.payment_status === 'paid');
  return (
    <div>
      <Link href="/admin/orders" className="font-bold text-sky hover:underline">← All orders</Link>
      <h1 className="mt-2 text-3xl">Order {o.order_number}</h1><p>{formatDate(o.created_at)}</p>
      <div className="mt-4"><Flash ok={searchParams.ok} error={searchParams.error} /></div>
      {refundNeeded && <p role="alert" className="alert-error mb-4">This order has a paid amount that needs refunding (cancelled order or duplicate payment). Refund it in the Razorpay dashboard, then mark it refunded below.</p>}
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <h2 className="text-xl">Items</h2>
          <ul className="mt-2 divide-y divide-line">{o.order_items?.map((i) => <li key={i.id} className="flex justify-between gap-3 py-2"><span>{i.product_name} × {i.quantity} <span className="text-sm">({formatINR(i.unit_price)} each)</span></span><span className="font-bold">{formatINR(i.line_total)}</span></li>)}</ul>
          <dl className="mt-3 space-y-1 border-t border-line pt-3">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatINR(o.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd>{formatINR(o.shipping_charge)}</dd></div>
            {o.discount_amount > 0 && <div className="flex justify-between"><dt>Discount {o.coupon_code && `(${o.coupon_code})`}</dt><dd>− {formatINR(o.discount_amount)}</dd></div>}
            <div className="flex justify-between text-lg font-extrabold"><dt>Total</dt><dd>{formatINR(o.total)}</dd></div>
          </dl>
          <h2 className="mt-6 text-xl">Customer &amp; delivery</h2>
          <p className="mt-1">{o.customer_name} · <a className="font-bold hover:underline" href={`tel:${o.customer_phone}`}>{o.customer_phone}</a> · <a className="font-bold hover:underline" href={`mailto:${o.customer_email}`}>{o.customer_email}</a></p>
          <address className="mt-1 not-italic">{o.shipping_address.line1}, {o.shipping_address.area}, {o.shipping_address.city}, {o.shipping_address.state} – {o.shipping_address.pincode}</address>
          {o.delivery_instructions && <p className="mt-2"><strong>Instructions:</strong> {o.delivery_instructions}</p>}
        </section>
        <aside className="space-y-4">
          <section className="card p-5">
            <h2 className="text-xl">Order status</h2><p className="mt-1"><span className="badge-muted">{STATUS_LABELS[o.order_status]}</span></p>
            {locked ? <p className="mt-3 text-sm">Cancelled orders cannot be changed.</p> : (
              <form action={updateOrderStatus} className="mt-3 space-y-2"><input type="hidden" name="id" value={o.id} />
                <label className="label" htmlFor="status">Change to</label>
                <select id="status" name="status" className="input" defaultValue={unpaid ? 'cancelled' : o.order_status}>{options.map((k) => <option key={k} value={k}>{STATUS_LABELS[k]}</option>)}</select>
                <ConfirmButton className="btn-coral w-full" message="Update this order's status? Cancelling restores stock and cannot be undone.">Update status</ConfirmButton></form>)}
            {unpaid && <p className="mt-2 text-sm">Awaiting online payment – it moves to Placed automatically once payment is verified.</p>}
          </section>
          <section className="card p-5">
            <h2 className="text-xl">Payment</h2>
            <p className="mt-1">{o.payment_method === 'cod' ? 'Cash on Delivery' : 'Online (Razorpay)'} · <strong>{o.payment_status}</strong></p>
            {o.payment_method === 'cod' && <p className="text-sm">Collection: <strong>{o.cod_collection_status.replace('_', ' ')}</strong></p>}
            {pay?.map((p, i) => <p key={i} className="mt-1 break-all text-xs">{p.status}: {p.razorpay_payment_id ?? p.razorpay_order_id}</p>)}
            {o.payment_method === 'cod' && o.cod_collection_status === 'pending' && !locked && (
              <form action={markCodCollected} className="mt-3"><input type="hidden" name="id" value={o.id} /><ConfirmButton className="btn-sky w-full" message="Confirm the cash has been collected?">Mark COD collected</ConfirmButton></form>)}
            {o.payment_status === 'paid' && (
              <form action={markRefunded} className="mt-3"><input type="hidden" name="id" value={o.id} /><ConfirmButton className="btn-outline w-full" message="Mark this order as refunded? This only records it – issue the refund separately.">Mark refunded</ConfirmButton></form>)}
          </section>
        </aside>
      </div>
    </div>
  );
}

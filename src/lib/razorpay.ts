import 'server-only';
import Razorpay from 'razorpay';
import crypto from 'node:crypto';
import { createAdminClient } from '@/lib/supabase/admin';

export function getRazorpay() {
  const key_id = process.env.RAZORPAY_KEY_ID; const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) throw new Error('RAZORPAY_NOT_CONFIGURED');
  return new Razorpay({ key_id, key_secret });
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a); const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string) {
  const secret = process.env.RAZORPAY_KEY_SECRET; if (!secret) return false;
  return safeEqual(crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex'), signature);
}

export function verifyWebhookSignature(rawBody: string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET; if (!secret || !signature) return false;
  return safeEqual(crypto.createHmac('sha256', secret).update(rawBody).digest('hex'), signature);
}

/** Creates (or reuses) the Razorpay order for an unpaid online order. Amount always comes from the DB. */
export async function ensureRazorpayOrder(orderId: string, userId: string) {
  const db = createAdminClient();
  const { data: order } = await db.from('orders')
    .select('id,user_id,order_number,total,payment_method,payment_status,order_status,customer_name,customer_email,customer_phone')
    .eq('id', orderId).maybeSingle();
  if (!order || order.user_id !== userId) throw new Error('ORDER_NOT_FOUND');
  if (order.payment_method !== 'razorpay' || order.payment_status !== 'pending' || order.order_status !== 'pending_payment') throw new Error('ORDER_NOT_PAYABLE');

  const amount = Math.round(Number(order.total) * 100);
  let { data: pay } = await db.from('payments').select('razorpay_order_id,amount_paise').eq('order_id', orderId).eq('status', 'created').maybeSingle();
  if (!pay) {
    const rz = await getRazorpay().orders.create({ amount, currency: 'INR', receipt: order.order_number, notes: { order_id: order.id } });
    const ins = await db.from('payments').insert({ order_id: orderId, razorpay_order_id: rz.id, amount_paise: amount }).select('razorpay_order_id,amount_paise').single();
    if (ins.error) {
      const again = await db.from('payments').select('razorpay_order_id,amount_paise').eq('order_id', orderId).eq('status', 'created').maybeSingle();
      if (!again.data) throw new Error('PAYMENT_CREATE_FAILED');
      pay = again.data;
    } else pay = ins.data;
  }
  return {
    keyId: process.env.RAZORPAY_KEY_ID!, razorpayOrderId: pay!.razorpay_order_id as string, amount: Number(pay!.amount_paise),
    currency: 'INR', orderId: order.id as string, orderNumber: order.order_number as string,
    prefill: { name: order.customer_name as string, email: order.customer_email as string, contact: order.customer_phone as string },
  };
}

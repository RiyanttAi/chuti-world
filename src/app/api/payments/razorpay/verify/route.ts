import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { getRazorpay, verifyPaymentSignature } from '@/lib/razorpay';

export const dynamic = 'force-dynamic';
const schema = z.object({
  razorpay_order_id: z.string().regex(/^[A-Za-z0-9_]+$/).max(64),
  razorpay_payment_id: z.string().regex(/^[A-Za-z0-9_]+$/).max(64),
  razorpay_signature: z.string().regex(/^[a-f0-9]+$/i).max(128),
});

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  const b = schema.safeParse(await req.json().catch(() => null));
  if (!b.success) return NextResponse.json({ error: 'Invalid payment details.' }, { status: 400 });
  const { razorpay_order_id: rzOrder, razorpay_payment_id: rzPay, razorpay_signature: sig } = b.data;

  const db = createAdminClient();
  const { data: pay } = await db.from('payments').select('order_id,amount_paise,orders!inner(user_id)').eq('razorpay_order_id', rzOrder).maybeSingle();
  const owner = (pay?.orders as unknown as { user_id: string } | null)?.user_id;
  if (!pay || owner !== user.id) return NextResponse.json({ error: 'Payment not found.' }, { status: 404 });

  // 1) cryptographic signature check
  if (!verifyPaymentSignature(rzOrder, rzPay, sig)) return NextResponse.json({ error: 'Payment signature could not be verified.' }, { status: 400 });

  // 2) confirm with Razorpay that this payment belongs to this order, for this amount, and is captured
  try {
    const rz = await getRazorpay().payments.fetch(rzPay);
    if (rz.order_id !== rzOrder || Number(rz.amount) !== Number(pay.amount_paise)) return NextResponse.json({ error: 'Payment details do not match this order.' }, { status: 400 });
    if (rz.status !== 'captured') return NextResponse.json({ status: 'pending', orderId: pay.order_id }, { status: 202 }); // webhook will finish
  } catch {
    return NextResponse.json({ status: 'pending', orderId: pay.order_id }, { status: 202 });
  }

  const { error } = await db.rpc('mark_payment_paid', {
    p_razorpay_order_id: rzOrder, p_razorpay_payment_id: rzPay, p_signature: sig, p_amount_paise: Number(pay.amount_paise), p_raw: null,
  });
  if (error) return NextResponse.json({ error: 'Could not confirm the payment. If money was deducted, contact us with your order number.' }, { status: 500 });
  return NextResponse.json({ status: 'paid', orderId: pay.order_id });
}

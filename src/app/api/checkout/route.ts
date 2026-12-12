import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { checkoutSchema, firstError } from '@/lib/validation';
import { ensureRazorpayOrder } from '@/lib/razorpay';
import { friendlyError } from '@/lib/errors';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Please log in to place an order.' }, { status: 401 });

  const parsed = checkoutSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const d = parsed.data;

  // merge duplicate lines
  const merged = new Map<string, number>();
  d.items.forEach((i) => merged.set(i.product_id, Math.min(99, (merged.get(i.product_id) ?? 0) + i.quantity)));
  const items = [...merged].map(([product_id, quantity]) => ({ product_id, quantity }));

  const db = createAdminClient();
  const { data: orderId, error } = await db.rpc('place_order', {
    p_user_id: user.id, p_customer_name: d.customer_name, p_customer_phone: d.customer_phone, p_customer_email: d.customer_email,
    p_address: { full_name: d.customer_name, phone: d.customer_phone, ...d.address },
    p_instructions: d.instructions, p_method: d.payment_method, p_coupon_code: d.coupon || null,
    p_items: items, p_idempotency_key: d.idempotency_key,
  });
  if (error || !orderId) return NextResponse.json({ error: friendlyError(error?.message ?? '') }, { status: 400 });

  await db.from('cart_items').delete().eq('user_id', user.id);

  if (d.payment_method === 'cod') return NextResponse.json({ orderId });
  try {
    return NextResponse.json({ orderId, razorpay: await ensureRazorpayOrder(orderId, user.id) });
  } catch (e) {
    // order exists and is awaiting payment; the customer can retry from the order page
    return NextResponse.json({ orderId, paymentError: friendlyError(e instanceof Error ? e.message : '') });
  }
}

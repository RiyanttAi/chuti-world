import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyWebhookSignature } from '@/lib/razorpay';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

type Entity = { id: string; order_id: string; amount: number; status: string; error_description?: string };

export async function POST(req: Request) {
  const raw = await req.text();                       // signature is over the RAW body
  if (!verifyWebhookSignature(raw, req.headers.get('x-razorpay-signature') ?? '')) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }
  let event: { event: string; payload?: { payment?: { entity?: Entity } } };
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: 'Bad payload' }, { status: 400 }); }

  const p = event.payload?.payment?.entity;
  const db = createAdminClient();

  if ((event.event === 'payment.captured' || event.event === 'order.paid') && p?.order_id && p.status === 'captured') {
    const { error } = await db.rpc('mark_payment_paid', {
      p_razorpay_order_id: p.order_id, p_razorpay_payment_id: p.id, p_signature: null, p_amount_paise: p.amount, p_raw: event as never,
    });
    // unknown order ids are ignored (200) so Razorpay does not retry forever; real failures return 500 to trigger a retry
    if (error && !error.message.includes('PAYMENT_NOT_FOUND')) return NextResponse.json({ error: 'processing failed' }, { status: 500 });
  } else if (event.event === 'payment.failed' && p?.order_id) {
    await db.from('payments').update({ failure_reason: p.error_description ?? 'payment failed' }).eq('razorpay_order_id', p.order_id).eq('status', 'created');
  }
  return NextResponse.json({ ok: true });
}

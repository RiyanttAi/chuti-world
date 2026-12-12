import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getUser } from '@/lib/auth';
import { ensureRazorpayOrder } from '@/lib/razorpay';
import { friendlyError } from '@/lib/errors';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  const body = z.object({ orderId: z.string().uuid() }).safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  try {
    return NextResponse.json({ razorpay: await ensureRazorpayOrder(body.data.orderId, user.id) });
  } catch (e) {
    return NextResponse.json({ error: friendlyError(e instanceof Error ? e.message : '') }, { status: 400 });
  }
}

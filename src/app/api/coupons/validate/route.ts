import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getUser } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { friendlyError } from '@/lib/errors';

export const dynamic = 'force-dynamic';
const schema = z.object({
  code: z.string().trim().min(1).max(30),
  items: z.array(z.object({ product_id: z.string().uuid(), quantity: z.number().int().min(1).max(99) })).min(1).max(50),
});

export async function POST(req: Request) {
  if (!(await getUser())) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  const b = schema.safeParse(await req.json().catch(() => null));
  if (!b.success) return NextResponse.json({ error: 'Enter a coupon code.' }, { status: 400 });
  const db = createAdminClient();
  const { data: prods } = await db.from('products').select('id,effective_price').in('id', b.data.items.map((i) => i.product_id));
  const price = new Map((prods ?? []).map((p) => [p.id, Number(p.effective_price)]));
  const subtotal = b.data.items.reduce((n, i) => n + (price.get(i.product_id) ?? 0) * i.quantity, 0);
  const { data, error } = await db.rpc('resolve_coupon', { p_code: b.data.code, p_subtotal: subtotal });
  if (error || !data?.[0]) return NextResponse.json({ error: friendlyError(error?.message ?? 'COUPON_INVALID') }, { status: 400 });
  return NextResponse.json({ code: data[0].code, discount: Number(data[0].discount) });
}

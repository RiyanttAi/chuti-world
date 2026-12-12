import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { createAdminClient } from '@/lib/supabase/admin';
import { Table } from '@/components/AdminUI';
import { formatDate, formatINR, STATUS_LABELS } from '@/lib/utils';

export const metadata: Metadata = { title: 'Customer' };

export default async function CustomerAdmin({ params }: { params: { id: string } }) {
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const db = createAdminClient();
  const [{ data: c }, { data: addresses }, { data: orders }] = await Promise.all([
    db.from('profiles').select('*').eq('id', params.id).maybeSingle(),
    db.from('addresses').select('*').eq('user_id', params.id),
    db.from('orders').select('id,order_number,total,order_status,created_at').eq('user_id', params.id).order('created_at', { ascending: false }),
  ]);
  if (!c) notFound();
  return (
    <div>
      <Link href="/admin/customers" className="font-bold text-sky hover:underline">← All customers</Link>
      <h1 className="mt-2 text-3xl">{c.full_name ?? 'Customer'}</h1>
      <p>{c.phone && <a className="font-bold hover:underline" href={`tel:${c.phone}`}>{c.phone}</a>} · <a className="font-bold hover:underline" href={`mailto:${c.email}`}>{c.email}</a></p>
      <h2 className="mt-6 text-xl">Saved addresses</h2>
      <ul className="mt-2 grid gap-3 sm:grid-cols-2">{(addresses ?? []).map((a) => <li key={a.id} className="card p-4"><address className="not-italic">{a.full_name}<br />{a.line1}, {a.area}<br />{a.city}, {a.state} – {a.pincode}<br />{a.phone}</address></li>)}{!addresses?.length && <li>No saved addresses.</li>}</ul>
      <h2 className="mt-6 text-xl">Order history</h2>
      <div className="mt-2"><Table head={['Order', 'Date', 'Status', 'Total']}>
        {(orders ?? []).map((o) => <tr key={o.id}><td className="px-3 py-2"><Link href={`/admin/orders/${o.id}`} className="font-bold text-sky hover:underline">{o.order_number}</Link></td><td className="px-3 py-2 text-xs">{formatDate(o.created_at)}</td><td className="px-3 py-2">{STATUS_LABELS[o.order_status as keyof typeof STATUS_LABELS]}</td><td className="px-3 py-2 font-bold">{formatINR(o.total)}</td></tr>)}
        {!orders?.length && <tr><td colSpan={4} className="px-3 py-6 text-center">No orders yet.</td></tr>}
      </Table></div>
    </div>
  );
}

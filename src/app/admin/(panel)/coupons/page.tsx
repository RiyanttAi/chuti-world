import type { Metadata } from 'next';
import { createAdminClient } from '@/lib/supabase/admin';
import { Flash, Table } from '@/components/AdminUI';
import { ConfirmButton } from '@/components/ConfirmButton';
import { deleteCoupon, saveCoupon, toggleCoupon } from '../../actions';
import { formatDate, formatINR } from '@/lib/utils';

export const metadata: Metadata = { title: 'Coupons' };

export default async function CouponsAdmin({ searchParams }: { searchParams: { ok?: string; error?: string } }) {
  const { data } = await createAdminClient().from('coupons').select('*').order('created_at', { ascending: false });
  return (
    <div>
      <h1 className="text-3xl">Coupons</h1>
      <div className="mt-4"><Flash ok={searchParams.ok} error={searchParams.error} /></div>
      <form action={saveCoupon} className="card grid gap-3 p-5 sm:grid-cols-3">
        <h2 className="text-xl sm:col-span-3">New coupon</h2>
        <div><label className="label" htmlFor="code">Code</label><input id="code" name="code" className="input uppercase" required /></div>
        <div><label className="label" htmlFor="type">Type</label><select id="type" name="discount_type" className="input"><option value="percent">Percentage (%)</option><option value="fixed">Fixed amount (₹)</option></select></div>
        <div><label className="label" htmlFor="val">Value</label><input id="val" name="value" type="number" min="0.01" step="0.01" className="input" required /></div>
        <div><label className="label" htmlFor="min">Minimum order (₹)</label><input id="min" name="min_order_amount" type="number" min="0" step="0.01" defaultValue="0" className="input" /></div>
        <div><label className="label" htmlFor="max">Max uses (optional)</label><input id="max" name="max_uses" type="number" min="1" step="1" className="input" /></div>
        <div><label className="label" htmlFor="exp">Expires (optional)</label><input id="exp" name="expires_at" type="datetime-local" className="input" /></div>
        <div className="sm:col-span-3"><button className="btn-coral">Create coupon</button></div>
      </form>
      <div className="mt-6"><Table head={['Code', 'Discount', 'Min order', 'Expires', 'Status', '']}>
        {(data ?? []).map((c) => (
          <tr key={c.id}>
            <td className="px-3 py-2 font-bold">{c.code}</td><td className="px-3 py-2">{c.discount_type === 'percent' ? `${c.value}%` : formatINR(c.value)}</td>
            <td className="px-3 py-2">{formatINR(c.min_order_amount)}</td><td className="px-3 py-2 text-xs">{c.expires_at ? formatDate(c.expires_at) : 'Never'}</td>
            <td className="px-3 py-2"><form action={toggleCoupon}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="value" value={c.is_active ? '0' : '1'} /><button className={c.is_active ? 'badge-sun' : 'badge-muted'}>{c.is_active ? 'Enabled' : 'Disabled'}</button></form></td>
            <td className="px-3 py-2"><form action={deleteCoupon}><input type="hidden" name="id" value={c.id} /><ConfirmButton message={`Delete coupon ${c.code}?`}>Delete</ConfirmButton></form></td>
          </tr>))}
        {!data?.length && <tr><td colSpan={6} className="px-3 py-6 text-center">No coupons yet.</td></tr>}
      </Table></div>
    </div>
  );
}

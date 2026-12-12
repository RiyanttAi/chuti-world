import type { Metadata } from 'next';
import { createAdminClient } from '@/lib/supabase/admin';
import { Flash } from '@/components/AdminUI';
import { parseSettings } from '@/lib/pricing';
import { savePolicy, saveSettings } from '../../actions';
import { POLICY_SLUGS, POLICY_TITLES } from '@/config/business';

export const metadata: Metadata = { title: 'Settings' };

export default async function SettingsAdmin({ searchParams }: { searchParams: { ok?: string; error?: string } }) {
  const { data } = await createAdminClient().from('store_settings').select('key,value');
  const s = parseSettings(data ?? []);
  const policy = (slug: string) => ((data ?? []).find((r) => r.key === `policy_${slug}`)?.value as { body?: string } | undefined)?.body ?? '';
  return (
    <div>
      <h1 className="text-3xl">Settings</h1>
      <div className="mt-4"><Flash ok={searchParams.ok} error={searchParams.error} /></div>
      <form action={saveSettings} className="card grid gap-4 p-5 sm:grid-cols-2">
        <h2 className="text-xl sm:col-span-2">Shipping &amp; checkout</h2>
        <div><label className="label" htmlFor="sc">Shipping charge (₹)</label><input id="sc" name="shipping_charge" type="number" min="0" step="0.01" defaultValue={s.shipping_charge} className="input" /></div>
        <div><label className="label" htmlFor="fs">Free shipping above (₹, blank = never)</label><input id="fs" name="free_shipping_threshold" type="number" min="0" step="0.01" defaultValue={s.free_shipping_threshold ?? ''} className="input" /></div>
        <div><label className="label" htmlFor="mo">Minimum order amount (₹)</label><input id="mo" name="min_order_amount" type="number" min="0" step="0.01" defaultValue={s.min_order_amount} className="input" /></div>
        <label className="flex items-center gap-2 self-end font-semibold"><input type="checkbox" name="cod_enabled" defaultChecked={s.cod_enabled} />Cash on Delivery available</label>
        <div className="sm:col-span-2"><label className="label" htmlFor="da">Delivery areas (comma or line separated; blank = not shown)</label><textarea id="da" name="delivery_areas" rows={2} defaultValue={s.delivery_areas.join(', ')} className="input" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="ed">Estimated delivery text (shown on confirmation only if set)</label><input id="ed" name="estimated_delivery_text" defaultValue={s.estimated_delivery_text ?? ''} className="input" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="an">Announcement bar text</label><input id="an" name="announcement" defaultValue={s.announcement ?? ''} className="input" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="te">Customer testimonials – genuine ones only, one per line: Name | Review</label><textarea id="te" name="testimonials" rows={3} defaultValue={s.testimonials.map((t) => `${t.name} | ${t.text}`).join('\n')} className="input" /></div>
        <div className="sm:col-span-2"><button className="btn-coral">Save settings</button></div>
      </form>

      <h2 className="mt-8 text-2xl">Policies</h2><p>Shown on the website and linked at checkout. Plain text only.</p>
      <div className="mt-3 space-y-4">
        {POLICY_SLUGS.map((slug) => (
          <form key={slug} action={savePolicy} className="card p-5"><input type="hidden" name="slug" value={slug} />
            <label className="label" htmlFor={`p-${slug}`}>{POLICY_TITLES[slug]}</label><textarea id={`p-${slug}`} name="body" rows={5} defaultValue={policy(slug)} className="input" />
            <button className="btn-sky btn-sm mt-3">Save</button></form>))}
      </div>
    </div>
  );
}

'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/components/StoreProvider';
import { useCartProducts } from '@/hooks/useCartProducts';
import { calcShipping, type StoreSettings } from '@/lib/pricing';
import { checkoutSchema, firstError } from '@/lib/validation';
import { payWithRazorpay } from '@/lib/razorpayClient';
import { formatINR } from '@/lib/utils';
import { POLICY_SLUGS, POLICY_TITLES } from '@/config/business';

type Saved = { id: string; full_name: string; phone: string; line1: string; area: string; city: string; state: string; pincode: string };

export function CheckoutForm({ settings, addresses, defaults }: { settings: StoreSettings; addresses: Saved[]; defaults: { name: string; phone: string; email: string } }) {
  const router = useRouter();
  const { lines, ready, clear } = useStore();
  const { products, loading } = useCartProducts(lines, ready);
  const idem = useRef(crypto.randomUUID());
  const [f, setF] = useState({ name: defaults.name, phone: defaults.phone, email: defaults.email, line1: '', area: '', city: '', state: '', pincode: '', instructions: '' });
  const [method, setMethod] = useState<'razorpay' | 'cod'>(settings.cod_enabled ? 'cod' : 'razorpay');
  const [coupon, setCoupon] = useState(''); const [applied, setApplied] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [agree, setAgree] = useState(false); const [error, setError] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  if (!ready || loading) return <div className="skeleton mt-6 h-96" />;
  const rows = lines.map((l) => ({ l, p: products[l.product_id] })).filter((r) => r.p && r.p.is_active && !r.p.is_archived);
  if (!rows.length) return <div className="card mt-6 p-8 text-center"><p className="text-lg font-bold">Your cart is empty</p><Link href="/shop" className="btn-coral mt-4">Shop now</Link></div>;

  const subtotal = rows.reduce((n, r) => n + r.p.effective_price * r.l.quantity, 0);
  const shipping = calcShipping(subtotal, settings);
  const discount = applied ? Math.min(applied.discount, subtotal) : 0;
  const total = subtotal + shipping - discount;
  const items = rows.map((r) => ({ product_id: r.l.product_id, quantity: r.l.quantity }));

  async function applyCoupon() {
    setCouponMsg(null);
    const r = await fetch('/api/coupons/validate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: coupon, items }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setApplied(null); setCouponMsg(j.error ?? 'Could not apply coupon.'); } else { setApplied(j); setCouponMsg(`Coupon ${j.code} applied.`); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    const parsed = checkoutSchema.safeParse({
      customer_name: f.name, customer_phone: f.phone, customer_email: f.email,
      address: { line1: f.line1, area: f.area, city: f.city, state: f.state, pincode: f.pincode },
      instructions: f.instructions, payment_method: method, coupon: applied?.code ?? '', idempotency_key: idem.current, items,
    });
    if (!parsed.success) return setError(firstError(parsed.error));
    if (!agree) return setError('Please accept the policies and terms to continue.');
    if (subtotal < settings.min_order_amount) return setError(`The minimum order amount is ${formatINR(settings.min_order_amount)}.`);
    setBusy(true);
    try {
      const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(parsed.data) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setError(j.error ?? 'Could not place the order.'); setBusy(false); return; }
      clear();
      if (method === 'cod') return router.push(`/order-confirmation/${j.orderId}`);
      if (!j.razorpay) return router.push(`/order-confirmation/${j.orderId}?payment=unavailable`);
      const res = await payWithRazorpay(j.razorpay);
      router.push(`/order-confirmation/${j.orderId}${res === 'pending' ? '?status=pending' : ''}`);
    } catch { setError('Network problem. Please check your connection and try again.'); setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-3" noValidate>
      <div className="space-y-6 lg:col-span-2">
        <section className="card space-y-4 p-5" aria-labelledby="h-contact">
          <h2 id="h-contact" className="text-xl">Contact and delivery</h2>
          {addresses.length > 0 && (
            <div><label className="label" htmlFor="saved">Use a saved address</label>
              <select id="saved" className="input" defaultValue="" onChange={(e) => {
                const a = addresses.find((x) => x.id === e.target.value); if (!a) return;
                setF((s) => ({ ...s, name: a.full_name, phone: a.phone, line1: a.line1, area: a.area, city: a.city, state: a.state, pincode: a.pincode }));
              }}><option value="">Select…</option>{addresses.map((a) => <option key={a.id} value={a.id}>{a.full_name} – {a.line1}, {a.city}</option>)}</select></div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="name">Full name</label><input id="name" className="input" autoComplete="name" value={f.name} onChange={set('name')} required /></div>
            <div><label className="label" htmlFor="phone">Mobile number</label><input id="phone" className="input" inputMode="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} required /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="input" autoComplete="email" value={f.email} onChange={set('email')} required /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="line1">House number / street</label><input id="line1" className="input" autoComplete="address-line1" value={f.line1} onChange={set('line1')} required /></div>
            <div><label className="label" htmlFor="area">Area</label><input id="area" className="input" autoComplete="address-line2" value={f.area} onChange={set('area')} required /></div>
            <div><label className="label" htmlFor="city">City</label><input id="city" className="input" autoComplete="address-level2" value={f.city} onChange={set('city')} required /></div>
            <div><label className="label" htmlFor="state">State</label><input id="state" className="input" autoComplete="address-level1" value={f.state} onChange={set('state')} required /></div>
            <div><label className="label" htmlFor="pin">PIN code</label><input id="pin" className="input" inputMode="numeric" autoComplete="postal-code" maxLength={6} value={f.pincode} onChange={set('pincode')} required /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="ins">Delivery instructions (optional)</label><textarea id="ins" rows={2} maxLength={500} className="input" value={f.instructions} onChange={set('instructions')} /></div>
          </div>
          {settings.delivery_areas.length > 0 && <p className="text-sm"><strong>Delivery areas:</strong> {settings.delivery_areas.join(', ')}</p>}
        </section>

        <section className="card p-5" aria-labelledby="h-pay">
          <h2 id="h-pay" className="text-xl">Payment method</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className={`flex cursor-pointer gap-3 rounded-xl border-2 p-4 ${method === 'razorpay' ? 'border-sky bg-sky/5' : 'border-line'}`}>
              <input type="radio" name="pm" checked={method === 'razorpay'} onChange={() => setMethod('razorpay')} /><span><strong>Pay online</strong><br /><span className="text-sm">UPI, cards, netbanking via Razorpay</span></span></label>
            {settings.cod_enabled && (
              <label className={`flex cursor-pointer gap-3 rounded-xl border-2 p-4 ${method === 'cod' ? 'border-sky bg-sky/5' : 'border-line'}`}>
                <input type="radio" name="pm" checked={method === 'cod'} onChange={() => setMethod('cod')} /><span><strong>Cash on Delivery</strong><br /><span className="text-sm">Pay when your order arrives</span></span></label>)}
          </div>
        </section>
      </div>

      <aside className="card h-fit space-y-4 p-5">
        <h2 className="text-xl">Your order</h2>
        <ul className="divide-y divide-line">
          {rows.map(({ l, p }) => <li key={p.id} className="flex justify-between gap-3 py-2"><span>{p.name} × {l.quantity}</span><span className="font-bold">{formatINR(p.effective_price * l.quantity)}</span></li>)}
        </ul>
        <div>
          <label className="label" htmlFor="coupon">Coupon code</label>
          <div className="flex gap-2"><input id="coupon" className="input uppercase" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
            <button type="button" className="btn-outline" disabled={!coupon.trim()} onClick={applyCoupon}>Apply</button></div>
          {couponMsg && <p className="mt-1 text-sm font-semibold" role="status">{couponMsg}</p>}
        </div>
        <dl className="space-y-1">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatINR(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{shipping === 0 ? 'Free' : formatINR(shipping)}</dd></div>
          {discount > 0 && <div className="flex justify-between"><dt>Discount</dt><dd>− {formatINR(discount)}</dd></div>}
          <div className="flex justify-between border-t border-line pt-2 text-lg font-extrabold"><dt>Total</dt><dd>{formatINR(total)}</dd></div>
        </dl>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <span>I have read the {POLICY_SLUGS.map((s, i) => <span key={s}>{i > 0 && ', '}<Link href={`/policies/${s}`} target="_blank" className="font-bold underline">{POLICY_TITLES[s]}</Link></span>)}.</span></label>
        {error && <p role="alert" className="alert-error">{error}</p>}
        <button className="btn-coral w-full py-3 text-lg" disabled={busy}>{busy ? 'Please wait…' : method === 'cod' ? 'Place order' : `Pay ${formatINR(total)}`}</button>
      </aside>
    </form>
  );
}

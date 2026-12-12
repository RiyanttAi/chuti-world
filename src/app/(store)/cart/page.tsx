'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { useCartProducts } from '@/hooks/useCartProducts';
import { createClient } from '@/lib/supabase/client';
import { DEFAULT_SETTINGS, calcShipping, parseSettings, type StoreSettings } from '@/lib/pricing';
import { formatINR, primaryImage } from '@/lib/utils';

export default function CartPage() {
  const { lines, ready, setQty, remove } = useStore();
  const { products, loading } = useCartProducts(lines, ready);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [confirm, setConfirm] = useState<string | null>(null);

  useEffect(() => { createClient().from('store_settings').select('key,value').then(({ data }) => setSettings(parseSettings(data ?? []))); }, []);

  if (!ready || loading) return <div className="container-x py-8"><div className="skeleton h-10 w-40" /><div className="skeleton mt-6 h-32" /><div className="skeleton mt-3 h-32" /></div>;

  const rows = lines.map((l) => ({ line: l, p: products[l.product_id] })).filter((r) => r.p && r.p.is_active && !r.p.is_archived);
  if (!rows.length) {
    return (
      <div className="container-x py-16 text-center">
        <ShoppingBag className="mx-auto text-sky" size={56} aria-hidden />
        <h1 className="mt-4 text-3xl">Your cart is empty</h1><p className="mt-2">Find a toy you love and add it to your cart.</p>
        <Link href="/shop" className="btn-coral mt-6">Shop now</Link>
      </div>
    );
  }
  const subtotal = rows.reduce((n, r) => n + r.p.effective_price * r.line.quantity, 0);
  const savings = rows.reduce((n, r) => n + (r.p.price - r.p.effective_price) * r.line.quantity, 0);
  const shipping = calcShipping(subtotal, settings);
  const total = subtotal + shipping;
  const belowMin = subtotal < settings.min_order_amount;
  const hasProblem = rows.some((r) => r.p.stock_quantity < r.line.quantity);

  return (
    <div className="container-x py-8">
      <h1 className="text-3xl">Your cart</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <ul className="space-y-3 lg:col-span-2">
          {rows.map(({ line, p }) => {
            const img = primaryImage(p); const short = p.stock_quantity < line.quantity;
            return (
              <li key={p.id} className="card flex gap-4 p-3">
                <Link href={`/product/${p.slug}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-sky/10">
                  {img && <Image src={img.url} alt={img.alt || p.name} fill sizes="96px" className="object-cover" />}
                </Link>
                <div className="flex-1">
                  <Link href={`/product/${p.slug}`} className="font-bold hover:text-sky">{p.name}</Link>
                  <p>{formatINR(p.effective_price)} each</p>
                  {short && <p className="text-sm font-bold text-coral">{p.stock_quantity > 0 ? `Only ${p.stock_quantity} available` : 'Out of stock'} – please adjust</p>}
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <div className="flex items-center rounded-full border border-line">
                      <button className="p-2" aria-label={`Decrease quantity of ${p.name}`} onClick={() => setQty(p.id, line.quantity - 1 || 1)}><Minus size={16} aria-hidden /></button>
                      <span className="w-8 text-center font-extrabold">{line.quantity}</span>
                      <button className="p-2" aria-label={`Increase quantity of ${p.name}`} disabled={line.quantity >= p.stock_quantity} onClick={() => setQty(p.id, line.quantity + 1)}><Plus size={16} aria-hidden /></button>
                    </div>
                    {confirm === p.id ? (
                      <span className="flex items-center gap-2 text-sm font-semibold">Remove this toy?
                        <button className="btn-danger btn-sm" onClick={() => { remove(p.id); setConfirm(null); }}>Yes, remove</button>
                        <button className="btn-outline btn-sm" onClick={() => setConfirm(null)}>Keep</button></span>
                    ) : (
                      <button className="inline-flex items-center gap-1 text-sm font-bold hover:text-coral" onClick={() => setConfirm(p.id)}><Trash2 size={16} aria-hidden />Remove</button>
                    )}
                    <span className="ml-auto text-lg font-extrabold">{formatINR(p.effective_price * line.quantity)}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <aside className="card h-fit p-5">
          <h2 className="text-xl">Order summary</h2>
          <dl className="mt-3 space-y-2">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-bold">{formatINR(subtotal)}</dd></div>
            {savings > 0 && <div className="flex justify-between"><dt>Sale savings included</dt><dd className="font-bold">{formatINR(savings)}</dd></div>}
            <div className="flex justify-between"><dt>Shipping</dt><dd className="font-bold">{shipping === 0 ? 'Free' : formatINR(shipping)}</dd></div>
            <div className="flex justify-between border-t border-line pt-2 text-lg"><dt className="font-bold">Total</dt><dd className="font-extrabold">{formatINR(total)}</dd></div>
          </dl>
          <p className="mt-1 text-sm">Coupon codes can be applied at checkout.</p>
          {belowMin && <p className="alert-error mt-3">Minimum order amount is {formatINR(settings.min_order_amount)}.</p>}
          {hasProblem && <p className="alert-error mt-3">Some items exceed available stock.</p>}
          {belowMin || hasProblem ? <button className="btn-coral mt-4 w-full" disabled>Proceed to checkout</button> : <Link href="/checkout" className="btn-coral mt-4 w-full">Proceed to checkout</Link>}
          <Link href="/shop" className="btn-outline mt-2 w-full">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}

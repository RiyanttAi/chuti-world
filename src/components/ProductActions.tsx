'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Minus, Plus, ShoppingCart, Zap } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';

export function ProductActions({ productId, stock }: { productId: string; stock: number }) {
  const { add } = useStore();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  if (stock <= 0) return <button className="btn-outline" disabled>Out of stock</button>;
  const max = Math.min(stock, 99);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="font-bold" id="qty-label">Quantity</span>
        <div className="flex items-center rounded-full border border-line bg-white" role="group" aria-labelledby="qty-label">
          <button type="button" className="p-2.5" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus size={18} aria-hidden /></button>
          <output className="w-10 text-center font-extrabold" aria-live="polite">{qty}</output>
          <button type="button" className="p-2.5" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(max, q + 1))}><Plus size={18} aria-hidden /></button>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn-coral" onClick={() => { add(productId, qty, stock); setAdded(true); setTimeout(() => setAdded(false), 1500); }}>
          {added ? <Check size={18} aria-hidden /> : <ShoppingCart size={18} aria-hidden />}<span aria-live="polite">{added ? 'Added to cart' : 'Add to cart'}</span>
        </button>
        <button type="button" className="btn-coral" onClick={() => { add(productId, qty, stock); router.push('/checkout'); }}><Zap size={18} aria-hidden />Buy now</button>
      </div>
    </div>
  );
}

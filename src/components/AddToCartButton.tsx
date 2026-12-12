'use client';
import { useState } from 'react';
import { Check, ShoppingCart } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';

export function AddToCartButton({ productId, stock, className = '' }: { productId: string; stock: number; className?: string }) {
  const { add, lines } = useStore();
  const [done, setDone] = useState(false);
  const inCart = lines.find((l) => l.product_id === productId)?.quantity ?? 0;
  const maxed = inCart >= stock;
  if (stock <= 0) return <button className={`btn-outline ${className}`} disabled>Out of stock</button>;
  return (
    <button
      type="button" disabled={maxed} className={`btn-coral ${className}`}
      onClick={() => { add(productId, 1, stock); setDone(true); setTimeout(() => setDone(false), 1500); }}
    >
      {done ? <Check size={18} aria-hidden /> : <ShoppingCart size={18} aria-hidden />}
      <span aria-live="polite">{maxed ? 'Max in cart' : done ? 'Added' : 'Add to cart'}</span>
    </button>
  );
}

import Link from 'next/link';
import { ProductImage } from '@/components/ProductImage';
import { AddToCartButton } from '@/components/AddToCartButton';
import { WishlistButton } from '@/components/WishlistButton';
import { formatINR } from '@/lib/utils';
import type { Product } from '@/types';

export function ProductCard({ product: p, priority = false }: { product: Product; priority?: boolean }) {
  const inStock = p.stock_quantity > 0;
  return (
    <article className="card flex flex-col p-3">
      <div className="relative">
        <Link href={`/product/${p.slug}`} aria-label={`View ${p.name}`}><ProductImage product={p} priority={priority} /></Link>
        <div className="absolute left-2 top-2 flex gap-1">
          {p.discount_price != null && <span className="badge-sun">Sale</span>}
          {p.is_new_arrival && <span className="badge-sun">New</span>}
        </div>
        <div className="absolute right-2 top-2"><WishlistButton productId={p.id} /></div>
      </div>
      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        <h3 className="line-clamp-2 text-base leading-snug"><Link href={`/product/${p.slug}`} className="hover:text-sky">{p.name}</Link></h3>
        <p className="mt-1 flex items-baseline gap-2">
          <span className="text-lg font-extrabold">{formatINR(p.effective_price)}</span>
          {p.discount_price != null && <span className="text-sm text-navy/70 line-through">{formatINR(p.price)}</span>}
        </p>
        <p className={`text-sm font-semibold ${inStock ? '' : 'text-coral'}`}>{inStock ? 'In stock' : 'Out of stock'}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <AddToCartButton productId={p.id} stock={p.stock_quantity} className="btn-sm" />
          <Link href={`/product/${p.slug}`} className="btn-outline btn-sm">View</Link>
        </div>
      </div>
    </article>
  );
}

export function ProductGridSkeleton({ n = 8 }: { n?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-hidden>
      {Array.from({ length: n }).map((_, i) => <div key={i} className="skeleton aspect-[3/4]" />)}
    </div>
  );
}

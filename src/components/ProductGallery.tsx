'use client';
import Image from 'next/image';
import { useState } from 'react';
import { ToyBrick } from 'lucide-react';
import type { ProductImage } from '@/types';

export function ProductGallery({ name, images }: { name: string; images: ProductImage[] }) {
  const [i, setI] = useState(0);
  if (!images.length) {
    return <div className="flex aspect-square items-center justify-center rounded-3xl bg-gradient-to-br from-sky/15 to-sun/30 text-sky"><ToyBrick size={64} aria-hidden /><span className="sr-only">Product image coming soon</span></div>;
  }
  const cur = images[Math.min(i, images.length - 1)];
  return (
    <div>
      <div className="card relative aspect-square overflow-hidden"><Image src={cur.url} alt={cur.alt || name} fill priority sizes="(min-width:768px) 50vw, 100vw" className="object-contain" /></div>
      {images.length > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto" aria-label="Product images">
          {images.map((im, idx) => (
            <li key={im.id}><button type="button" onClick={() => setI(idx)} aria-label={`Show image ${idx + 1}`} aria-current={idx === i}
              className={`relative block h-16 w-16 overflow-hidden rounded-xl border-2 ${idx === i ? 'border-sky' : 'border-line'}`}>
              <Image src={im.url} alt="" fill sizes="64px" className="object-cover" /></button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

import Image from 'next/image';
import { ToyBrick } from 'lucide-react';
import { primaryImage } from '@/lib/utils';
import type { ProductImage as Img } from '@/types';

export function ProductImage({ product, sizes = '(min-width:1024px) 25vw, 50vw', priority = false }: {
  product: { name: string; product_images?: Img[] | null }; sizes?: string; priority?: boolean;
}) {
  const img = primaryImage(product);
  return (
    <div className="relative aspect-square overflow-hidden rounded-2xl bg-sky/10">
      {img ? (
        <Image src={img.url} alt={img.alt || product.name} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky/15 to-sun/30 text-sky">
          <ToyBrick size={44} aria-hidden="true" /><span className="sr-only">Product image coming soon</span>
        </div>
      )}
    </div>
  );
}

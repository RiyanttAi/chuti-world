import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getProductBySlug, getRelated } from '@/lib/data';
import { ProductCard } from '@/components/ProductCard';
import { ProductGallery } from '@/components/ProductGallery';
import { ProductActions } from '@/components/ProductActions';
import { WishlistButton } from '@/components/WishlistButton';
import { formatINR, primaryImage } from '@/lib/utils';
import { SITE_URL } from '@/config/business';

export const revalidate = 60;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getProductBySlug(params.slug);
  if (!p) return { title: 'Toy not found' };
  const desc = p.description?.slice(0, 160) || `Buy ${p.name} at CHUTI WORLD for ${formatINR(p.effective_price)}.`;
  const img = primaryImage(p)?.url;
  return {
    title: p.name, description: desc, alternates: { canonical: `/product/${p.slug}` },
    openGraph: { title: p.name, description: desc, type: 'website', url: `/product/${p.slug}`, images: img ? [img] : ['/logo.png'] },
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const p = await getProductBySlug(params.slug);
  if (!p) notFound();
  const related = await getRelated(p);
  const inStock = p.stock_quantity > 0;
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name,
    ...(p.description ? { description: p.description } : {}),
    image: p.product_images.map((i) => i.url),
    offers: { '@type': 'Offer', priceCurrency: 'INR', price: p.effective_price, url: `${SITE_URL}/product/${p.slug}`,
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
  };
  return (
    <div className="container-x py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <nav aria-label="Breadcrumb" className="mb-4 text-sm font-semibold"><Link href="/shop" className="hover:text-sky">Shop</Link> / <span>{p.name}</span></nav>
      <div className="grid gap-8 md:grid-cols-2">
        <ProductGallery name={p.name} images={[...p.product_images].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)} />
        <div>
          <div className="flex gap-2">{p.discount_price != null && <span className="badge-sun">Sale</span>}{p.is_new_arrival && <span className="badge-sun">New arrival</span>}</div>
          <h1 className="mt-2 text-3xl">{p.name}</h1>
          <p className="mt-3 flex items-baseline gap-3"><span className="text-3xl font-extrabold">{formatINR(p.effective_price)}</span>
            {p.discount_price != null && <span className="text-lg text-navy/70 line-through">{formatINR(p.price)}</span>}</p>
          <p className={`mt-1 font-bold ${inStock ? '' : 'text-coral'}`}>{inStock ? `In stock${p.stock_quantity <= p.low_stock_threshold ? ` – only ${p.stock_quantity} left` : ''}` : 'Out of stock'}</p>
          <div className="mt-5"><ProductActions productId={p.id} stock={p.stock_quantity} /></div>
          <div className="mt-3"><WishlistButton productId={p.id} label /></div>
          {p.description && <div className="mt-8"><h2 className="text-xl">About this toy</h2><p className="mt-2 whitespace-pre-line">{p.description}</p></div>}
          {p.specifications.length > 0 && (
            <div className="mt-8"><h2 className="text-xl">Specifications</h2>
              <dl className="card mt-2 divide-y divide-line">{p.specifications.map((s, i) => <div key={i} className="grid grid-cols-3 gap-3 px-4 py-2.5"><dt className="font-bold">{s.label}</dt><dd className="col-span-2">{s.value}</dd></div>)}</dl></div>
          )}
        </div>
      </div>
      {related.length > 0 && <section className="mt-14"><h2 className="mb-5 text-2xl">You may also like</h2><div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{related.map((r) => <ProductCard key={r.id} product={r} />)}</div></section>}
    </div>
  );
}

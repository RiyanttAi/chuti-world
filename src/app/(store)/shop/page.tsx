import Link from 'next/link';
import type { Metadata } from 'next';
import { ProductCard } from '@/components/ProductCard';
import { getCategories, listProducts } from '@/lib/data';

export const metadata: Metadata = { title: 'Shop toys', description: 'Browse all toys at CHUTI WORLD.' };
type SP = { q?: string; category?: string; sort?: string; availability?: string; page?: string };

export default async function ShopPage({ searchParams }: { searchParams: SP }) {
  const page = Math.max(1, Number(searchParams.page) || 1);
  const [{ products, count, pageSize }, categories] = await Promise.all([
    listProducts({ q: searchParams.q?.slice(0, 80), category: searchParams.category, sort: searchParams.sort, availability: searchParams.availability, page }),
    getCategories(),
  ]);
  const pages = Math.max(1, Math.ceil(count / pageSize));
  const href = (p: number) => {
    const u = new URLSearchParams(Object.entries(searchParams).filter(([k, v]) => v && k !== 'page') as [string, string][]);
    u.set('page', String(p)); return `/shop?${u}`;
  };
  return (
    <div className="container-x py-8">
      <h1 className="text-3xl">Shop toys</h1>
      <form className="card mt-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5" role="search">
        <div className="lg:col-span-2"><label className="label" htmlFor="q">Search</label><input id="q" name="q" defaultValue={searchParams.q} className="input" placeholder="Search toys…" /></div>
        <div><label className="label" htmlFor="category">Category</label>
          <select id="category" name="category" defaultValue={searchParams.category ?? ''} className="input"><option value="">All categories</option>{categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</select></div>
        <div><label className="label" htmlFor="availability">Availability</label>
          <select id="availability" name="availability" defaultValue={searchParams.availability ?? ''} className="input"><option value="">All</option><option value="in-stock">In stock</option></select></div>
        <div><label className="label" htmlFor="sort">Sort by</label>
          <select id="sort" name="sort" defaultValue={searchParams.sort ?? 'newest'} className="input"><option value="newest">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="name">Name</option></select></div>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-5"><button className="btn-sky">Apply filters</button><Link href="/shop" className="btn-outline">Clear</Link></div>
      </form>

      <p className="mt-5 font-semibold" aria-live="polite">{count} {count === 1 ? 'toy' : 'toys'} found</p>
      {products.length ? (
        <div className="mt-3 grid grid-cols-2 gap-4 lg:grid-cols-4">{products.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}</div>
      ) : (
        <div className="card mt-3 p-8 text-center"><p className="text-lg font-bold">No toys match your search</p><p className="mt-1">Try a different word or clear the filters.</p><Link href="/shop" className="btn-sky mt-4">Show all toys</Link></div>
      )}
      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-3">
          {page > 1 && <Link className="btn-outline" href={href(page - 1)}>Previous</Link>}
          <span className="font-semibold">Page {page} of {pages}</span>
          {page < pages && <Link className="btn-outline" href={href(page + 1)}>Next</Link>}
        </nav>
      )}
    </div>
  );
}

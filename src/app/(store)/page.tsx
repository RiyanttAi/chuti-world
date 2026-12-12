import Link from 'next/link';
import { ArrowRight, CreditCard, MapPin, PackageSearch, Smartphone } from 'lucide-react';
import { HeroCarousel } from '@/components/Herocarousel';
import { HomeMarquees } from '@/components/Homemarquees';
import { GetInTouch } from '@/components/Getintouch';
import { ProductCard } from '@/components/ProductCard';
import { ContactDetails } from '@/components/Footer';
import { getBestSellers, getCategories, getSettings, listProducts } from '@/lib/data';
import { BUSINESS } from '@/config/business';

export const revalidate = 60;

function Section({ title, href, children }: { title: string; href?: string; children: React.ReactNode }) {
  return (
    <section className="container-x mt-14">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 className="text-2xl sm:text-3xl">{title}</h2>
        {href && (
          <Link href={href} className="inline-flex items-center gap-1 font-bold text-sky hover:underline">
            View all <ArrowRight size={16} aria-hidden />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

const Grid = ({ children }: { children: React.ReactNode }) => (
  <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{children}</div>
);

export default async function HomePage() {
  const [featured, latest, newArrivals, best, categories, settings] = await Promise.all([
    listProducts({ featured: true, limit: 4 }),
    listProducts({ limit: 4 }),
    listProducts({ newArrival: true, limit: 4 }),
    getBestSellers(),
    getCategories(),
    getSettings(),
  ]);
  const featuredList = featured.products.length ? featured.products : latest.products;

  return (
    <>
      {/* Hero carousel (replaces the old blue hero) */}
      <HeroCarousel />

      {/* Moving strips: Why we love Chuti World + Available for ages */}
      <HomeMarquees />

      <Section title="Featured toys" href="/shop">
        {featuredList.length ? (
          <Grid>
            {featuredList.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 2} />
            ))}
          </Grid>
        ) : (
          <p className="card p-6">Toys are being added. Please check back soon.</p>
        )}
      </Section>

      {categories.length > 0 && (
        <section className="container-x mt-14">
          <div className="rounded-3xl bg-sky/10 p-6 sm:p-8">
            <h2 className="mb-5 text-2xl sm:text-3xl">Shop by category</h2>
            <div className="flex flex-wrap gap-3">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/shop?category=${c.slug}`}
                  className="btn bg-white text-navy shadow-soft hover:text-sky"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {best.length > 0 && (
        <Section title="Best sellers" href="/shop">
          <Grid>
            {best.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </Grid>
        </Section>
      )}

      {newArrivals.products.length > 0 && (
        <Section title="New arrivals" href="/shop?sort=newest">
          <Grid>
            {newArrivals.products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </Grid>
        </Section>
      )}

      <Section title="Why choose Chuti World">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [Smartphone, 'Easy online ordering', 'Browse, add to cart and check out from your phone.'],
            [CreditCard, 'Pay your way', 'Pay online with Razorpay, or choose Cash on Delivery.'],
            [PackageSearch, 'Track your orders', 'See every order and its status in your account.'],
            [MapPin, 'Based in Madurai', 'A local toy store you can reach by phone or email.'],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof Smartphone;
            return (
              <div key={t as string} className="card p-5">
                <I className="text-sky" size={28} aria-hidden />
                <h3 className="mt-3 text-lg">{t as string}</h3>
                <p className="mt-1">{d as string}</p>
              </div>
            );
          })}
        </div>
      </Section>

      {settings.testimonials.length > 0 && (
        <Section title="What our customers say">
          <div className="grid gap-4 md:grid-cols-3">
            {settings.testimonials.map((t, i) => (
              <figure key={i} className="card p-5">
                <blockquote>“{t.text}”</blockquote>
                <figcaption className="mt-3 font-bold">{t.name}</figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}

            <GetInTouch />
    </>
  );
}
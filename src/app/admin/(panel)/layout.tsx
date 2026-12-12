import Link from 'next/link';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { Logo } from '@/components/Logo';
import { adminLogout } from '../actions';

export const metadata: Metadata = { title: { default: 'Admin', template: '%s | CHUTI WORLD Admin' }, robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

const NAV = [['/admin', 'Dashboard'], ['/admin/orders', 'Orders'], ['/admin/products', 'Products'], ['/admin/categories', 'Categories'], ['/admin/inventory', 'Inventory'], ['/admin/customers', 'Customers'], ['/admin/coupons', 'Coupons'], ['/admin/settings', 'Settings']];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin(); // server-side authorization for every admin page
  return (
    <div className="min-h-screen">
      <header className="bg-sky">
        <div className="container-x flex flex-wrap items-center gap-x-5 gap-y-2 py-2">
          <div className="rounded-xl bg-cream px-2 py-1"><Logo width={64} /></div>
          <span className="text-lg font-extrabold text-white">Admin</span>
          <nav aria-label="Admin" className="flex flex-1 flex-wrap gap-x-4 gap-y-1">{NAV.map(([h, l]) => <Link key={h} href={h} className="text-base font-bold text-white hover:underline">{l}</Link>)}</nav>
          <Link href="/" className="font-bold text-white hover:underline">View store</Link>
          <form action={adminLogout}><button className="btn bg-white px-3 py-1 text-sm text-navy">Sign out</button></form>
        </div>
      </header>
      <main id="main" className="container-x py-6">{children}</main>
    </div>
  );
}

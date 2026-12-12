import Link from 'next/link';
import { logout } from './actions';

const LINKS = [['/account', 'Profile'], ['/account/orders', 'My orders'], ['/account/addresses', 'Saved addresses'], ['/account/wishlist', 'Wishlist']];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-x grid gap-6 py-8 md:grid-cols-4">
      <nav aria-label="Account" className="card h-fit p-3">
        <ul className="space-y-1">{LINKS.map(([h, l]) => <li key={h}><Link href={h} className="block rounded-xl px-3 py-2 font-bold hover:bg-sky/10">{l}</Link></li>)}</ul>
        <form action={logout} className="mt-2 border-t border-line pt-2"><button className="w-full rounded-xl px-3 py-2 text-left font-bold hover:bg-coral/10">Log out</button></form>
      </nav>
      <div className="md:col-span-3">{children}</div>
    </div>
  );
}

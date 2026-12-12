import Link from 'next/link';
export default function NotFound() {
  return <div className="container-x py-20 text-center"><h1 className="text-4xl">Page not found</h1><p className="mt-2">We could not find what you were looking for.</p><Link href="/shop" className="btn-coral mt-6">Browse toys</Link></div>;
}

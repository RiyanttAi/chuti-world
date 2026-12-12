import Link from 'next/link';
import type { Metadata } from 'next';
import { AuthForm } from '@/components/AuthForm';
import { safeNext } from '@/lib/utils';

export const metadata: Metadata = { title: 'Log in', robots: { index: false } };

export default function LoginPage({ searchParams }: { searchParams: { next?: string; error?: string } }) {
  const next = safeNext(searchParams.next);
  return (
    <div className="container-x max-w-md py-12">
      <h1 className="text-3xl">Log in</h1>
      {searchParams.error === 'link' && <p className="alert-error mt-4">That link has expired or is invalid. Please try again.</p>}
      <div className="card mt-5 p-5"><AuthForm mode="login" next={next} /></div>
      <p className="mt-4 text-center">New here? <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-bold text-sky underline">Create an account</Link> · <Link href="/forgot-password" className="font-bold text-sky underline">Forgot password?</Link></p>
    </div>
  );
}

import Link from 'next/link';
import type { Metadata } from 'next';
import { AuthForm } from '@/components/AuthForm';
import { safeNext } from '@/lib/utils';

export const metadata: Metadata = { title: 'Create account', robots: { index: false } };

export default function RegisterPage({ searchParams }: { searchParams: { next?: string } }) {
  const next = safeNext(searchParams.next);
  return (
    <div className="container-x max-w-md py-12">
      <h1 className="text-3xl">Create your account</h1>
      <div className="card mt-5 p-5"><AuthForm mode="register" next={next} /></div>
      <p className="mt-4 text-center">Already have an account? <Link href="/login" className="font-bold text-sky underline">Log in</Link></p>
    </div>
  );
}

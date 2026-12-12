import type { Metadata } from 'next';
import { Logo } from '@/components/Logo';
import { AdminLoginForm } from '@/components/AdminLoginForm';

export const metadata: Metadata = { title: 'Admin sign in', robots: { index: false, follow: false } };

export default function AdminLogin({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <div className="mx-auto max-w-sm px-4 py-14">
      <div className="flex justify-center"><Logo width={130} /></div>
      <h1 className="mt-4 text-center text-2xl">Admin sign in</h1>
      {searchParams.error === 'forbidden' && <p role="alert" className="alert-error mt-4">This account does not have admin access.</p>}
      <div className="card mt-5 p-5"><AdminLoginForm /></div>
    </div>
  );
}

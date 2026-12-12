import type { Metadata } from 'next';
import { AuthForm } from '@/components/AuthForm';
export const metadata: Metadata = { title: 'Forgot password', robots: { index: false } };
export default function Page() {
  return <div className="container-x max-w-md py-12"><h1 className="text-3xl">Forgot your password?</h1><p className="mt-2">Enter your email and we will send you a reset link.</p><div className="card mt-5 p-5"><AuthForm mode="forgot" next="/account" /></div></div>;
}

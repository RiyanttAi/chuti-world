import type { Metadata } from 'next';
import { AuthForm } from '@/components/AuthForm';
export const metadata: Metadata = { title: 'Reset password', robots: { index: false } };
export default function Page() {
  return <div className="container-x max-w-md py-12"><h1 className="text-3xl">Choose a new password</h1><div className="card mt-5 p-5"><AuthForm mode="reset" next="/account" /></div></div>;
}

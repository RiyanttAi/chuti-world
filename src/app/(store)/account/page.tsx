import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { updateProfile } from './actions';

export const metadata: Metadata = { title: 'My profile', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function ProfilePage({ searchParams }: { searchParams: { ok?: string; error?: string } }) {
  const sb = createClient();
  const { data: { user } } = await sb.auth.getUser();
  const { data: p } = await sb.from('profiles').select('full_name,phone,email').eq('id', user!.id).maybeSingle();
  return (
    <div>
      <h1 className="text-3xl">My profile</h1>
      {searchParams.ok && <p role="status" className="alert-ok mt-4">Profile saved.</p>}
      {searchParams.error && <p role="alert" className="alert-error mt-4">{searchParams.error}</p>}
      <form action={updateProfile} className="card mt-5 max-w-lg space-y-4 p-5">
        <div><label className="label" htmlFor="email">Email</label><input id="email" className="input bg-cream" value={p?.email ?? user?.email ?? ''} readOnly /></div>
        <div><label className="label" htmlFor="full_name">Full name</label><input id="full_name" name="full_name" className="input" defaultValue={p?.full_name ?? ''} required /></div>
        <div><label className="label" htmlFor="phone">Mobile number</label><input id="phone" name="phone" className="input" inputMode="tel" defaultValue={p?.phone ?? ''} required /></div>
        <button className="btn-coral">Save changes</button>
      </form>
    </div>
  );
}

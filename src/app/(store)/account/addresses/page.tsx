import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { addAddress, deleteAddress, makeDefaultAddress } from '../actions';

export const metadata: Metadata = { title: 'Saved addresses', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function AddressesPage({ searchParams }: { searchParams: { ok?: string; error?: string } }) {
  const { data } = await createClient().from('addresses').select('*').order('is_default', { ascending: false }).order('created_at', { ascending: false });
  return (
    <div>
      <h1 className="text-3xl">Saved addresses</h1>
      {searchParams.ok && <p role="status" className="alert-ok mt-4">Saved.</p>}
      {searchParams.error && <p role="alert" className="alert-error mt-4">{searchParams.error}</p>}
      <ul className="mt-5 grid gap-4 sm:grid-cols-2">
        {(data ?? []).map((a) => (
          <li key={a.id} className="card p-4">
            {a.is_default && <span className="badge-sun">Default</span>}
            <address className="mt-2 not-italic"><strong>{a.full_name}</strong><br />{a.line1}, {a.area}<br />{a.city}, {a.state} – {a.pincode}<br />{a.phone}</address>
            <div className="mt-3 flex gap-2">
              {!a.is_default && <form action={makeDefaultAddress}><input type="hidden" name="id" value={a.id} /><button className="btn-outline btn-sm">Make default</button></form>}
              <form action={deleteAddress}><input type="hidden" name="id" value={a.id} /><button className="btn-danger btn-sm">Delete</button></form>
            </div>
          </li>
        ))}
        {!data?.length && <li className="card p-5 sm:col-span-2">You have no saved addresses yet.</li>}
      </ul>
      <form action={addAddress} className="card mt-6 grid max-w-2xl gap-4 p-5 sm:grid-cols-2">
        <h2 className="text-xl sm:col-span-2">Add a new address</h2>
        <div><label className="label" htmlFor="a-name">Full name</label><input id="a-name" name="full_name" className="input" required /></div>
        <div><label className="label" htmlFor="a-phone">Mobile number</label><input id="a-phone" name="phone" className="input" inputMode="tel" required /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="a-l1">House number / street</label><input id="a-l1" name="line1" className="input" required /></div>
        <div><label className="label" htmlFor="a-area">Area</label><input id="a-area" name="area" className="input" required /></div>
        <div><label className="label" htmlFor="a-city">City</label><input id="a-city" name="city" className="input" required /></div>
        <div><label className="label" htmlFor="a-state">State</label><input id="a-state" name="state" className="input" required /></div>
        <div><label className="label" htmlFor="a-pin">PIN code</label><input id="a-pin" name="pincode" className="input" inputMode="numeric" maxLength={6} required /></div>
        <div className="sm:col-span-2"><button className="btn-coral">Save address</button></div>
      </form>
    </div>
  );
}

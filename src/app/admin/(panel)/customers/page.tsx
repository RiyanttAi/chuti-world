import Link from 'next/link';
import type { Metadata } from 'next';
import { createAdminClient } from '@/lib/supabase/admin';
import { Table } from '@/components/AdminUI';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Customers' };

export default async function CustomersAdmin({ searchParams }: { searchParams: { q?: string } }) {
  let q = createAdminClient().from('profiles').select('id,full_name,phone,email,created_at').order('created_at', { ascending: false }).limit(100);
  const term = searchParams.q?.replace(/[,()%*\\]/g, ' ').trim();
  if (term) q = q.or(`full_name.ilike.%${term}%,phone.ilike.%${term}%,email.ilike.%${term}%`);
  const { data } = await q;
  return (
    <div>
      <h1 className="text-3xl">Customers</h1>
      <form className="mt-4 flex gap-2" role="search"><label className="sr-only" htmlFor="q">Search customers</label><input id="q" name="q" defaultValue={searchParams.q} placeholder="Name, phone or email" className="input max-w-sm" /><button className="btn-sky">Search</button></form>
      <div className="mt-4"><Table head={['Name', 'Phone', 'Email', 'Joined', '']}>
        {(data ?? []).map((c) => <tr key={c.id}><td className="px-3 py-2 font-bold">{c.full_name ?? '—'}</td><td className="px-3 py-2">{c.phone ?? '—'}</td><td className="px-3 py-2">{c.email}</td><td className="px-3 py-2 text-xs">{formatDate(c.created_at)}</td><td className="px-3 py-2"><Link className="btn-outline btn-sm" href={`/admin/customers/${c.id}`}>View</Link></td></tr>)}
        {!data?.length && <tr><td colSpan={5} className="px-3 py-6 text-center">No customers found.</td></tr>}
      </Table></div>
    </div>
  );
}

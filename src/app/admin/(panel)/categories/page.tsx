import type { Metadata } from 'next';
import { createAdminClient } from '@/lib/supabase/admin';
import { Flash, Table } from '@/components/AdminUI';
import { ConfirmButton } from '@/components/ConfirmButton';
import { deleteCategory, saveCategory } from '../../actions';

export const metadata: Metadata = { title: 'Categories' };

export default async function CategoriesAdmin({ searchParams }: { searchParams: { ok?: string; error?: string } }) {
  const { data } = await createAdminClient().from('categories').select('*').order('sort_order').order('name');
  return (
    <div>
      <h1 className="text-3xl">Categories</h1>
      <div className="mt-4"><Flash ok={searchParams.ok} error={searchParams.error} /></div>
      <form action={saveCategory} className="card grid gap-3 p-5 sm:grid-cols-4">
        <div className="sm:col-span-2"><label className="label" htmlFor="n">Name</label><input id="n" name="name" className="input" required /></div>
        <div><label className="label" htmlFor="s">Slug (optional)</label><input id="s" name="slug" className="input" /></div>
        <div><label className="label" htmlFor="o">Order</label><input id="o" name="sort_order" type="number" defaultValue="0" className="input" /></div>
        <div className="sm:col-span-4"><button className="btn-coral">Add category</button></div>
      </form>
      <div className="mt-6"><Table head={['Name', 'Slug', '']}>
        {(data ?? []).map((c) => <tr key={c.id}><td className="px-3 py-2 font-bold">{c.name}</td><td className="px-3 py-2">{c.slug}</td>
          <td className="px-3 py-2"><form action={deleteCategory}><input type="hidden" name="id" value={c.id} /><ConfirmButton message={`Delete category "${c.name}"? Its products stay, uncategorised.`}>Delete</ConfirmButton></form></td></tr>)}
      </Table></div>
    </div>
  );
}

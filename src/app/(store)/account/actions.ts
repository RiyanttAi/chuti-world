'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { addressSchema, firstError, phoneSchema } from '@/lib/validation';
import { z } from 'zod';

async function me() {
  const sb = createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect('/login');
  return { sb, user };
}
const back = (path: string, q: string) => redirect(`${path}?${q}`);

export async function updateProfile(fd: FormData) {
  const { sb, user } = await me();
  const p = z.object({ full_name: z.string().trim().min(2, 'Enter your name').max(120), phone: phoneSchema }).safeParse(Object.fromEntries(fd));
  if (!p.success) return back('/account', `error=${encodeURIComponent(firstError(p.error))}`);
  const { error } = await sb.from('profiles').update(p.data).eq('id', user.id);
  if (error) return back('/account', 'error=Could+not+save+your+profile');
  revalidatePath('/account'); return back('/account', 'ok=1');
}

export async function addAddress(fd: FormData) {
  const { sb, user } = await me();
  const p = addressSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return back('/account/addresses', `error=${encodeURIComponent(firstError(p.error))}`);
  const { count } = await sb.from('addresses').select('id', { count: 'exact', head: true });
  if ((count ?? 0) >= 10) return back('/account/addresses', 'error=You+can+save+up+to+10+addresses');
  const { error } = await sb.from('addresses').insert({ ...p.data, user_id: user.id, is_default: (count ?? 0) === 0 });
  if (error) return back('/account/addresses', 'error=Could+not+save+the+address');
  revalidatePath('/account/addresses'); return back('/account/addresses', 'ok=1');
}

export async function deleteAddress(fd: FormData) {
  const { sb, user } = await me();
  const id = z.string().uuid().safeParse(fd.get('id'));
  if (id.success) await sb.from('addresses').delete().eq('id', id.data).eq('user_id', user.id);
  revalidatePath('/account/addresses'); return back('/account/addresses', 'ok=1');
}

export async function makeDefaultAddress(fd: FormData) {
  const { sb, user } = await me();
  const id = z.string().uuid().safeParse(fd.get('id'));
  if (id.success) {
    await sb.from('addresses').update({ is_default: false }).eq('user_id', user.id);
    await sb.from('addresses').update({ is_default: true }).eq('id', id.data).eq('user_id', user.id);
  }
  revalidatePath('/account/addresses'); return back('/account/addresses', 'ok=1');
}

export async function logout() {
  await createClient().auth.signOut();
  redirect('/');
}

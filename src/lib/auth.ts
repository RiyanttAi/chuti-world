import 'server-only';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function getUser() {
  const { data: { user } } = await createClient().auth.getUser();
  return user;
}

export async function isAdminUser(userId: string) {
  const { data } = await createAdminClient().from('user_roles').select('role').eq('user_id', userId).eq('role', 'admin').maybeSingle();
  return !!data;
}

/** For pages and server actions: redirects away unless the session belongs to an admin. */
export async function requireAdmin() {
  const user = await getUser();
  if (!user || !(await isAdminUser(user.id))) redirect('/admin/login?error=forbidden');
  return user;
}

/** For route handlers: returns the admin user or null (respond 401/403 yourself). */
export async function getAdminOrNull() {
  const user = await getUser();
  return user && (await isAdminUser(user.id)) ? user : null;
}

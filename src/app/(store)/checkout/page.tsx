import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { CheckoutForm } from '@/components/CheckoutForm';
import { createClient } from '@/lib/supabase/server';
import { getSettings } from '@/lib/data';
import { getUser } from '@/lib/auth';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };

export default async function CheckoutPage() {
  const user = await getUser();
  if (!user) redirect('/login?next=/checkout');
  const sb = createClient();
  const [settings, { data: profile }, { data: addresses }] = await Promise.all([
    getSettings(),
    sb.from('profiles').select('full_name,phone,email').eq('id', user.id).maybeSingle(),
    sb.from('addresses').select('*').order('is_default', { ascending: false }).order('created_at', { ascending: false }),
  ]);
  return (
    <div className="container-x py-8">
      <h1 className="text-3xl">Checkout</h1>
      <CheckoutForm settings={settings} addresses={addresses ?? []}
        defaults={{ name: profile?.full_name ?? '', phone: profile?.phone ?? '', email: profile?.email ?? user.email ?? '' }} />
    </div>
  );
}

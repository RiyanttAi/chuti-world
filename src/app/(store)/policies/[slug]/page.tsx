import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { POLICY_SLUGS, POLICY_TITLES } from '@/config/business';

export const revalidate = 60;
export function generateStaticParams() { return POLICY_SLUGS.map((slug) => ({ slug })); }
export function generateMetadata({ params }: { params: { slug: string } }): Metadata { return { title: POLICY_TITLES[params.slug] ?? 'Policy' }; }

export default async function PolicyPage({ params }: { params: { slug: string } }) {
  if (!(POLICY_SLUGS as readonly string[]).includes(params.slug)) notFound();
  const { data } = await createClient().from('store_settings').select('value').eq('key', `policy_${params.slug}`).maybeSingle();
  const body = (data?.value as { body?: string } | undefined)?.body?.trim();
  return (
    <div className="container-x max-w-3xl py-10">
      <h1 className="text-3xl">{POLICY_TITLES[params.slug]}</h1>
      {body ? <div className="card mt-6 whitespace-pre-line p-6">{body}</div> : <p className="card mt-6 p-6">This policy has not been published yet. Please contact us for details.</p>}
    </div>
  );
}

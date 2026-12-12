import type { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';
import { SITE_URL, POLICY_SLUGS } from '@/config/business';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  const { data } = await sb.from('products').select('slug,updated_at').eq('is_active', true).eq('is_archived', false);
  return [
    { url: SITE_URL, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/shop`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/contact` },
    ...POLICY_SLUGS.map((s) => ({ url: `${SITE_URL}/policies/${s}` })),
    ...(data ?? []).map((p) => ({ url: `${SITE_URL}/product/${p.slug}`, lastModified: p.updated_at, priority: 0.8 })),
  ];
}

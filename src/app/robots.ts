import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/config/business';
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/account', '/checkout', '/cart', '/order-confirmation'] }], sitemap: `${SITE_URL}/sitemap.xml` };
}

import type { MetadataRoute } from 'next';
import { getPublicNavigationAndFooter } from '@/lib/server/cms-public';

export const dynamic = 'force-dynamic';

const BASE_URL = process.env.APP_URL || 'https://stackearn.com';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const bundle = await getPublicNavigationAndFooter();
  const disallow =
    bundle.seoSettings.robotsDisallowPaths &&
    bundle.seoSettings.robotsDisallowPaths.length > 0
      ? bundle.seoSettings.robotsDisallowPaths
      : ['/api/', '/admin/'];

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow,
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}

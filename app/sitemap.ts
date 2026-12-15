import type { MetadataRoute } from 'next';
import {
  getPublishedBlogs,
  getPublishedIndustries,
  getPublishedProjects,
  getPublishedServices,
} from '@/lib/server/cms-public';

export const dynamic = 'force-dynamic';

const BASE_URL = process.env.APP_URL || 'https://stackearn.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, industries, projects, blogs] = await Promise.all([
    getPublishedServices(),
    getPublishedIndustries(),
    getPublishedProjects(),
    getPublishedBlogs(),
  ]);

  const staticRoutes = [
    '',
    '/website-development',
    '/services',
    '/industries',
    '/portfolio',
    '/about',
    '/hire-me',
    '/blog',
    '/contact',
    '/privacy-policy',
    '/terms-and-conditions',
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : route === '/website-development' ? 0.9 : 0.85,
  }));

  const serviceRoutes = services.map((s) => ({
    url: `${BASE_URL}/services/${s.slug}`,
    lastModified: new Date(s.updatedAt),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  const industryRoutes = industries.map((ind) => ({
    url: `${BASE_URL}/industries/${ind.slug}`,
    lastModified: new Date(ind.updatedAt),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  const portfolioRoutes = projects.map((p) => ({
    url: `${BASE_URL}/portfolio/${p.slug}`,
    lastModified: new Date(p.updatedAt),
    changeFrequency: 'monthly' as const,
    priority: 0.75,
  }));

  const blogRoutes = blogs.map((b) => ({
    url: `${BASE_URL}/blog/${b.slug}`,
    lastModified: new Date(b.updatedAt),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  return [
    ...staticRoutes,
    ...serviceRoutes,
    ...industryRoutes,
    ...portfolioRoutes,
    ...blogRoutes,
  ];
}

import type { MetadataRoute } from 'next';
import {
  BLOG_ARTICLES,
  PORTFOLIO_PROJECTS,
  SERVICES,
} from '@/lib/stackearn-data';
import { INDUSTRIES } from '@/lib/industries-data';

const BASE_URL = process.env.APP_URL || 'https://stackearn.com';

export default function sitemap(): MetadataRoute.Sitemap {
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

  const serviceRoutes = SERVICES.map((s) => ({
    url: `${BASE_URL}/services/${s.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  const industryRoutes = INDUSTRIES.map((ind) => ({
    url: `${BASE_URL}/industries/${ind.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  const portfolioRoutes = PORTFOLIO_PROJECTS.map((p) => ({
    url: `${BASE_URL}/portfolio/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.75,
  }));

  const blogRoutes = BLOG_ARTICLES.map((b) => ({
    url: `${BASE_URL}/blog/${b.slug}`,
    lastModified: new Date(),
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

import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { isMongoRequired } from './mongo-connection';
import {
  repoGetPublicBundle,
  repoGetPublishedBlogBySlug,
  repoGetPublishedBlogs,
  repoGetPublishedIndustries,
  repoGetPublishedIndustryBySlug,
  repoGetPublishedPageBySlug,
  repoGetPublishedProjectBySlug,
  repoGetPublishedProjects,
  repoGetPublishedServiceBySlug,
  repoGetPublishedServices,
  repoGetPublishedTeamMembers,
  repoGetPublishedTestimonials,
} from './mongo-repo';
import {
  isRedisConfigured,
  REDIS_CMS_KEYS,
  redisGetJson,
  redisSetJson,
} from './redis-cache';

export const CMS_TAGS = {
  all: 'cms:all',
  publicBundle: 'cms:public-bundle',
  services: 'cms:services',
  industries: 'cms:industries',
  projects: 'cms:projects',
  blogs: 'cms:blogs',
  team: 'cms:team',
  testimonials: 'cms:testimonials',
  pages: 'cms:pages',
  site: 'cms:site',
} as const;

const DEFAULT_REVALIDATE_SECONDS = 300;

async function readThroughRedis<T>(
  redisKey: string | null,
  loader: () => Promise<T>,
  ttlSeconds = DEFAULT_REVALIDATE_SECONDS
): Promise<T> {
  if (redisKey && isRedisConfigured()) {
    const cached = await redisGetJson<T>(redisKey);
    if (cached !== null) return cached;
  }
  const fresh = await loader();
  if (redisKey && fresh !== undefined && isRedisConfigured()) {
    void redisSetJson(redisKey, fresh, ttlSeconds);
  }
  return fresh;
}

function createCmsReader<Args extends unknown[], Result>(
  keyPrefix: string,
  tags: string[],
  redisKeyBuilder: ((...args: Args) => string) | null,
  loader: (...args: Args) => Promise<Result>,
  revalidateSeconds = DEFAULT_REVALIDATE_SECONDS
) {
  return cache(async (...args: Args): Promise<Result> => {
    const redisKey = redisKeyBuilder ? redisKeyBuilder(...args) : null;
    const loadWithRedis = () => readThroughRedis(redisKey, () => loader(...args), revalidateSeconds);

    if (!isMongoRequired()) {
      return loader(...args);
    }

    const argKey = args.map((a) => String(a)).join(':');
    const cacheKey = argKey ? `${keyPrefix}:${argKey}` : keyPrefix;
    const cachedRunner = unstable_cache(loadWithRedis, [cacheKey], {
      revalidate: revalidateSeconds,
      tags: Array.from(new Set([...tags, CMS_TAGS.all])),
    });

    try {
      return await cachedRunner();
    } catch (err) {
      if (
        err instanceof Error &&
        /incrementalCache|staticGenerationStore/i.test(err.message)
      ) {
        return loadWithRedis();
      }
      throw err;
    }
  });
}

export const getPublicNavigationAndFooter = createCmsReader(
  'public-bundle',
  [CMS_TAGS.publicBundle, CMS_TAGS.site, CMS_TAGS.services],
  () => REDIS_CMS_KEYS.publicBundle,
  () => repoGetPublicBundle()
);

export const getPublishedServices = createCmsReader(
  'published-services',
  [CMS_TAGS.services],
  () => REDIS_CMS_KEYS.services,
  () => repoGetPublishedServices()
);

export const getPublishedServiceBySlug = createCmsReader(
  'published-service',
  [CMS_TAGS.services],
  (slug: string) => `stackearn:cms:service:${slug}:v1`,
  (slug: string) => repoGetPublishedServiceBySlug(slug)
);

export const getPublishedIndustries = createCmsReader(
  'published-industries',
  [CMS_TAGS.industries],
  () => REDIS_CMS_KEYS.industries,
  () => repoGetPublishedIndustries()
);

export const getPublishedIndustryBySlug = createCmsReader(
  'published-industry',
  [CMS_TAGS.industries],
  (slug: string) => `stackearn:cms:industry:${slug}:v1`,
  (slug: string) => repoGetPublishedIndustryBySlug(slug)
);

export const getPublishedProjects = createCmsReader(
  'published-projects',
  [CMS_TAGS.projects],
  () => REDIS_CMS_KEYS.projects,
  () => repoGetPublishedProjects()
);

export const getPublishedProjectBySlug = createCmsReader(
  'published-project',
  [CMS_TAGS.projects],
  (slug: string) => `stackearn:cms:project:${slug}:v1`,
  (slug: string) => repoGetPublishedProjectBySlug(slug)
);

export const getPublishedBlogs = createCmsReader(
  'published-blogs',
  [CMS_TAGS.blogs],
  () => REDIS_CMS_KEYS.blogs,
  () => repoGetPublishedBlogs()
);

export const getPublishedBlogBySlug = createCmsReader(
  'published-blog',
  [CMS_TAGS.blogs],
  (slug: string) => `stackearn:cms:blog:${slug}:v1`,
  (slug: string) => repoGetPublishedBlogBySlug(slug)
);

export const getPublishedTeamMembers = createCmsReader(
  'published-team',
  [CMS_TAGS.team],
  () => REDIS_CMS_KEYS.team,
  () => repoGetPublishedTeamMembers()
);

export const getPublishedTestimonials = createCmsReader(
  'published-testimonials',
  [CMS_TAGS.testimonials],
  () => REDIS_CMS_KEYS.testimonials,
  () => repoGetPublishedTestimonials()
);

export const getPublishedPageBySlug = createCmsReader(
  'published-page',
  [CMS_TAGS.pages],
  (slug: string) => `stackearn:cms:page:${slug}:v1`,
  (slug: string) => repoGetPublishedPageBySlug(slug)
);

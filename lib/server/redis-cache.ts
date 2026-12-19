/**
 * Lightweight Upstash Redis REST API client for Vercel Serverless & Edge runtimes.
 * Uses stateless HTTPS requests (zero TCP pool overhead) and falls back cleanly
 * whenever UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN are unset.
 */

const REDIS_TIMEOUT_MS = 1200;

export const REDIS_CMS_KEYS = {
  publicBundle: 'stackearn:cms:public-bundle:v1',
  services: 'stackearn:cms:services:v1',
  industries: 'stackearn:cms:industries:v1',
  projects: 'stackearn:cms:projects:v1',
  blogs: 'stackearn:cms:blogs:v1',
  team: 'stackearn:cms:team:v1',
  testimonials: 'stackearn:cms:testimonials:v1',
} as const;

export const ALL_CMS_REDIS_KEYS = Object.values(REDIS_CMS_KEYS);

function getRedisCredentials(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim().replace(/\/+$/, '');
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  if (!url.startsWith('https://') && !url.startsWith('http://')) return null;
  return { url, token };
}

export function isRedisConfigured(): boolean {
  return getRedisCredentials() !== null;
}

async function execRedisCommand<T = unknown>(
  args: Array<string | number>
): Promise<{ ok: true; result: T } | { ok: false }> {
  const creds = getRedisCredentials();
  if (!creds) return { ok: false };

  try {
    const res = await fetch(creds.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${creds.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(args),
      cache: 'no-store',
      signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
    });
    if (!res.ok) return { ok: false };
    const data = (await res.json()) as { result?: T; error?: string };
    if (data.error) return { ok: false };
    return { ok: true, result: data.result as T };
  } catch {
    return { ok: false };
  }
}

async function execRedisPipeline(
  commands: Array<Array<string | number>>
): Promise<Array<{ result?: unknown; error?: string }> | null> {
  const creds = getRedisCredentials();
  if (!creds) return null;

  try {
    const res = await fetch(`${creds.url}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${creds.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(commands),
      cache: 'no-store',
      signal: AbortSignal.timeout(REDIS_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Array<{ result?: unknown; error?: string }>;
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

export async function redisGetJson<T>(key: string): Promise<T | null> {
  const res = await execRedisCommand<string | null>(['GET', key]);
  if (!res.ok || !res.result || typeof res.result !== 'string') return null;
  try {
    return JSON.parse(res.result) as T;
  } catch {
    return null;
  }
}

export async function redisSetJson(
  key: string,
  value: unknown,
  ttlSeconds = 300
): Promise<boolean> {
  try {
    const serialized = JSON.stringify(value);
    const ttl = Math.max(10, Math.round(ttlSeconds));
    const res = await execRedisCommand<string>(['SET', key, serialized, 'EX', ttl]);
    return res.ok && res.result === 'OK';
  } catch {
    return false;
  }
}

export async function redisDelKeys(keys: string[]): Promise<number> {
  const unique = Array.from(new Set(keys.filter(Boolean)));
  if (unique.length === 0 || !isRedisConfigured()) return 0;
  const res = await execRedisCommand<number>(['DEL', ...unique]);
  return res.ok && typeof res.result === 'number' ? res.result : 0;
}

export async function redisCheckRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowMs = 5 * 60 * 1000
): Promise<{ allowed: boolean; remaining: number } | null> {
  const windowBucket = Math.floor(Date.now() / windowMs);
  const key = `stackearn:rl:${bucketKey}:${windowBucket}`;
  const ttlSeconds = Math.max(1, Math.ceil(windowMs / 1000));

  const pipeline = await execRedisPipeline([
    ['INCR', key],
    ['EXPIRE', key, ttlSeconds, 'NX'],
  ]);
  if (!pipeline || pipeline.length === 0) return null;

  const rawCount = pipeline[0]?.result;
  const count = typeof rawCount === 'number' ? rawCount : Number(rawCount);
  if (!Number.isFinite(count) || count <= 0) return null;

  return {
    allowed: count <= maxRequests,
    remaining: Math.max(0, maxRequests - count),
  };
}

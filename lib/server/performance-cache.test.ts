import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CDN_PUBLIC_CACHE_HEADER,
  PRIVATE_NO_STORE_HEADER,
  apiError,
  apiOk,
  apiOkPublicCached,
  buildPrivateHeaders,
  buildPublicCdnHeaders,
  revalidatePublicSite,
} from './api-helpers';
import {
  isRedisConfigured,
  redisCheckRateLimit,
  redisDelKeys,
  redisGetJson,
  redisSetJson,
} from './redis-cache';
import {
  fetchPublicBundleOnce,
  invalidatePublicBundleClientCache,
} from '../public-bundle-client';

test('redis-cache falls back safely when UPSTASH_REDIS_REST_* env vars are unset', async () => {
  const prevUrl = process.env.UPSTASH_REDIS_REST_URL;
  const prevToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;

  try {
    assert.equal(isRedisConfigured(), false);
    assert.equal(await redisGetJson('stackearn:cms:public-bundle:v1'), null);
    assert.equal(await redisSetJson('stackearn:cms:public-bundle:v1', { ok: true }, 300), false);
    assert.equal(await redisDelKeys(['stackearn:cms:public-bundle:v1']), 0);
    assert.equal(await redisCheckRateLimit('lead:127.0.0.1', 5, 60_000), null);
  } finally {
    if (prevUrl !== undefined) process.env.UPSTASH_REDIS_REST_URL = prevUrl;
    if (prevToken !== undefined) process.env.UPSTASH_REDIS_REST_TOKEN = prevToken;
  }
});

test('redis-cache executes REST commands and rate limits cleanly when configured', async () => {
  const prevUrl = process.env.UPSTASH_REDIS_REST_URL;
  const prevToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  const prevFetch = globalThis.fetch;

  process.env.UPSTASH_REDIS_REST_URL = 'https://example-upstash.upstash.io/';
  process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token-123';

  const calls: Array<{ url: string; body: unknown }> = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const body = init?.body ? JSON.parse(String(init.body)) : null;
    calls.push({ url, body });

    if (url.endsWith('/pipeline')) {
      return new Response(JSON.stringify([{ result: 3 }, { result: 1 }]), { status: 200 });
    }
    if (Array.isArray(body) && body[0] === 'GET') {
      return new Response(JSON.stringify({ result: JSON.stringify({ hello: 'world' }) }), { status: 200 });
    }
    if (Array.isArray(body) && body[0] === 'SET') {
      return new Response(JSON.stringify({ result: 'OK' }), { status: 200 });
    }
    if (Array.isArray(body) && body[0] === 'DEL') {
      return new Response(JSON.stringify({ result: 2 }), { status: 200 });
    }
    return new Response(JSON.stringify({ error: 'unexpected' }), { status: 500 });
  }) as typeof fetch;

  try {
    assert.equal(isRedisConfigured(), true);
    const got = await redisGetJson<{ hello: string }>('k1');
    assert.deepEqual(got, { hello: 'world' });

    const setOk = await redisSetJson('k1', { hello: 'world' }, 120);
    assert.equal(setOk, true);

    const deleted = await redisDelKeys(['k1', 'k2', 'k1']);
    assert.equal(deleted, 2);

    const rl = await redisCheckRateLimit('auth:ip', 5, 60_000);
    assert.deepEqual(rl, { allowed: true, remaining: 2 });
    assert.equal(calls.length, 4);
  } finally {
    globalThis.fetch = prevFetch;
    if (prevUrl === undefined) delete process.env.UPSTASH_REDIS_REST_URL;
    else process.env.UPSTASH_REDIS_REST_URL = prevUrl;
    if (prevToken === undefined) delete process.env.UPSTASH_REDIS_REST_TOKEN;
    else process.env.UPSTASH_REDIS_REST_TOKEN = prevToken;
  }
});

test('api-helpers emits CDN headers for public responses and strict no-store headers for private/error responses', async () => {
  const pubHeaders = buildPublicCdnHeaders();
  assert.equal(pubHeaders['Cache-Control'], CDN_PUBLIC_CACHE_HEADER);
  assert.equal(pubHeaders['CDN-Cache-Control'], CDN_PUBLIC_CACHE_HEADER);
  assert.equal(pubHeaders['Vercel-CDN-Cache-Control'], CDN_PUBLIC_CACHE_HEADER);

  const privHeaders = buildPrivateHeaders();
  assert.equal(privHeaders['Cache-Control'], PRIVATE_NO_STORE_HEADER);
  assert.equal(privHeaders['Pragma'], 'no-cache');
  assert.equal(privHeaders['Expires'], '0');

  const cachedRes = apiOkPublicCached({ items: [1, 2] });
  assert.equal(cachedRes.status, 200);
  assert.equal(cachedRes.headers.get('Cache-Control'), CDN_PUBLIC_CACHE_HEADER);
  assert.equal(cachedRes.headers.get('Vercel-CDN-Cache-Control'), CDN_PUBLIC_CACHE_HEADER);

  const privateRes = apiOk({ secret: true });
  assert.equal(privateRes.status, 200);
  assert.equal(privateRes.headers.get('Cache-Control'), PRIVATE_NO_STORE_HEADER);

  const errRes = apiError('Unauthorized', 401);
  assert.equal(errRes.status, 401);
  assert.equal(errRes.headers.get('Cache-Control'), PRIVATE_NO_STORE_HEADER);

  // Must not throw outside Next.js request context
  await assert.doesNotReject(() =>
    revalidatePublicSite(['/services', '/portfolio'], ['cms:services'], ['stackearn:cms:services:v1'])
  );
});

test('public-bundle-client deduplicates concurrent calls, caches sequentially, and does not poison cache on errors', async () => {
  const prevFetch = globalThis.fetch;
  let fetchCount = 0;
  let shouldFail = false;

  globalThis.fetch = (async () => {
    fetchCount += 1;
    if (shouldFail) {
      return new Response(JSON.stringify({ success: false }), { status: 503 });
    }
    return new Response(
      JSON.stringify({
        success: true,
        data: {
          siteSettings: { siteName: `StackEarn-${fetchCount}` },
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  try {
    invalidatePublicBundleClientCache();

    // 5 concurrent callers share a single network request
    const concurrentResults = await Promise.all([
      fetchPublicBundleOnce(),
      fetchPublicBundleOnce(),
      fetchPublicBundleOnce(),
      fetchPublicBundleOnce(),
      fetchPublicBundleOnce(),
    ]);
    assert.equal(fetchCount, 1);
    for (const item of concurrentResults) {
      assert.equal(item?.siteSettings?.siteName, 'StackEarn-1');
    }

    // Sequential caller hits 60s memory cache
    const sequential = await fetchPublicBundleOnce();
    assert.equal(fetchCount, 1);
    assert.equal(sequential?.siteSettings?.siteName, 'StackEarn-1');

    // Cache invalidation triggers a fresh fetch
    invalidatePublicBundleClientCache();
    const refreshed = await fetchPublicBundleOnce();
    assert.equal(fetchCount, 2);
    assert.equal(refreshed?.siteSettings?.siteName, 'StackEarn-2');

    // Failure after invalidation returns null and does not poison cache
    invalidatePublicBundleClientCache();
    shouldFail = true;
    const failed = await fetchPublicBundleOnce();
    assert.equal(failed, null);
    assert.equal(fetchCount, 3);

    shouldFail = false;
    const retried = await fetchPublicBundleOnce();
    assert.equal(fetchCount, 4);
    assert.equal(retried?.siteSettings?.siteName, 'StackEarn-4');
  } finally {
    invalidatePublicBundleClientCache();
    globalThis.fetch = prevFetch;
  }
});

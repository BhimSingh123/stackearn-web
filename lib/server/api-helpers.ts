import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { hasNoSqlOperators } from '@/packages/shared-validation/src/index';
import {
  DatabaseConfigurationError,
  DatabaseUnavailableError,
  sanitizeDbErrorMessage,
} from './mongo-connection';
import {
  ConflictError,
  NotFoundError,
  ValidationRuleError,
} from './mongo-repo';
import { ALL_CMS_REDIS_KEYS, REDIS_CMS_KEYS, redisDelKeys } from './redis-cache';

export const CDN_PUBLIC_CACHE_HEADER =
  'public, s-maxage=300, stale-while-revalidate=3600';
export const PRIVATE_NO_STORE_HEADER =
  'private, no-store, no-cache, must-revalidate';

export function buildPrivateHeaders(
  extra: Record<string, string> = {}
): Record<string, string> {
  return {
    'Cache-Control': PRIVATE_NO_STORE_HEADER,
    Pragma: 'no-cache',
    Expires: '0',
    ...extra,
  };
}

export function buildPublicCdnHeaders(
  extra: Record<string, string> = {}
): Record<string, string> {
  return {
    'Cache-Control': CDN_PUBLIC_CACHE_HEADER,
    'CDN-Cache-Control': CDN_PUBLIC_CACHE_HEADER,
    'Vercel-CDN-Cache-Control': CDN_PUBLIC_CACHE_HEADER,
    ...extra,
  };
}

export function apiOk<T>(
  data: T,
  meta?: { total?: number; page?: number; limit?: number; totalPages?: number },
  status = 200,
  extraHeaders?: Record<string, string>
) {
  return NextResponse.json(
    {
      success: true,
      data,
      ...(meta ? { meta } : {}),
    },
    {
      status,
      headers: buildPrivateHeaders(extraHeaders),
    }
  );
}

export function apiOkPublicCached<T>(
  data: T,
  meta?: { total?: number; page?: number; limit?: number; totalPages?: number },
  status = 200
) {
  return NextResponse.json(
    {
      success: true,
      data,
      ...(meta ? { meta } : {}),
    },
    {
      status,
      headers: buildPublicCdnHeaders(),
    }
  );
}

export function apiError(message: string, status = 400) {
  return NextResponse.json(
    {
      success: false,
      error: message,
    },
    {
      status,
      headers: buildPrivateHeaders(),
    }
  );
}

export function handleApiError(
  err: unknown,
  fallbackMessage = 'An unexpected server error occurred.'
) {
  if (err instanceof ValidationRuleError) {
    return apiError(err.message, 400);
  }
  if (err instanceof NotFoundError) {
    return apiError(err.message, 404);
  }
  if (err instanceof ConflictError) {
    return apiError(err.message, 409);
  }
  if (
    err instanceof DatabaseConfigurationError ||
    err instanceof DatabaseUnavailableError
  ) {
    return apiError(sanitizeDbErrorMessage(err), 503);
  }
  console.error('[API] Unhandled error:', sanitizeDbErrorMessage(err));
  return apiError(fallbackMessage, 500);
}

export async function parseSafeJson<T = Record<string, unknown>>(
  req: NextRequest
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    const raw = await req.json();
    if (hasNoSqlOperators(raw)) {
      return {
        ok: false,
        error: 'Request payload contains disallowed query operators.',
      };
    }
    return { ok: true, data: raw as T };
  } catch {
    return { ok: false, error: 'Invalid JSON request payload.' };
  }
}

export function paginateList<T>(
  items: T[],
  pageParam: string | null,
  limitParam: string | null,
  defaultLimit = 20
) {
  const page = Math.max(1, Number(pageParam || 1) || 1);
  const limit = Math.min(100, Math.max(1, Number(limitParam || defaultLimit) || defaultLimit));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    meta: { total, page, limit, totalPages },
  };
}

export async function revalidatePublicSite(
  paths: string[] = ['/'],
  tags: string[] = [],
  redisKeys: string[] = []
): Promise<void> {
  const uniqueTags = Array.from(new Set([...tags, 'cms:all', 'cms:public-bundle'].filter(Boolean)));
  for (const tag of uniqueTags) {
    try {
      revalidateTag(tag);
    } catch {
      // Revalidation may throw outside Next request lifecycle (e.g. unit scripts)
    }
  }

  try {
    revalidatePath('/', 'layout');
    for (const p of Array.from(new Set(paths.filter(Boolean)))) {
      revalidatePath(p);
    }
  } catch {
    // Revalidation may throw outside Next request lifecycle (e.g. unit scripts)
  }

  try {
    const keysToPurge =
      redisKeys.length > 0
        ? [...redisKeys, REDIS_CMS_KEYS.publicBundle]
        : ALL_CMS_REDIS_KEYS;
    await redisDelKeys(keysToPurge);
  } catch {
    // Redis purge failure must never break admin CMS mutations
  }
}

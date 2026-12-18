import { revalidatePath } from 'next/cache';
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

export function apiOk<T>(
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
    { status }
  );
}

export function apiError(message: string, status = 400) {
  return NextResponse.json(
    {
      success: false,
      error: message,
    },
    { status }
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

export function revalidatePublicSite(paths: string[] = ['/']) {
  try {
    revalidatePath('/', 'layout');
    for (const p of paths) {
      revalidatePath(p);
    }
  } catch {
    // Revalidation may throw outside Next request lifecycle (e.g. unit scripts)
  }
}


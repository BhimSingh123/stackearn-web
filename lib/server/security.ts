import crypto from 'crypto';
import path from 'path';
import type { NextRequest } from 'next/server';
import { getOrCreateLocalSecret } from './local-secret-store';
import { isRedisConfigured, redisCheckRateLimit } from './redis-cache';

const globalForSec = globalThis as unknown as {
  __stackearnSecKey?: Buffer;
  __stackearnRateBuckets?: Map<string, number[]>;
};

function getMasterKey(): Buffer {
  const source =
    process.env.JWT_SECRET?.trim() ||
    process.env.CAPTCHA_SIGNING_SECRET?.trim() ||
    getOrCreateLocalSecret('masterKey');
  return crypto.createHash('sha256').update(source).digest();
}

export function encryptSecret(plainText: string): string {
  if (!plainText) return '';
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getMasterKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(plainText, 'utf8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('base64url')}.${tag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

export function decryptSecret(cipherText: string): string {
  if (!cipherText) return '';
  try {
    const [ivB64, tagB64, dataB64] = cipherText.split('.');
    if (!ivB64 || !tagB64 || !dataB64) return '';
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      getMasterKey(),
      Buffer.from(ivB64, 'base64url')
    );
    decipher.setAuthTag(Buffer.from(tagB64, 'base64url'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataB64, 'base64url')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch {
    return '';
  }
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') || '127.0.0.1';
}

export function checkRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowMs = 5 * 60 * 1000
): { allowed: boolean; remaining: number } {
  if (!globalForSec.__stackearnRateBuckets) {
    globalForSec.__stackearnRateBuckets = new Map();
  }
  const store = globalForSec.__stackearnRateBuckets;
  const now = Date.now();

  if (store.size > 2000) {
    for (const [k, list] of store.entries()) {
      const fresh = list.filter((t) => now - t < windowMs);
      if (fresh.length === 0) store.delete(k);
      else store.set(k, fresh);
    }
  }

  const timestamps = (store.get(bucketKey) ?? []).filter(
    (t) => now - t < windowMs
  );
  if (timestamps.length >= maxRequests) {
    store.set(bucketKey, timestamps);
    return { allowed: false, remaining: 0 };
  }
  timestamps.push(now);
  store.set(bucketKey, timestamps);
  return { allowed: true, remaining: Math.max(0, maxRequests - timestamps.length) };
}

export async function checkRateLimitAsync(
  bucketKey: string,
  maxRequests: number,
  windowMs = 5 * 60 * 1000
): Promise<{ allowed: boolean; remaining: number }> {
  if (isRedisConfigured()) {
    const redisResult = await redisCheckRateLimit(bucketKey, maxRequests, windowMs);
    if (redisResult) return redisResult;
  }
  return checkRateLimit(bucketKey, maxRequests, windowMs);
}

export function stripHtmlTags(input: string): string {
  return input.replace(/<[^>]*>?/gm, '').trim();
}

export function sanitizePlainText(input: string, maxLen = 4000): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function resolveSafeUploadPath(
  baseDir: string,
  unsafeFileName: string
): string | null {
  const cleanName = path
    .basename(unsafeFileName)
    .replace(/[^a-zA-Z0-9._-]/g, '_');
  if (!cleanName || cleanName === '.' || cleanName === '..') return null;
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, cleanName);
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) return null;
  return resolvedTarget;
}

export async function verifyCloudflareTurnstile(
  token: string,
  secretKey: string,
  remoteIp?: string
): Promise<{ valid: boolean; reason?: string }> {
  if (!token || !secretKey) {
    return { valid: false, reason: 'Turnstile token is required.' };
  }
  try {
    const body = new URLSearchParams();
    body.set('secret', secretKey);
    body.set('response', token);
    if (remoteIp) body.set('remoteip', remoteIp);

    const response = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      }
    );
    const data = (await response.json()) as {
      success?: boolean;
      'error-codes'?: string[];
    };
    if (!data.success) {
      return {
        valid: false,
        reason: 'Turnstile anti-spam verification failed. Please retry.',
      };
    }
    return { valid: true };
  } catch {
    return {
      valid: false,
      reason: 'Unable to reach Turnstile verification service.',
    };
  }
}

export function isAllowedUpload(
  fileName: string,
  mimeType: string,
  byteLength: number,
  maxMb = 10
): { ok: boolean; error?: string; mediaType?: 'image' | 'video' | 'document' } {
  const ext = path.extname(fileName).toLowerCase();
  const imageExts = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
  const docExts = new Set(['.pdf', '.doc', '.docx', '.zip', '.txt']);
  const videoExts = new Set(['.mp4', '.webm']);

  const imageMimes = new Set([
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/gif',
  ]);
  const docMimes = new Set([
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/zip',
    'application/x-zip-compressed',
    'text/plain',
  ]);
  const videoMimes = new Set(['video/mp4', 'video/webm']);

  let mediaType: 'image' | 'video' | 'document' | undefined;
  if (imageExts.has(ext)) {
    if (mimeType && !imageMimes.has(mimeType)) {
      return { ok: false, error: 'Image MIME type mismatch.' };
    }
    mediaType = 'image';
  } else if (docExts.has(ext)) {
    if (mimeType && !docMimes.has(mimeType)) {
      return { ok: false, error: 'Document MIME type mismatch.' };
    }
    mediaType = 'document';
  } else if (videoExts.has(ext)) {
    if (mimeType && !videoMimes.has(mimeType)) {
      return { ok: false, error: 'Video MIME type mismatch.' };
    }
    mediaType = 'video';
  } else {
    return {
      ok: false,
      error:
        'Unsupported file type. Allowed: PNG, JPG, WEBP, GIF, PDF, DOC, DOCX, ZIP, MP4, WEBM.',
    };
  }

  const maxBytes = maxMb * 1024 * 1024;
  if (byteLength <= 0 || byteLength > maxBytes) {
    return { ok: false, error: `File must be between 1 byte and ${maxMb}MB.` };
  }

  return { ok: true, mediaType };
}

import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import type { NextRequest } from 'next/server';
import type { AdminUserRecord, AuditLogRecord } from '@/packages/shared-types/src/index';
import {
  type PermissionKey,
  SYSTEM_ROLE_SLUGS,
} from '@/packages/shared-constants/src/index';
import { mutateDb, readDb } from './db';
import { getOrCreateLocalSecret } from './local-secret-store';
import { getClientIp } from './security';

export const ADMIN_COOKIE_NAME = 'se_admin_session';

export type SafeAdminUser = Omit<
  AdminUserRecord,
  'passwordHash' | 'verificationTokenHash' | 'verificationExpiresAt'
>;

export function sanitizeAdminUser(user: AdminUserRecord): SafeAdminUser {
  const {
    passwordHash: _pw,
    verificationTokenHash: _vth,
    verificationExpiresAt: _vea,
    ...safeUser
  } = user;
  void _pw;
  void _vth;
  void _vea;
  return {
    ...safeUser,
    emailVerified: user.emailVerified !== false,
  };
}

function getJwtSecret(): Uint8Array {
  const envSecret = process.env.JWT_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return new TextEncoder().encode(envSecret);
  }
  return new TextEncoder().encode(getOrCreateLocalSecret('jwtSecret'));
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signAccessToken(payload: {
  sub: string;
  email: string;
  name: string;
  roleSlug: string;
  sid: string;
}): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('12h')
    .sign(getJwtSecret());
}

export async function verifyAccessToken(token: string): Promise<{
  sub: string;
  email: string;
  name: string;
  roleSlug: string;
  sid: string;
} | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.sub !== 'string' ||
      typeof payload.email !== 'string' ||
      typeof payload.roleSlug !== 'string' ||
      typeof payload.sid !== 'string'
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      name: typeof payload.name === 'string' ? payload.name : payload.email,
      roleSlug: payload.roleSlug,
      sid: payload.sid,
    };
  } catch {
    return null;
  }
}

export async function getBootstrapStatus() {
  const db = await readDb();
  const envPass =
    process.env.SUPER_ADMIN_PASSWORD?.trim() ||
    process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim() ||
    '';
  const envEmail =
    process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase() || 'bhim@stackearn.com';
  const hasAnyAdmin = db.users.some(
    (u) => u.roleSlug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN
  );

  return {
    needsBootstrap: !hasAnyAdmin && !envPass,
    envConfigured: Boolean(envPass),
    suggestedEmail: envEmail,
  };
}

export async function ensureEnvSuperAdminIfConfigured(): Promise<void> {
  const envPass =
    process.env.SUPER_ADMIN_PASSWORD?.trim() ||
    process.env.ADMIN_BOOTSTRAP_PASSCODE?.trim() ||
    '';
  if (!envPass) return;

  const envEmail =
    process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase() || 'bhim@stackearn.com';
  const db = await readDb();
  const existing = db.users.find((u) => u.email.toLowerCase() === envEmail);
  if (existing) return;

  const passwordHash = await hashPassword(envPass);
  const now = new Date().toISOString();
  await mutateDb((draft) => {
    if (draft.users.some((u) => u.email.toLowerCase() === envEmail)) return;
    draft.users.push({
      id: crypto.randomUUID(),
      name: 'Bhim Singh Saini',
      email: envEmail,
      passwordHash,
      roleSlug: SYSTEM_ROLE_SLUGS.SUPER_ADMIN,
      status: 'active',
      emailVerified: true,
      avatarUrl: '/assets/aistudio/founder-bhim.jpg',
      loginHistory: [],
      createdAt: now,
      updatedAt: now,
    });
  });
}

export interface AuthenticatedContext {
  user: SafeAdminUser;
  permissions: PermissionKey[];
  sessionId: string;
}

function isOriginTrustedForCookieMutation(req: NextRequest): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }
  if (req.headers.get('x-requested-with')) return true;
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (!origin || !host) return true;
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === host;
  } catch {
    return false;
  }
}

export async function authenticateRequest(
  req: NextRequest
): Promise<AuthenticatedContext | null> {
  const authHeader = req.headers.get('authorization');
  let token = '';
  let usedCookie = false;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else {
    const cookieVal = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
    if (cookieVal) {
      token = cookieVal;
      usedCookie = true;
    }
  }

  if (!token) return null;
  if (usedCookie && !isOriginTrustedForCookieMutation(req)) {
    return null;
  }

  const verified = await verifyAccessToken(token);
  if (!verified) return null;

  const db = await readDb();
  const user = db.users.find((u) => u.id === verified.sub);
  if (!user || user.status !== 'active' || user.emailVerified === false) {
    return null;
  }

  const session = db.sessions.find(
    (s) => s.id === verified.sid && s.userId === user.id && s.active
  );
  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
    return null;
  }

  const role = db.roles.find((r) => r.slug === user.roleSlug);
  const permissions: PermissionKey[] = role ? role.permissions : [];

  return {
    user: sanitizeAdminUser(user),
    permissions,
    sessionId: session.id,
  };
}

export async function requirePermission(
  req: NextRequest,
  permission?: PermissionKey
): Promise<
  | { ok: true; ctx: AuthenticatedContext }
  | { ok: false; status: 401 | 403; error: string }
> {
  const ctx = await authenticateRequest(req);
  if (!ctx) {
    return { ok: false, status: 401, error: 'Authentication required.' };
  }

  if (
    permission &&
    ctx.user.roleSlug !== SYSTEM_ROLE_SLUGS.SUPER_ADMIN &&
    !ctx.permissions.includes(permission)
  ) {
    return {
      ok: false,
      status: 403,
      error: `Permission denied: requires "${permission}".`,
    };
  }

  return { ok: true, ctx };
}

export async function recordAuditLog(
  req: NextRequest,
  actor: { id: string; email: string; name: string },
  entry: {
    action: string;
    resource: string;
    resourceId?: string;
    details: string;
  }
) {
  const log: AuditLogRecord = {
    id: crypto.randomUUID(),
    actorId: actor.id,
    actorEmail: actor.email,
    actorName: actor.name,
    action: entry.action,
    resource: entry.resource,
    resourceId: entry.resourceId,
    details: entry.details,
    ip: getClientIp(req),
    createdAt: new Date().toISOString(),
  };
  await mutateDb((draft) => {
    draft.auditLogs.unshift(log);
    if (draft.auditLogs.length > 500) {
      draft.auditLogs = draft.auditLogs.slice(0, 500);
    }
  });
}

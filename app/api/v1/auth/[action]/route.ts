import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import type { AdminUserRecord, SessionRecord } from '@/packages/shared-types/src/index';
import { SYSTEM_ROLE_SLUGS } from '@/packages/shared-constants/src/index';
import {
  claimSuperAdminSchema,
  loginSchema,
} from '@/packages/shared-validation/src/index';
import {
  ADMIN_COOKIE_NAME,
  authenticateRequest,
  ensureEnvSuperAdminIfConfigured,
  getBootstrapStatus,
  hashPassword,
  recordAuditLog,
  signAccessToken,
  verifyPassword,
} from '@/lib/server/auth';
import { apiError, apiOk, parseSafeJson } from '@/lib/server/api-helpers';
import { mutateDb, readDb } from '@/lib/server/db';
import { checkRateLimit, getClientIp } from '@/lib/server/security';

function setSessionCookie(response: NextResponse, token: string) {
  const isHttps =
    process.env.APP_URL?.startsWith('https://') ||
    process.env.NODE_ENV === 'production';

  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    path: '/',
    maxAge: 60 * 60 * 12,
    ...(isHttps ? { partitioned: true } : {}),
  });
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ action: string }> }
) {
  const { action } = await params;

  if (action === 'bootstrap-status') {
    await ensureEnvSuperAdminIfConfigured();
    const status = await getBootstrapStatus();
    return apiOk(status);
  }

  if (action === 'me') {
    const ctx = await authenticateRequest(req);
    if (!ctx) return apiError('Not authenticated.', 401);
    return apiOk({
      user: ctx.user,
      permissions: ctx.permissions,
      sessionId: ctx.sessionId,
    });
  }

  if (action === 'sessions') {
    const ctx = await authenticateRequest(req);
    if (!ctx) return apiError('Authentication required.', 401);
    const db = await readDb();
    const sessions = db.sessions
      .filter((s) =>
        ctx.user.roleSlug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN
          ? true
          : s.userId === ctx.user.id
      )
      .slice(0, 50);
    return apiOk(sessions);
  }

  return apiError('Unknown auth action.', 404);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ action: string }> }
) {
  const { action } = await params;
  const ip = getClientIp(req);

  if (action === 'bootstrap') {
    await ensureEnvSuperAdminIfConfigured();
    const status = await getBootstrapStatus();
    if (!status.needsBootstrap) {
      return apiError(
        'Initial Super Admin account is already configured. Please sign in.',
        409
      );
    }

    const body = await parseSafeJson(req);
    if (!body.ok) return apiError(body.error, 400);

    const parsed = claimSuperAdminSchema.safeParse(body.data);
    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0]?.message || 'Invalid setup fields.',
        400
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const now = new Date().toISOString();
    const userId = crypto.randomUUID();
    const sessionId = crypto.randomUUID();
    const userAgent = req.headers.get('user-agent') || 'Browser';

    const createdUser: AdminUserRecord = {
      id: userId,
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      passwordHash,
      roleSlug: SYSTEM_ROLE_SLUGS.SUPER_ADMIN,
      status: 'active',
      avatarUrl: '/assets/aistudio/founder-bhim.jpg',
      lastLoginAt: now,
      lastLoginIp: ip,
      loginHistory: [{ timestamp: now, ip, userAgent }],
      createdAt: now,
      updatedAt: now,
    };

    const session: SessionRecord = {
      id: sessionId,
      userId,
      email: createdUser.email,
      roleSlug: createdUser.roleSlug,
      ip,
      userAgent,
      active: true,
      expiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
      createdAt: now,
    };

    let permissions: string[] = [];
    await mutateDb((draft) => {
      if (draft.users.some((u) => u.roleSlug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN)) {
        throw new Error('Bootstrap already completed');
      }
      draft.users.push(createdUser);
      draft.sessions.unshift(session);
      permissions =
        draft.roles.find((r) => r.slug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN)
          ?.permissions ?? [];
    });

    await recordAuditLog(
      req,
      { id: userId, email: createdUser.email, name: createdUser.name },
      {
        action: 'SUPER_ADMIN_CLAIMED',
        resource: 'users',
        resourceId: userId,
        details: 'Initial Super Admin account initialized.',
      }
    );

    const token = await signAccessToken({
      sub: userId,
      email: createdUser.email,
      name: createdUser.name,
      roleSlug: createdUser.roleSlug,
      sid: sessionId,
    });

    const { passwordHash: _omit, ...safeUser } = createdUser;
    void _omit;

    const response = apiOk(
      { token, user: safeUser, permissions, sessionId },
      undefined,
      201
    );
    setSessionCookie(response, token);
    return response;
  }

  if (action === 'login') {
    const rate = checkRateLimit(`login:${ip}`, 15, 5 * 60 * 1000);
    if (!rate.allowed) {
      return apiError('Too many login attempts. Please wait 5 minutes.', 429);
    }

    await ensureEnvSuperAdminIfConfigured();

    const body = await parseSafeJson(req);
    if (!body.ok) return apiError(body.error, 400);

    const parsed = loginSchema.safeParse(body.data);
    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0]?.message || 'Email and password are required.',
        400
      );
    }

    const db = await readDb();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === parsed.data.email.toLowerCase()
    );
    if (!user) {
      return apiError('Invalid email or password.', 401);
    }
    if (user.status !== 'active') {
      return apiError('Your account has been deactivated by an administrator.', 403);
    }

    const validPass = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!validPass) {
      return apiError('Invalid email or password.', 401);
    }

    const now = new Date().toISOString();
    const sessionId = crypto.randomUUID();
    const userAgent = req.headers.get('user-agent') || 'Browser';

    await mutateDb((draft) => {
      const target = draft.users.find((u) => u.id === user.id);
      if (target) {
        target.lastLoginAt = now;
        target.lastLoginIp = ip;
        target.loginHistory = [
          { timestamp: now, ip, userAgent },
          ...(target.loginHistory || []),
        ].slice(0, 20);
        target.updatedAt = now;
      }
      draft.sessions.unshift({
        id: sessionId,
        userId: user.id,
        email: user.email,
        roleSlug: user.roleSlug,
        ip,
        userAgent,
        active: true,
        expiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
        createdAt: now,
      });
      if (draft.sessions.length > 200) {
        draft.sessions = draft.sessions.slice(0, 200);
      }
    });

    await recordAuditLog(
      req,
      { id: user.id, email: user.email, name: user.name },
      {
        action: 'ADMIN_LOGIN',
        resource: 'sessions',
        resourceId: sessionId,
        details: 'Authenticated into StackEarn Admin Panel.',
      }
    );

    const token = await signAccessToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      roleSlug: user.roleSlug,
      sid: sessionId,
    });

    const role = db.roles.find((r) => r.slug === user.roleSlug);
    const { passwordHash: _omit, ...safeUser } = user;
    void _omit;

    const response = apiOk({
      token,
      user: safeUser,
      permissions: role?.permissions ?? [],
      sessionId,
    });
    setSessionCookie(response, token);
    return response;
  }

  if (action === 'logout') {
    const ctx = await authenticateRequest(req);
    if (ctx) {
      await mutateDb((draft) => {
        const sess = draft.sessions.find((s) => s.id === ctx.sessionId);
        if (sess) sess.active = false;
      });
      await recordAuditLog(
        req,
        { id: ctx.user.id, email: ctx.user.email, name: ctx.user.name },
        {
          action: 'ADMIN_LOGOUT',
          resource: 'sessions',
          resourceId: ctx.sessionId,
          details: 'Signed out of Admin Panel.',
        }
      );
    }

    const response = apiOk({ loggedOut: true });
    response.cookies.delete(ADMIN_COOKIE_NAME);
    return response;
  }

  if (action === 'revoke-session') {
    const ctx = await authenticateRequest(req);
    if (!ctx) return apiError('Authentication required.', 401);
    const body = await parseSafeJson<{ sessionId?: string }>(req);
    if (!body.ok || !body.data.sessionId) {
      return apiError('sessionId is required.', 400);
    }
    await mutateDb((draft) => {
      const target = draft.sessions.find((s) => s.id === body.data.sessionId);
      if (
        target &&
        (ctx.user.roleSlug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN ||
          target.userId === ctx.user.id)
      ) {
        target.active = false;
      }
    });
    return apiOk({ revoked: true });
  }

  return apiError('Unknown auth action.', 404);
}

import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import type { AdminUserRecord, SessionRecord } from '@/packages/shared-types/src/index';
import { SYSTEM_ROLE_SLUGS } from '@/packages/shared-constants/src/index';
import {
  claimSuperAdminSchema,
  loginSchema,
  resendVerificationSchema,
  signupSchema,
  verifyEmailSchema,
} from '@/packages/shared-validation/src/index';
import {
  ADMIN_COOKIE_NAME,
  authenticateRequest,
  ensureEnvSuperAdminIfConfigured,
  getBootstrapStatus,
  hashPassword,
  recordAuditLog,
  sanitizeAdminUser,
  signAccessToken,
  verifyPassword,
} from '@/lib/server/auth';
import { apiError, apiOk, parseSafeJson } from '@/lib/server/api-helpers';
import { mutateDb, readDb } from '@/lib/server/db';
import {
  isEmailTransportReady,
  sendVerificationEmail,
} from '@/lib/server/email-service';
import { checkRateLimit, getClientIp } from '@/lib/server/security';

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;

function isRequestHttps(req: NextRequest): boolean {
  const forwardedProto = req.headers.get('x-forwarded-proto');
  if (forwardedProto) {
    return forwardedProto.split(',')[0].trim().toLowerCase() === 'https';
  }
  return req.nextUrl.protocol === 'https:';
}

function setSessionCookie(
  req: NextRequest,
  response: NextResponse,
  token: string
) {
  const isHttps = isRequestHttps(req);
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    path: '/',
    maxAge: 60 * 60 * 12,
    ...(isHttps ? { partitioned: true } : {}),
  });
}

function getRequestOrigin(req: NextRequest): string {
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  const proto = isRequestHttps(req) ? 'https' : 'http';
  if (host) return `${proto}://${host}`;
  return (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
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
      emailVerified: true,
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

    const response = apiOk(
      { token, user: sanitizeAdminUser(createdUser), permissions, sessionId },
      undefined,
      201
    );
    setSessionCookie(req, response, token);
    return response;
  }

  if (action === 'signup') {
    const rate = checkRateLimit(`signup:${ip}`, 10, 5 * 60 * 1000);
    if (!rate.allowed) {
      return apiError('Too many registration attempts. Please wait 5 minutes.', 429);
    }

    const body = await parseSafeJson(req);
    if (!body.ok) return apiError(body.error, 400);

    const parsed = signupSchema.safeParse(body.data);
    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0]?.message || 'Invalid registration fields.',
        400
      );
    }

    const cleanEmail = parsed.data.email.trim().toLowerCase();
    const cleanName = parsed.data.name.trim();
    const passwordHash = await hashPassword(parsed.data.password);
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = sha256Hex(rawToken);
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS).toISOString();

    let userId: string = crypto.randomUUID();
    let duplicateError = '';

    await mutateDb((draft) => {
      const existing = draft.users.find(
        (u) => u.email.toLowerCase() === cleanEmail
      );
      if (existing) {
        if (existing.emailVerified !== false) {
          duplicateError =
            'An account with this email already exists. Please sign in instead.';
          return;
        }
        // Refresh unverified pending account in-place
        existing.name = cleanName;
        existing.passwordHash = passwordHash;
        existing.verificationTokenHash = tokenHash;
        existing.verificationExpiresAt = expiresAt;
        existing.updatedAt = now;
        userId = existing.id;
        return;
      }

      // Public signup ALWAYS assigns non-privileged STAFF_MEMBER role (never super_admin)
      draft.users.push({
        id: userId,
        name: cleanName,
        email: cleanEmail,
        passwordHash,
        roleSlug: SYSTEM_ROLE_SLUGS.STAFF_MEMBER,
        status: 'active',
        emailVerified: false,
        verificationTokenHash: tokenHash,
        verificationExpiresAt: expiresAt,
        loginHistory: [],
        createdAt: now,
        updatedAt: now,
      });
    });

    if (duplicateError) {
      return apiError(duplicateError, 409);
    }

    const verifyUrl = `${getRequestOrigin(req)}/admin/verify-email?token=${encodeURIComponent(rawToken)}`;
    const transportReady = await isEmailTransportReady();
    await sendVerificationEmail({
      toEmail: cleanEmail,
      toName: cleanName,
      verifyUrl,
    });

    await recordAuditLog(
      req,
      { id: userId, email: cleanEmail, name: cleanName },
      {
        action: 'USER_SIGNUP',
        resource: 'users',
        resourceId: userId,
        details: `Registered pending account (${SYSTEM_ROLE_SLUGS.STAFF_MEMBER}) awaiting email verification.`,
      }
    );

    const includeDevLink =
      process.env.NODE_ENV !== 'production' && !transportReady;

    return apiOk(
      {
        registered: true,
        email: cleanEmail,
        requiresVerification: true,
        message: transportReady
          ? 'Account created. Please check your email inbox for the verification link.'
          : 'Account created and awaiting email verification.',
        ...(includeDevLink ? { devVerificationUrl: verifyUrl } : {}),
      },
      undefined,
      201
    );
  }

  if (action === 'verify-email') {
    const body = await parseSafeJson(req);
    if (!body.ok) return apiError(body.error, 400);

    const parsed = verifyEmailSchema.safeParse(body.data);
    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0]?.message || 'Invalid verification token.',
        400
      );
    }

    const tokenHash = sha256Hex(parsed.data.token.trim());
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();

    type VerifyOutcome =
      | { status: 'invalid' }
      | { status: 'already_verified'; email: string; name: string }
      | { status: 'expired'; email: string }
      | { status: 'verified'; userId: string; email: string; name: string };

    const outcome = await mutateDb<VerifyOutcome>((draft) => {
      const target = draft.users.find(
        (u) => u.verificationTokenHash === tokenHash
      );
      if (!target) {
        return { status: 'invalid' };
      }
      if (target.emailVerified === true) {
        return {
          status: 'already_verified',
          email: target.email,
          name: target.name,
        };
      }
      const expMs = target.verificationExpiresAt
        ? new Date(target.verificationExpiresAt).getTime()
        : 0;
      if (!expMs || expMs < nowMs) {
        return { status: 'expired', email: target.email };
      }

      target.emailVerified = true;
      target.status = 'active';
      target.updatedAt = nowIso;
      return {
        status: 'verified',
        userId: target.id,
        email: target.email,
        name: target.name,
      };
    });

    if (outcome.status === 'invalid') {
      return apiError(
        'This verification link is invalid or has been replaced by a newer link.',
        400
      );
    }

    if (outcome.status === 'expired') {
      return NextResponse.json(
        {
          success: false,
          expired: true,
          email: outcome.email,
          error: 'This verification link has expired. Please request a new verification email.',
        },
        { status: 410 }
      );
    }

    if (outcome.status === 'already_verified') {
      return apiOk({
        verified: true,
        alreadyVerified: true,
        email: outcome.email,
        message: 'Your email address is already verified. Redirecting to sign in...',
      });
    }

    await recordAuditLog(
      req,
      { id: outcome.userId, email: outcome.email, name: outcome.name },
      {
        action: 'EMAIL_VERIFIED',
        resource: 'users',
        resourceId: outcome.userId,
        details: 'Verified account email address.',
      }
    );

    return apiOk({
      verified: true,
      alreadyVerified: false,
      email: outcome.email,
      message: 'Email verified successfully. Redirecting you to the login page...',
    });
  }

  if (action === 'resend-verification') {
    const rate = checkRateLimit(`resend-verify:${ip}`, 8, 5 * 60 * 1000);
    if (!rate.allowed) {
      return apiError('Too many verification requests. Please wait 5 minutes.', 429);
    }

    const body = await parseSafeJson(req);
    if (!body.ok) return apiError(body.error, 400);

    const parsed = resendVerificationSchema.safeParse(body.data);
    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0]?.message || 'Valid email is required.',
        400
      );
    }

    const cleanEmail = parsed.data.email.trim().toLowerCase();
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = sha256Hex(rawToken);
    const nowIso = new Date().toISOString();
    const expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS).toISOString();

    type ResendOutcome =
      | { state: 'missing' }
      | { state: 'already_verified' }
      | { state: 'refreshed'; targetName: string };

    const resendOutcome = await mutateDb<ResendOutcome>((draft) => {
      const target = draft.users.find(
        (u) => u.email.toLowerCase() === cleanEmail
      );
      if (!target) {
        return { state: 'missing' };
      }
      if (target.emailVerified !== false) {
        return { state: 'already_verified' };
      }
      target.verificationTokenHash = tokenHash;
      target.verificationExpiresAt = expiresAt;
      target.updatedAt = nowIso;
      return { state: 'refreshed', targetName: target.name };
    });

    if (resendOutcome.state === 'already_verified') {
      return apiOk({
        alreadyVerified: true,
        message: 'This account is already verified. You can sign in directly.',
      });
    }

    if (resendOutcome.state === 'refreshed') {
      const verifyUrl = `${getRequestOrigin(req)}/admin/verify-email?token=${encodeURIComponent(rawToken)}`;
      const transportReady = await isEmailTransportReady();
      await sendVerificationEmail({
        toEmail: cleanEmail,
        toName: resendOutcome.targetName,
        verifyUrl,
      });

      const includeDevLink =
        process.env.NODE_ENV !== 'production' && !transportReady;

      return apiOk({
        sent: true,
        message: 'A new verification link has been sent to your email address.',
        ...(includeDevLink ? { devVerificationUrl: verifyUrl } : {}),
      });
    }

    return apiOk({
      sent: true,
      message:
        'If an unverified account exists for this email, a verification link has been sent.',
    });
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

    if (user.emailVerified === false) {
      return NextResponse.json(
        {
          success: false,
          needsVerification: true,
          email: user.email,
          error:
            'Please verify your email address before signing in. You can resend the verification link below.',
        },
        { status: 403 }
      );
    }

    const now = new Date().toISOString();
    const sessionId = crypto.randomUUID();
    const userAgent = req.headers.get('user-agent') || 'Browser';

    let updatedUser: AdminUserRecord = user;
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
        updatedUser = target;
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

    const latestDb = await readDb();
    const role = latestDb.roles.find((r) => r.slug === user.roleSlug);

    const response = apiOk({
      token,
      user: sanitizeAdminUser(updatedUser),
      permissions: role?.permissions ?? [],
      sessionId,
    });
    setSessionCookie(req, response, token);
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

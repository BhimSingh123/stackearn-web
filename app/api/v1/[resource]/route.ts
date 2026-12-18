import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import type {
  AdminUserRecord,
  BlogRecord,
  IndustryRecord,
  PageRecord,
  ProjectRecord,
  RedirectRuleRecord,
  RoleRecord,
  ServiceRecord,
  TeamMemberRecord,
  TestimonialRecord,
} from '@/packages/shared-types/src/index';
import {
  blogSchema,
  industrySchema,
  projectSchema,
  roleCreateSchema,
  serviceSchema,
  teamMemberSchema,
  testimonialSchema,
  userCreateSchema,
} from '@/packages/shared-validation/src/index';
import {
  authenticateRequest,
  hashPassword,
  recordAuditLog,
  requirePermission,
} from '@/lib/server/auth';
import {
  apiError,
  apiOk,
  paginateList,
  parseSafeJson,
  revalidatePublicSite,
} from '@/lib/server/api-helpers';
import { getDbMode, isMongoConfigured, mutateDb, readDb } from '@/lib/server/db';
import { encryptSecret, sanitizePlainText } from '@/lib/server/security';
import { getPublicNavigationAndFooter } from '@/lib/server/cms-public';
import { matchesPortfolioFilter, matchesSearchQuery } from '@/lib/portfolio-utils';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  const { resource } = await params;
  const sp = req.nextUrl.searchParams;
  const search = (sp.get('search') || '').trim().toLowerCase();
  const status = (sp.get('status') || '').trim().toLowerCase();
  const category = (sp.get('category') || '').trim().toLowerCase();

  if (resource === 'public-bundle') {
    const bundle = await getPublicNavigationAndFooter();
    return apiOk(bundle);
  }

  const authCtx = await authenticateRequest(req);
  const isAdminSession = Boolean(authCtx);
  const db = await readDb();

  switch (resource) {
    case 'pages': {
      let items = [...db.pages];
      if (!isAdminSession) items = items.filter((p) => p.status === 'published');
      if (search) {
        items = items.filter(
          (p) =>
            p.title.toLowerCase().includes(search) ||
            p.slug.toLowerCase().includes(search)
        );
      }
      return apiOk(items);
    }

    case 'services': {
      let items = [...db.services].sort((a, b) => a.order - b.order);
      if (!isAdminSession) items = items.filter((s) => s.status === 'published');
      if (status && status !== 'all') items = items.filter((s) => s.status === status);
      if (search) {
        items = items.filter(
          (s) =>
            s.title.toLowerCase().includes(search) ||
            s.summary.toLowerCase().includes(search)
        );
      }
      return apiOk(items);
    }

    case 'industries': {
      let items = [...db.industries].sort((a, b) => a.order - b.order);
      if (!isAdminSession) items = items.filter((i) => i.status === 'published');
      if (search) {
        items = items.filter(
          (i) =>
            i.name.toLowerCase().includes(search) ||
            i.shortDescription.toLowerCase().includes(search)
        );
      }
      return apiOk(items);
    }

    case 'projects': {
      let items = [...db.projects].sort((a, b) => a.order - b.order);
      if (!isAdminSession) items = items.filter((p) => p.status === 'published');
      if (status && status !== 'all') items = items.filter((p) => p.status === status);
      const platformFilter = (sp.get('platform') || '').trim().toLowerCase();
      if (platformFilter && platformFilter !== 'all') {
        items = items.filter((p) =>
          (p.platform || '').toLowerCase().includes(platformFilter)
        );
      }
      if (sp.get('featured') === 'true') {
        items = items.filter((p) => p.featured);
      }
      if (category && category !== 'all') {
        items = items.filter(
          (p) =>
            p.category.toLowerCase() === category ||
            matchesPortfolioFilter(p, category)
        );
      }
      if (search) {
        items = items.filter((p) => matchesSearchQuery(p, search));
      }
      const paged = paginateList(items, sp.get('page'), sp.get('limit'), 50);
      return apiOk(paged.items, paged.meta);
    }

    case 'blogs': {
      let items = [...db.blogs].sort((a, b) =>
        (b.publishedAt || b.createdAt).localeCompare(a.publishedAt || a.createdAt)
      );
      if (!isAdminSession) items = items.filter((b) => b.status === 'published');
      if (status && status !== 'all') items = items.filter((b) => b.status === status);
      if (category && category !== 'all') {
        items = items.filter((b) => b.category.toLowerCase() === category);
      }
      if (search) {
        items = items.filter(
          (b) =>
            b.title.toLowerCase().includes(search) ||
            b.excerpt.toLowerCase().includes(search)
        );
      }
      const paged = paginateList(items, sp.get('page'), sp.get('limit'), 30);
      return apiOk(paged.items, paged.meta);
    }

    case 'team': {
      let items = [...db.teamMembers].sort((a, b) => a.order - b.order);
      if (!isAdminSession) items = items.filter((m) => m.status === 'published');
      return apiOk(items);
    }

    case 'testimonials': {
      let items = [...db.testimonials].sort((a, b) => a.order - b.order);
      if (!isAdminSession) items = items.filter((t) => t.status === 'published');
      return apiOk(items);
    }

    case 'featured-app':
      return apiOk(db.featuredApp);

    case 'footer':
      return apiOk(db.footer);

    case 'navigation':
      return apiOk(db.navigation);

    case 'popups':
      return apiOk(db.popup);

    case 'seo':
      return apiOk({
        settings: db.seoSettings,
        redirects: db.redirects,
      });

    case 'settings': {
      const auth = await requirePermission(req, 'settings:manage');
      if (!auth.ok) {
        // Forms & Security managers may read settings
        const secAuth = await requirePermission(req, 'security:manage');
        const formAuth = await requirePermission(req, 'forms:manage');
        const emailAuth = await requirePermission(req, 'email:manage');
        if (!secAuth.ok && !formAuth.ok && !emailAuth.ok) {
          return apiError(auth.error, auth.status);
        }
      }
      if (sp.get('backup') === 'json') {
        const superCheck = await requirePermission(req, 'settings:manage');
        if (!superCheck.ok) return apiError(superCheck.error, superCheck.status);
        const safeExport = { ...db, encryptedSecrets: {}, users: db.users.map(({ passwordHash: _p, ...u }) => { void _p; return u; }) };
        return new NextResponse(JSON.stringify(safeExport, null, 2), {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Content-Disposition': `attachment; filename="stackearn-cms-backup-${new Date().toISOString().slice(0, 10)}.json"`,
          },
        });
      }
      return apiOk({
        settings: {
          ...db.siteSettings,
          securitySettings: {
            ...db.siteSettings.securitySettings,
            hasTurnstileSecret: Boolean(
              process.env.TURNSTILE_SECRET_KEY?.trim() ||
                db.encryptedSecrets.turnstileSecretKey
            ),
          },
        },
        database: {
          mode: getDbMode(),
          mongoConfigured: isMongoConfigured(),
        },
      });
    }

    case 'users': {
      const auth = await requirePermission(req, 'users:manage');
      if (!auth.ok) {
        // Lead assign dropdown needs basic staff list when leads:assign is allowed
        const leadAuth = await requirePermission(req, 'leads:read');
        if (!leadAuth.ok) return apiError(auth.error, auth.status);
      }
      const safeUsers = db.users.map(({ passwordHash: _omit, ...u }) => {
        void _omit;
        return u;
      });
      return apiOk(safeUsers);
    }

    case 'roles': {
      const auth = await requirePermission(req, 'roles:manage');
      if (!auth.ok) {
        const userAuth = await requirePermission(req, 'users:manage');
        if (!userAuth.ok) return apiError(auth.error, auth.status);
      }
      return apiOk(db.roles);
    }

    case 'audit-logs': {
      const auth = await requirePermission(req, 'audit:view');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const actionFilter = (sp.get('action') || '').trim().toLowerCase();
      let logs = [...db.auditLogs];
      if (actionFilter) {
        logs = logs.filter((l) => l.action.toLowerCase().includes(actionFilter));
      }
      if (search) {
        logs = logs.filter(
          (l) =>
            l.actorEmail.toLowerCase().includes(search) ||
            l.details.toLowerCase().includes(search) ||
            l.resource.toLowerCase().includes(search)
        );
      }
      const paged = paginateList(logs, sp.get('page'), sp.get('limit'), 30);
      return apiOk(paged.items, paged.meta);
    }

    default:
      return apiError(`Unknown resource "${resource}".`, 404);
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  const { resource } = await params;
  const body = await parseSafeJson<Record<string, unknown>>(req);
  if (!body.ok) return apiError(body.error, 400);
  const now = new Date().toISOString();

  switch (resource) {
    case 'projects': {
      const auth = await requirePermission(req, 'projects:write');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const parsed = projectSchema.safeParse(body.data);
      if (!parsed.success) {
        return apiError(parsed.error.issues[0]?.message || 'Invalid project data.', 400);
      }
      let created!: ProjectRecord;
      try {
        await mutateDb((draft) => {
          if (draft.projects.some((p) => p.slug === parsed.data.slug)) {
            throw new Error('A project with this slug already exists.');
          }
          created = {
            id: crypto.randomUUID(),
            ...parsed.data,
            createdAt: now,
            updatedAt: now,
          };
          draft.projects.push(created);
        });
      } catch (e) {
        return apiError(e instanceof Error ? e.message : 'Unable to save project.', 409);
      }
      await recordAuditLog(req, auth.ctx.user, {
        action: 'PROJECT_CREATED',
        resource: 'projects',
        resourceId: created.id,
        details: `Created project "${created.title}" (${created.status})`,
      });
      revalidatePublicSite(['/', '/portfolio', `/portfolio/${created.slug}`, '/sitemap.xml']);
      return apiOk(created, undefined, 201);
    }

    case 'services': {
      const auth = await requirePermission(req, 'services:write');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const parsed = serviceSchema.safeParse(body.data);
      if (!parsed.success) {
        return apiError(parsed.error.issues[0]?.message || 'Invalid service data.', 400);
      }
      let created!: ServiceRecord;
      try {
        await mutateDb((draft) => {
          if (draft.services.some((s) => s.slug === parsed.data.slug)) {
            throw new Error('A service with this slug already exists.');
          }
          created = {
            id: crypto.randomUUID(),
            ...parsed.data,
            createdAt: now,
            updatedAt: now,
          };
          draft.services.push(created);
        });
      } catch (e) {
        return apiError(e instanceof Error ? e.message : 'Unable to save service.', 409);
      }
      await recordAuditLog(req, auth.ctx.user, {
        action: 'SERVICE_CREATED',
        resource: 'services',
        resourceId: created.id,
        details: `Created service "${created.title}"`,
      });
      revalidatePublicSite(['/services', `/services/${created.slug}`]);
      return apiOk(created, undefined, 201);
    }

    case 'industries': {
      const auth = await requirePermission(req, 'industries:write');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const parsed = industrySchema.safeParse(body.data);
      if (!parsed.success) {
        return apiError(parsed.error.issues[0]?.message || 'Invalid industry data.', 400);
      }
      let created!: IndustryRecord;
      try {
        await mutateDb((draft) => {
          if (draft.industries.some((i) => i.slug === parsed.data.slug)) {
            throw new Error('An industry with this slug already exists.');
          }
          created = {
            id: crypto.randomUUID(),
            ...parsed.data,
            createdAt: now,
            updatedAt: now,
          };
          draft.industries.push(created);
        });
      } catch (e) {
        return apiError(e instanceof Error ? e.message : 'Unable to save industry.', 409);
      }
      await recordAuditLog(req, auth.ctx.user, {
        action: 'INDUSTRY_CREATED',
        resource: 'industries',
        resourceId: created.id,
        details: `Created industry "${created.name}"`,
      });
      revalidatePublicSite(['/industries', `/industries/${created.slug}`]);
      return apiOk(created, undefined, 201);
    }

    case 'blogs': {
      const auth = await requirePermission(req, 'blogs:write');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const parsed = blogSchema.safeParse(body.data);
      if (!parsed.success) {
        return apiError(parsed.error.issues[0]?.message || 'Invalid blog data.', 400);
      }
      let created!: BlogRecord;
      try {
        await mutateDb((draft) => {
          if (draft.blogs.some((b) => b.slug === parsed.data.slug)) {
            throw new Error('A blog post with this slug already exists.');
          }
          created = {
            id: crypto.randomUUID(),
            ...parsed.data,
            views: 0,
            publishedAt:
              parsed.data.status === 'published' ? now.slice(0, 10) : undefined,
            createdAt: now,
            updatedAt: now,
          };
          draft.blogs.unshift(created);
        });
      } catch (e) {
        return apiError(e instanceof Error ? e.message : 'Unable to create blog.', 409);
      }
      await recordAuditLog(req, auth.ctx.user, {
        action: 'BLOG_CREATED',
        resource: 'blogs',
        resourceId: created.id,
        details: `Created blog "${created.title}" (${created.status})`,
      });
      revalidatePublicSite(['/blog', `/blog/${created.slug}`]);
      return apiOk(created, undefined, 201);
    }

    case 'pages': {
      const auth = await requirePermission(req, 'pages:write');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const slug = sanitizePlainText(String(body.data.slug || ''), 140)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const title = sanitizePlainText(String(body.data.title || ''), 160);
      if (!slug || !title) {
        return apiError('Page title and slug are required.', 400);
      }
      let created!: PageRecord;
      try {
        await mutateDb((draft) => {
          if (draft.pages.some((p) => p.slug === slug)) {
            throw new Error('A page with this slug already exists.');
          }
          created = {
            id: crypto.randomUUID(),
            slug,
            title,
            subtitle: sanitizePlainText(String(body.data.subtitle || ''), 240),
            status:
              body.data.status === 'draft' || body.data.status === 'archived'
                ? body.data.status
                : 'published',
            heroBadge: sanitizePlainText(String(body.data.heroBadge || ''), 120),
            heroHeadline: sanitizePlainText(String(body.data.heroHeadline || ''), 240),
            heroDescription: sanitizePlainText(String(body.data.heroDescription || ''), 600),
            bodyMarkdown: sanitizePlainText(String(body.data.bodyMarkdown || ''), 20000),
            seoTitle: sanitizePlainText(String(body.data.seoTitle || title), 180),
            metaDescription: sanitizePlainText(
              String(body.data.metaDescription || title),
              320
            ),
            canonicalUrl: sanitizePlainText(
              String(body.data.canonicalUrl || `/${slug}`),
              240
            ),
            updatedBy: auth.ctx.user.name,
            createdAt: now,
            updatedAt: now,
          };
          draft.pages.push(created);
        });
      } catch (e) {
        return apiError(e instanceof Error ? e.message : 'Unable to create page.', 409);
      }
      await recordAuditLog(req, auth.ctx.user, {
        action: 'PAGE_CREATED',
        resource: 'pages',
        resourceId: created.id,
        details: `Created CMS page "/${created.slug}"`,
      });
      revalidatePublicSite([`/${created.slug}`]);
      return apiOk(created, undefined, 201);
    }

    case 'team': {
      const auth = await requirePermission(req, 'team:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const parsed = teamMemberSchema.safeParse(body.data);
      if (!parsed.success) {
        return apiError(parsed.error.issues[0]?.message || 'Invalid team member.', 400);
      }
      const created: TeamMemberRecord = {
        id: crypto.randomUUID(),
        ...parsed.data,
        createdAt: now,
        updatedAt: now,
      };
      await mutateDb((draft) => {
        draft.teamMembers.push(created);
      });
      await recordAuditLog(req, auth.ctx.user, {
        action: 'TEAM_CREATED',
        resource: 'team_members',
        resourceId: created.id,
        details: `Added team member "${created.name}"`,
      });
      revalidatePublicSite(['/about']);
      return apiOk(created, undefined, 201);
    }

    case 'testimonials': {
      const auth = await requirePermission(req, 'testimonials:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const parsed = testimonialSchema.safeParse(body.data);
      if (!parsed.success) {
        return apiError(parsed.error.issues[0]?.message || 'Invalid testimonial.', 400);
      }
      const created: TestimonialRecord = {
        id: crypto.randomUUID(),
        ...parsed.data,
        createdAt: now,
        updatedAt: now,
      };
      await mutateDb((draft) => {
        draft.testimonials.push(created);
      });
      await recordAuditLog(req, auth.ctx.user, {
        action: 'TESTIMONIAL_CREATED',
        resource: 'testimonials',
        resourceId: created.id,
        details: `Added testimonial from "${created.clientName}"`,
      });
      revalidatePublicSite(['/']);
      return apiOk(created, undefined, 201);
    }

    case 'seo': {
      const auth = await requirePermission(req, 'seo:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const fromPath = sanitizePlainText(String(body.data.fromPath || ''), 240);
      const toPath = sanitizePlainText(String(body.data.toPath || ''), 240);
      if (!fromPath.startsWith('/') || !toPath) {
        return apiError('Both fromPath and toPath are required.', 400);
      }
      const rule: RedirectRuleRecord = {
        id: crypto.randomUUID(),
        fromPath,
        toPath,
        statusCode: body.data.statusCode === 302 ? 302 : 301,
        active: body.data.active !== false,
        createdAt: now,
      };
      await mutateDb((draft) => {
        draft.redirects.unshift(rule);
      });
      await recordAuditLog(req, auth.ctx.user, {
        action: 'REDIRECT_CREATED',
        resource: 'redirects',
        resourceId: rule.id,
        details: `Added ${rule.statusCode} redirect ${rule.fromPath} -> ${rule.toPath}`,
      });
      return apiOk(rule, undefined, 201);
    }

    case 'users': {
      const auth = await requirePermission(req, 'users:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const parsed = userCreateSchema.safeParse(body.data);
      if (!parsed.success) {
        return apiError(parsed.error.issues[0]?.message || 'Invalid user data.', 400);
      }
      const passwordHash = await hashPassword(parsed.data.password);
      const user: AdminUserRecord = {
        id: crypto.randomUUID(),
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        passwordHash,
        roleSlug: parsed.data.roleSlug,
        status: parsed.data.status,
        loginHistory: [],
        createdAt: now,
        updatedAt: now,
      };
      try {
        await mutateDb((draft) => {
          if (draft.users.some((u) => u.email.toLowerCase() === user.email)) {
            throw new Error('A user with this email already exists.');
          }
          if (!draft.roles.some((r) => r.slug === user.roleSlug)) {
            throw new Error('Selected role does not exist.');
          }
          draft.users.push(user);
        });
      } catch (e) {
        return apiError(e instanceof Error ? e.message : 'Unable to create user.', 409);
      }
      await recordAuditLog(req, auth.ctx.user, {
        action: 'USER_CREATED',
        resource: 'users',
        resourceId: user.id,
        details: `Created admin user ${user.email} (${user.roleSlug})`,
      });
      const { passwordHash: _omit, ...safeUser } = user;
      void _omit;
      return apiOk(safeUser, undefined, 201);
    }

    case 'roles': {
      const auth = await requirePermission(req, 'roles:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const parsed = roleCreateSchema.safeParse(body.data);
      if (!parsed.success) {
        return apiError(parsed.error.issues[0]?.message || 'Invalid role data.', 400);
      }
      const role: RoleRecord = {
        id: crypto.randomUUID(),
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description,
        isSystem: false,
        permissions: parsed.data.permissions,
        createdAt: now,
        updatedAt: now,
      };
      try {
        await mutateDb((draft) => {
          if (draft.roles.some((r) => r.slug === role.slug)) {
            throw new Error('Role slug already exists.');
          }
          draft.roles.push(role);
        });
      } catch (e) {
        return apiError(e instanceof Error ? e.message : 'Unable to create role.', 409);
      }
      await recordAuditLog(req, auth.ctx.user, {
        action: 'ROLE_CREATED',
        resource: 'roles',
        resourceId: role.id,
        details: `Created custom role "${role.name}"`,
      });
      return apiOk(role, undefined, 201);
    }

    default:
      return apiError(`POST not supported on "${resource}".`, 405);
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  const { resource } = await params;
  const body = await parseSafeJson<Record<string, unknown>>(req);
  if (!body.ok) return apiError(body.error, 400);
  const now = new Date().toISOString();

  switch (resource) {
    case 'featured-app': {
      const auth = await requirePermission(req, 'featured_app:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      let updated = null;
      await mutateDb((draft) => {
        draft.featuredApp = {
          ...draft.featuredApp,
          ...body.data,
          updatedAt: now,
        };
        updated = draft.featuredApp;
      });
      await recordAuditLog(req, auth.ctx.user, {
        action: 'FEATURED_APP_UPDATED',
        resource: 'featured_apps',
        details: 'Updated Beego Live Featured App banner & links.',
      });
      revalidatePublicSite(['/']);
      return apiOk(updated);
    }

    case 'footer': {
      const auth = await requirePermission(req, 'footer:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      let updated = null;
      await mutateDb((draft) => {
        draft.footer = {
          ...draft.footer,
          ...body.data,
          updatedAt: now,
        };
        updated = draft.footer;
      });
      await recordAuditLog(req, auth.ctx.user, {
        action: 'FOOTER_UPDATED',
        resource: 'footer_settings',
        details: 'Updated global footer navigation and company details.',
      });
      revalidatePublicSite(['/']);
      return apiOk(updated);
    }

    case 'navigation': {
      const auth = await requirePermission(req, 'navigation:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      let updated = null;
      await mutateDb((draft) => {
        draft.navigation = {
          ...draft.navigation,
          ...body.data,
          updatedAt: now,
        };
        updated = draft.navigation;
      });
      await recordAuditLog(req, auth.ctx.user, {
        action: 'NAVIGATION_UPDATED',
        resource: 'navigation',
        details: 'Updated header navigation links and mega-menu settings.',
      });
      revalidatePublicSite(['/']);
      return apiOk(updated);
    }

    case 'popups': {
      const auth = await requirePermission(req, 'popups:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      let updated = null;
      await mutateDb((draft) => {
        draft.popup = {
          ...draft.popup,
          ...body.data,
          updatedAt: now,
        };
        updated = draft.popup;
      });
      await recordAuditLog(req, auth.ctx.user, {
        action: 'POPUP_UPDATED',
        resource: 'popup_settings',
        details: 'Updated homepage promotional popup settings.',
      });
      revalidatePublicSite(['/']);
      return apiOk(updated);
    }

    case 'seo': {
      const auth = await requirePermission(req, 'seo:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      let updated = null;
      await mutateDb((draft) => {
        draft.seoSettings = {
          ...draft.seoSettings,
          ...body.data,
          updatedAt: now,
        };
        updated = draft.seoSettings;
      });
      await recordAuditLog(req, auth.ctx.user, {
        action: 'SEO_SETTINGS_UPDATED',
        resource: 'seo_settings',
        details: 'Updated global SEO defaults & tracking identifiers.',
      });
      revalidatePublicSite(['/', '/sitemap.xml', '/robots.txt']);
      return apiOk(updated);
    }

    case 'settings': {
      const settingsAuth = await requirePermission(req, 'settings:manage');
      const secAuth = await requirePermission(req, 'security:manage');
      const formsAuth = await requirePermission(req, 'forms:manage');
      const emailAuth = await requirePermission(req, 'email:manage');
      if (!settingsAuth.ok && !secAuth.ok && !formsAuth.ok && !emailAuth.ok) {
        return apiError('Permission denied.', 403);
      }

      const actor = (
        settingsAuth.ok
          ? settingsAuth.ctx
          : secAuth.ok
            ? secAuth.ctx
            : formsAuth.ok
              ? formsAuth.ctx
              : (emailAuth as { ok: true; ctx: { user: { id: string; email: string; name: string } } }).ctx
      ).user;

      const { turnstileSecretKey, smtpPass, ...rest } = body.data as Record<string, unknown>;
      let updated = null;

      await mutateDb((draft) => {
        if (typeof turnstileSecretKey === 'string' && turnstileSecretKey.trim()) {
          draft.encryptedSecrets.turnstileSecretKey = encryptSecret(
            turnstileSecretKey.trim()
          );
        }
        if (typeof smtpPass === 'string' && smtpPass.trim()) {
          draft.encryptedSecrets.smtpPass = encryptSecret(smtpPass.trim());
        }
        draft.siteSettings = {
          ...draft.siteSettings,
          ...rest,
          securitySettings: {
            ...draft.siteSettings.securitySettings,
            ...((rest.securitySettings as Record<string, unknown>) || {}),
            hasTurnstileSecret: Boolean(
              process.env.TURNSTILE_SECRET_KEY?.trim() ||
                draft.encryptedSecrets.turnstileSecretKey
            ),
          },
          emailSettings: {
            ...draft.siteSettings.emailSettings,
            ...((rest.emailSettings as Record<string, unknown>) || {}),
          },
          updatedAt: now,
        };
        updated = draft.siteSettings;
      });

      await recordAuditLog(req, actor, {
        action: 'SITE_SETTINGS_UPDATED',
        resource: 'site_settings',
        details: 'Updated global website, forms, email, or security settings.',
      });
      revalidatePublicSite(['/']);
      return apiOk(updated);
    }

    default:
      return apiError(`PUT not supported on "${resource}".`, 405);
  }
}

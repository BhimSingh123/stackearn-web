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
  apiOkPublicCached,
  buildPrivateHeaders,
  handleApiError,
  paginateList,
  parseSafeJson,
  revalidatePublicSite,
} from '@/lib/server/api-helpers';
import { CMS_TAGS, getPublicNavigationAndFooter } from '@/lib/server/cms-public';
import { REDIS_CMS_KEYS } from '@/lib/server/redis-cache';
import {
  repoCreateBlog,
  repoCreateIndustry,
  repoCreatePage,
  repoCreateProject,
  repoCreateRedirect,
  repoCreateRole,
  repoCreateService,
  repoCreateTeamMember,
  repoCreateTestimonial,
  repoCreateUser,
  repoExportSanitizedBackup,
  repoGetSeoBundle,
  repoGetSingleton,
  repoGetSiteSettingsAdmin,
  repoListAuditLogs,
  repoListBlogs,
  repoListIndustries,
  repoListPages,
  repoListProjects,
  repoListRoles,
  repoListServices,
  repoListTeamMembers,
  repoListTestimonials,
  repoListUsersSafe,
  repoUpdateFeaturedApp,
  repoUpdateFooter,
  repoUpdateNavigation,
  repoUpdatePopup,
  repoUpdateSeoSettings,
  repoUpdateSiteSettings,
} from '@/lib/server/mongo-repo';
import { sanitizePlainText } from '@/lib/server/security';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  try {
    const { resource } = await params;
    const sp = req.nextUrl.searchParams;
    const search = (sp.get('search') || '').trim().toLowerCase();
    const status = (sp.get('status') || '').trim().toLowerCase();
    const category = (sp.get('category') || '').trim().toLowerCase();

    if (resource === 'public-bundle') {
      const bundle = await getPublicNavigationAndFooter();
      return apiOkPublicCached(bundle);
    }

    const authCtx = await authenticateRequest(req);
    const isAdminSession = Boolean(authCtx);
    const respondPublicOrAdmin = <T,>(
      data: T,
      meta?: { total?: number; page?: number; limit?: number; totalPages?: number }
    ) =>
      isAdminSession
        ? apiOk(data, meta, 200, { Vary: 'Authorization, Cookie' })
        : apiOkPublicCached(data, meta);

    switch (resource) {
      case 'pages': {
        const items = await repoListPages({ isAdmin: isAdminSession, search });
        return respondPublicOrAdmin(items);
      }

      case 'services': {
        const items = await repoListServices({
          isAdmin: isAdminSession,
          status,
          search,
        });
        return respondPublicOrAdmin(items);
      }

      case 'industries': {
        const items = await repoListIndustries({ isAdmin: isAdminSession, search });
        return respondPublicOrAdmin(items);
      }

      case 'projects': {
        const items = await repoListProjects({
          isAdmin: isAdminSession,
          status,
          platform: (sp.get('platform') || '').trim().toLowerCase(),
          featuredOnly: sp.get('featured') === 'true',
          category,
          search,
        });
        const paged = paginateList(items, sp.get('page'), sp.get('limit'), 50);
        return respondPublicOrAdmin(paged.items, paged.meta);
      }

      case 'blogs': {
        const items = await repoListBlogs({
          isAdmin: isAdminSession,
          status,
          category,
          search,
        });
        const paged = paginateList(items, sp.get('page'), sp.get('limit'), 30);
        return respondPublicOrAdmin(paged.items, paged.meta);
      }

      case 'team': {
        const items = await repoListTeamMembers(isAdminSession);
        return respondPublicOrAdmin(items);
      }

      case 'testimonials': {
        const items = await repoListTestimonials(isAdminSession);
        return respondPublicOrAdmin(items);
      }

      case 'featured-app':
        return respondPublicOrAdmin(await repoGetSingleton('featuredApp'));

      case 'footer':
        return respondPublicOrAdmin(await repoGetSingleton('footer'));

      case 'navigation':
        return respondPublicOrAdmin(await repoGetSingleton('navigation'));

      case 'popups':
        return respondPublicOrAdmin(await repoGetSingleton('popup'));

      case 'seo':
        return respondPublicOrAdmin(await repoGetSeoBundle());

      case 'settings': {
        const auth = await requirePermission(req, 'settings:manage');
        if (!auth.ok) {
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
          const safeExport = await repoExportSanitizedBackup();
          return new NextResponse(JSON.stringify(safeExport, null, 2), {
            status: 200,
            headers: buildPrivateHeaders({
              'Content-Type': 'application/json',
              'Content-Disposition': `attachment; filename="stackearn-cms-backup-${new Date().toISOString().slice(0, 10)}.json"`,
            }),
          });
        }
        return apiOk(await repoGetSiteSettingsAdmin());
      }

      case 'users': {
        const auth = await requirePermission(req, 'users:manage');
        if (!auth.ok) {
          const leadAuth = await requirePermission(req, 'leads:read');
          if (!leadAuth.ok) return apiError(auth.error, auth.status);
        }
        return apiOk(await repoListUsersSafe());
      }

      case 'roles': {
        const auth = await requirePermission(req, 'roles:manage');
        if (!auth.ok) {
          const userAuth = await requirePermission(req, 'users:manage');
          if (!userAuth.ok) return apiError(auth.error, auth.status);
        }
        return apiOk(await repoListRoles());
      }

      case 'audit-logs': {
        const auth = await requirePermission(req, 'audit:view');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const actionFilter = (sp.get('action') || '').trim().toLowerCase();
        const logs = await repoListAuditLogs({ action: actionFilter, search });
        const paged = paginateList(logs, sp.get('page'), sp.get('limit'), 30);
        return apiOk(paged.items, paged.meta);
      }

      default:
        return apiError(`Unknown resource "${resource}".`, 404);
    }
  } catch (err) {
    return handleApiError(err, 'Unable to load requested resource.');
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  try {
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
        const record: ProjectRecord = {
          id: crypto.randomUUID(),
          ...parsed.data,
          createdAt: now,
          updatedAt: now,
        };
        const created = await repoCreateProject(record);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'PROJECT_CREATED',
          resource: 'projects',
          resourceId: created.id,
          details: `Created project "${created.title}" (${created.status})`,
        });
        await revalidatePublicSite(
          ['/', '/portfolio', `/portfolio/${created.slug}`, '/sitemap.xml'],
          [CMS_TAGS.projects],
          [REDIS_CMS_KEYS.projects, `stackearn:cms:project:${created.slug}:v1`]
        );
        return apiOk(created, undefined, 201);
      }

      case 'services': {
        const auth = await requirePermission(req, 'services:write');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const parsed = serviceSchema.safeParse(body.data);
        if (!parsed.success) {
          return apiError(parsed.error.issues[0]?.message || 'Invalid service data.', 400);
        }
        const record: ServiceRecord = {
          id: crypto.randomUUID(),
          ...parsed.data,
          createdAt: now,
          updatedAt: now,
        };
        const created = await repoCreateService(record);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'SERVICE_CREATED',
          resource: 'services',
          resourceId: created.id,
          details: `Created service "${created.title}"`,
        });
        await revalidatePublicSite(
          ['/', '/services', `/services/${created.slug}`, '/sitemap.xml'],
          [CMS_TAGS.services, CMS_TAGS.publicBundle],
          [REDIS_CMS_KEYS.services, REDIS_CMS_KEYS.publicBundle, `stackearn:cms:service:${created.slug}:v1`]
        );
        return apiOk(created, undefined, 201);
      }

      case 'industries': {
        const auth = await requirePermission(req, 'industries:write');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const parsed = industrySchema.safeParse(body.data);
        if (!parsed.success) {
          return apiError(parsed.error.issues[0]?.message || 'Invalid industry data.', 400);
        }
        const record: IndustryRecord = {
          id: crypto.randomUUID(),
          ...parsed.data,
          createdAt: now,
          updatedAt: now,
        };
        const created = await repoCreateIndustry(record);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'INDUSTRY_CREATED',
          resource: 'industries',
          resourceId: created.id,
          details: `Created industry "${created.name}"`,
        });
        await revalidatePublicSite(
          ['/', '/industries', `/industries/${created.slug}`, '/sitemap.xml'],
          [CMS_TAGS.industries],
          [REDIS_CMS_KEYS.industries, `stackearn:cms:industry:${created.slug}:v1`]
        );
        return apiOk(created, undefined, 201);
      }

      case 'blogs': {
        const auth = await requirePermission(req, 'blogs:write');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const parsed = blogSchema.safeParse(body.data);
        if (!parsed.success) {
          return apiError(parsed.error.issues[0]?.message || 'Invalid blog data.', 400);
        }
        const record: BlogRecord = {
          id: crypto.randomUUID(),
          ...parsed.data,
          views: 0,
          publishedAt:
            parsed.data.status === 'published' ? now.slice(0, 10) : undefined,
          createdAt: now,
          updatedAt: now,
        };
        const created = await repoCreateBlog(record);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'BLOG_CREATED',
          resource: 'blogs',
          resourceId: created.id,
          details: `Created blog "${created.title}" (${created.status})`,
        });
        await revalidatePublicSite(
          ['/', '/blog', `/blog/${created.slug}`, '/sitemap.xml'],
          [CMS_TAGS.blogs],
          [REDIS_CMS_KEYS.blogs, `stackearn:cms:blog:${created.slug}:v1`]
        );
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
        const record: PageRecord = {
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
        const created = await repoCreatePage(record);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'PAGE_CREATED',
          resource: 'pages',
          resourceId: created.id,
          details: `Created CMS page "/${created.slug}"`,
        });
        await revalidatePublicSite(
          [`/${created.slug}`],
          [CMS_TAGS.pages],
          [`stackearn:cms:page:${created.slug}:v1`]
        );
        return apiOk(created, undefined, 201);
      }

      case 'team': {
        const auth = await requirePermission(req, 'team:manage');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const parsed = teamMemberSchema.safeParse(body.data);
        if (!parsed.success) {
          return apiError(parsed.error.issues[0]?.message || 'Invalid team member.', 400);
        }
        const record: TeamMemberRecord = {
          id: crypto.randomUUID(),
          ...parsed.data,
          createdAt: now,
          updatedAt: now,
        };
        const created = await repoCreateTeamMember(record);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'TEAM_CREATED',
          resource: 'team_members',
          resourceId: created.id,
          details: `Added team member "${created.name}"`,
        });
        await revalidatePublicSite(['/about'], [CMS_TAGS.team], [REDIS_CMS_KEYS.team]);
        return apiOk(created, undefined, 201);
      }

      case 'testimonials': {
        const auth = await requirePermission(req, 'testimonials:manage');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const parsed = testimonialSchema.safeParse(body.data);
        if (!parsed.success) {
          return apiError(parsed.error.issues[0]?.message || 'Invalid testimonial.', 400);
        }
        const record: TestimonialRecord = {
          id: crypto.randomUUID(),
          ...parsed.data,
          createdAt: now,
          updatedAt: now,
        };
        const created = await repoCreateTestimonial(record);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'TESTIMONIAL_CREATED',
          resource: 'testimonials',
          resourceId: created.id,
          details: `Added testimonial from "${created.clientName}"`,
        });
        await revalidatePublicSite(
          ['/'],
          [CMS_TAGS.testimonials],
          [REDIS_CMS_KEYS.testimonials]
        );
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
        const created = await repoCreateRedirect(rule);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'REDIRECT_CREATED',
          resource: 'redirects',
          resourceId: created.id,
          details: `Added ${created.statusCode} redirect ${created.fromPath} -> ${created.toPath}`,
        });
        await revalidatePublicSite(
          ['/'],
          [CMS_TAGS.publicBundle, CMS_TAGS.site],
          [REDIS_CMS_KEYS.publicBundle]
        );
        return apiOk(created, undefined, 201);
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
          emailVerified: true,
          loginHistory: [],
          createdAt: now,
          updatedAt: now,
        };
        const safeUser = await repoCreateUser(user);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'USER_CREATED',
          resource: 'users',
          resourceId: user.id,
          details: `Created admin user ${user.email} (${user.roleSlug})`,
        });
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
        const created = await repoCreateRole(role);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'ROLE_CREATED',
          resource: 'roles',
          resourceId: created.id,
          details: `Created custom role "${created.name}"`,
        });
        return apiOk(created, undefined, 201);
      }

      default:
        return apiError(`POST not supported on "${resource}".`, 405);
    }
  } catch (err) {
    return handleApiError(err, 'Unable to create record.');
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  try {
    const { resource } = await params;
    const body = await parseSafeJson<Record<string, unknown>>(req);
    if (!body.ok) return apiError(body.error, 400);

    switch (resource) {
      case 'featured-app': {
        const auth = await requirePermission(req, 'featured_app:manage');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const updated = await repoUpdateFeaturedApp(body.data);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'FEATURED_APP_UPDATED',
          resource: 'featured_apps',
          details: 'Updated Beego Live Featured App banner & links.',
        });
        await revalidatePublicSite(
          ['/'],
          [CMS_TAGS.publicBundle, CMS_TAGS.site],
          [REDIS_CMS_KEYS.publicBundle]
        );
        return apiOk(updated);
      }

      case 'footer': {
        const auth = await requirePermission(req, 'footer:manage');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const updated = await repoUpdateFooter(body.data);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'FOOTER_UPDATED',
          resource: 'footer_settings',
          details: 'Updated global footer navigation and company details.',
        });
        await revalidatePublicSite(
          ['/'],
          [CMS_TAGS.publicBundle, CMS_TAGS.site],
          [REDIS_CMS_KEYS.publicBundle]
        );
        return apiOk(updated);
      }

      case 'navigation': {
        const auth = await requirePermission(req, 'navigation:manage');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const updated = await repoUpdateNavigation(body.data);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'NAVIGATION_UPDATED',
          resource: 'navigation',
          details: 'Updated header navigation links and mega-menu settings.',
        });
        await revalidatePublicSite(
          ['/'],
          [CMS_TAGS.publicBundle, CMS_TAGS.site],
          [REDIS_CMS_KEYS.publicBundle]
        );
        return apiOk(updated);
      }

      case 'popups': {
        const auth = await requirePermission(req, 'popups:manage');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const updated = await repoUpdatePopup(body.data);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'POPUP_UPDATED',
          resource: 'popup_settings',
          details: 'Updated homepage promotional popup settings.',
        });
        await revalidatePublicSite(
          ['/'],
          [CMS_TAGS.publicBundle, CMS_TAGS.site],
          [REDIS_CMS_KEYS.publicBundle]
        );
        return apiOk(updated);
      }

      case 'seo': {
        const auth = await requirePermission(req, 'seo:manage');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const updated = await repoUpdateSeoSettings(body.data);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'SEO_SETTINGS_UPDATED',
          resource: 'seo_settings',
          details: 'Updated global SEO defaults & tracking identifiers.',
        });
        await revalidatePublicSite(
          ['/', '/sitemap.xml', '/robots.txt'],
          [CMS_TAGS.publicBundle, CMS_TAGS.site],
          [REDIS_CMS_KEYS.publicBundle]
        );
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
        const updated = await repoUpdateSiteSettings({
          rest,
          turnstileSecretKey,
          smtpPass,
        });

        await recordAuditLog(req, actor, {
          action: 'SITE_SETTINGS_UPDATED',
          resource: 'site_settings',
          details: 'Updated global website, forms, email, or security settings.',
        });
        await revalidatePublicSite(
          ['/'],
          [CMS_TAGS.publicBundle, CMS_TAGS.site],
          [REDIS_CMS_KEYS.publicBundle]
        );
        return apiOk(updated);
      }

      default:
        return apiError(`PUT not supported on "${resource}".`, 405);
    }
  } catch (err) {
    return handleApiError(err, 'Unable to update settings.');
  }
}


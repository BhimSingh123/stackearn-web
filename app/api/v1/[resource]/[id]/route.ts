import { NextRequest } from 'next/server';
import {
  ALL_PERMISSIONS,
  type PermissionKey,
  SYSTEM_ROLE_SLUGS,
} from '@/packages/shared-constants/src/index';
import {
  hashPassword,
  recordAuditLog,
  requirePermission,
} from '@/lib/server/auth';
import {
  apiError,
  apiOk,
  parseSafeJson,
  revalidatePublicSite,
} from '@/lib/server/api-helpers';
import { projectSchema } from '@/packages/shared-validation/src/index';
import { mutateDb } from '@/lib/server/db';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string; id: string }> }
) {
  return handleUpdate(req, await params);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string; id: string }> }
) {
  return handleUpdate(req, await params);
}

async function handleUpdate(
  req: NextRequest,
  { resource, id }: { resource: string; id: string }
) {
  const body = await parseSafeJson<Record<string, unknown>>(req);
  if (!body.ok) return apiError(body.error, 400);
  const now = new Date().toISOString();

  switch (resource) {
    case 'pages': {
      const auth = await requirePermission(req, 'pages:write');
      if (!auth.ok) return apiError(auth.error, auth.status);
      let updated = null;
      await mutateDb((draft) => {
        const idx = draft.pages.findIndex((p) => p.id === id || p.slug === id);
        if (idx === -1) return;
        draft.pages[idx] = {
          ...draft.pages[idx],
          ...body.data,
          updatedBy: auth.ctx.user.name,
          updatedAt: now,
        };
        updated = draft.pages[idx];
      });
      if (!updated) return apiError('Page not found.', 404);
      await recordAuditLog(req, auth.ctx.user, {
        action: 'PAGE_UPDATED',
        resource: 'pages',
        resourceId: id,
        details: `Updated CMS page "${(updated as { title: string }).title}"`,
      });
      revalidatePublicSite(['/', '/about', '/website-development', '/contact', '/hire-me']);
      return apiOk(updated);
    }

    case 'projects': {
      const auth = await requirePermission(req, 'projects:write');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const parsed = projectSchema.partial().safeParse(body.data);
      if (!parsed.success) {
        return apiError(parsed.error.issues[0]?.message || 'Invalid project update.', 400);
      }
      let updated: { title: string; slug: string } | null = null;
      let prevSlug = '';
      try {
        await mutateDb((draft) => {
          const idx = draft.projects.findIndex((p) => p.id === id || p.slug === id);
          if (idx === -1) return;
          prevSlug = draft.projects[idx].slug;
          const nextSlug = parsed.data.slug ?? prevSlug;
          if (
            nextSlug !== prevSlug &&
            draft.projects.some((p, i) => i !== idx && p.slug === nextSlug)
          ) {
            throw new Error('Another project already uses this slug.');
          }
          draft.projects[idx] = {
            ...draft.projects[idx],
            ...parsed.data,
            updatedAt: now,
          };
          updated = draft.projects[idx];
        });
      } catch (e) {
        return apiError(e instanceof Error ? e.message : 'Unable to update project.', 409);
      }
      if (!updated) return apiError('Project not found.', 404);
      const savedProject = updated as { title: string; slug: string };
      await recordAuditLog(req, auth.ctx.user, {
        action: 'PROJECT_UPDATED',
        resource: 'projects',
        resourceId: id,
        details: `Updated project "${savedProject.title}"`,
      });
      const pathsToRevalidate = ['/', '/portfolio', `/portfolio/${savedProject.slug}`, '/sitemap.xml'];
      if (prevSlug && prevSlug !== savedProject.slug) {
        pathsToRevalidate.push(`/portfolio/${prevSlug}`);
      }
      revalidatePublicSite(pathsToRevalidate);
      return apiOk(updated);
    }

    case 'services': {
      const auth = await requirePermission(req, 'services:write');
      if (!auth.ok) return apiError(auth.error, auth.status);
      let updated = null;
      await mutateDb((draft) => {
        const idx = draft.services.findIndex((s) => s.id === id || s.slug === id);
        if (idx === -1) return;
        draft.services[idx] = {
          ...draft.services[idx],
          ...body.data,
          updatedAt: now,
        };
        updated = draft.services[idx];
      });
      if (!updated) return apiError('Service not found.', 404);
      await recordAuditLog(req, auth.ctx.user, {
        action: 'SERVICE_UPDATED',
        resource: 'services',
        resourceId: id,
        details: `Updated service "${(updated as { title: string }).title}"`,
      });
      revalidatePublicSite(['/', '/services']);
      return apiOk(updated);
    }

    case 'industries': {
      const auth = await requirePermission(req, 'industries:write');
      if (!auth.ok) return apiError(auth.error, auth.status);
      let updated = null;
      await mutateDb((draft) => {
        const idx = draft.industries.findIndex((i) => i.id === id || i.slug === id);
        if (idx === -1) return;
        draft.industries[idx] = {
          ...draft.industries[idx],
          ...body.data,
          updatedAt: now,
        };
        updated = draft.industries[idx];
      });
      if (!updated) return apiError('Industry not found.', 404);
      await recordAuditLog(req, auth.ctx.user, {
        action: 'INDUSTRY_UPDATED',
        resource: 'industries',
        resourceId: id,
        details: `Updated industry "${(updated as { name: string }).name}"`,
      });
      revalidatePublicSite(['/', '/industries']);
      return apiOk(updated);
    }

    case 'blogs': {
      const auth = await requirePermission(req, 'blogs:write');
      if (!auth.ok) return apiError(auth.error, auth.status);
      let updated = null;
      await mutateDb((draft) => {
        const idx = draft.blogs.findIndex((b) => b.id === id || b.slug === id);
        if (idx === -1) return;
        const nextStatus = body.data.status || draft.blogs[idx].status;
        draft.blogs[idx] = {
          ...draft.blogs[idx],
          ...body.data,
          publishedAt:
            nextStatus === 'published' && !draft.blogs[idx].publishedAt
              ? now.slice(0, 10)
              : draft.blogs[idx].publishedAt,
          updatedAt: now,
        };
        updated = draft.blogs[idx];
      });
      if (!updated) return apiError('Blog post not found.', 404);
      await recordAuditLog(req, auth.ctx.user, {
        action: 'BLOG_UPDATED',
        resource: 'blogs',
        resourceId: id,
        details: `Updated blog "${(updated as { title: string }).title}"`,
      });
      revalidatePublicSite(['/', '/blog']);
      return apiOk(updated);
    }

    case 'team': {
      const auth = await requirePermission(req, 'team:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      let updated = null;
      await mutateDb((draft) => {
        const idx = draft.teamMembers.findIndex((m) => m.id === id);
        if (idx === -1) return;
        draft.teamMembers[idx] = {
          ...draft.teamMembers[idx],
          ...body.data,
          updatedAt: now,
        };
        updated = draft.teamMembers[idx];
      });
      if (!updated) return apiError('Team member not found.', 404);
      await recordAuditLog(req, auth.ctx.user, {
        action: 'TEAM_UPDATED',
        resource: 'team_members',
        resourceId: id,
        details: `Updated team member "${(updated as { name: string }).name}"`,
      });
      revalidatePublicSite(['/about']);
      return apiOk(updated);
    }

    case 'testimonials': {
      const auth = await requirePermission(req, 'testimonials:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      let updated = null;
      await mutateDb((draft) => {
        const idx = draft.testimonials.findIndex((t) => t.id === id);
        if (idx === -1) return;
        draft.testimonials[idx] = {
          ...draft.testimonials[idx],
          ...body.data,
          updatedAt: now,
        };
        updated = draft.testimonials[idx];
      });
      if (!updated) return apiError('Testimonial not found.', 404);
      await recordAuditLog(req, auth.ctx.user, {
        action: 'TESTIMONIAL_UPDATED',
        resource: 'testimonials',
        resourceId: id,
        details: `Updated testimonial "${(updated as { clientName: string }).clientName}"`,
      });
      revalidatePublicSite(['/']);
      return apiOk(updated);
    }

    case 'users': {
      const auth = await requirePermission(req, 'users:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const { newPassword, ...rest } = body.data;
      const newHash =
        typeof newPassword === 'string' && newPassword.trim().length >= 8
          ? await hashPassword(newPassword.trim())
          : undefined;

      let updatedSafe = null;
      await mutateDb((draft) => {
        const idx = draft.users.findIndex((u) => u.id === id);
        if (idx === -1) return;
        draft.users[idx] = {
          ...draft.users[idx],
          ...(rest.name ? { name: String(rest.name) } : {}),
          ...(rest.roleSlug ? { roleSlug: String(rest.roleSlug) } : {}),
          ...(rest.status === 'active' || rest.status === 'inactive'
            ? { status: rest.status }
            : {}),
          ...(newHash ? { passwordHash: newHash } : {}),
          updatedAt: now,
        };
        if (rest.status === 'inactive') {
          for (const s of draft.sessions) {
            if (s.userId === id) s.active = false;
          }
        }
        const { passwordHash: _omit, ...safe } = draft.users[idx];
        void _omit;
        updatedSafe = safe;
      });
      if (!updatedSafe) return apiError('User not found.', 404);
      await recordAuditLog(req, auth.ctx.user, {
        action: 'USER_UPDATED',
        resource: 'users',
        resourceId: id,
        details: `Updated admin user "${(updatedSafe as { email: string }).email}"`,
      });
      return apiOk(updatedSafe);
    }

    case 'roles': {
      const auth = await requirePermission(req, 'roles:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const permSet = new Set<string>(ALL_PERMISSIONS);
      let updated = null;
      await mutateDb((draft) => {
        const idx = draft.roles.findIndex((r) => r.id === id || r.slug === id);
        if (idx === -1) return;
        const incomingPerms = Array.isArray(body.data.permissions)
          ? (body.data.permissions.filter((p) =>
              permSet.has(String(p))
            ) as PermissionKey[])
          : draft.roles[idx].permissions;
        draft.roles[idx] = {
          ...draft.roles[idx],
          ...(body.data.name ? { name: String(body.data.name) } : {}),
          ...(body.data.description !== undefined
            ? { description: String(body.data.description) }
            : {}),
          permissions: incomingPerms,
          updatedAt: now,
        };
        updated = draft.roles[idx];
      });
      if (!updated) return apiError('Role not found.', 404);
      await recordAuditLog(req, auth.ctx.user, {
        action: 'ROLE_UPDATED',
        resource: 'roles',
        resourceId: id,
        details: `Updated role permissions for "${(updated as { name: string }).name}"`,
      });
      return apiOk(updated);
    }

    default:
      return apiError(`Update not supported on "${resource}".`, 405);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string; id: string }> }
) {
  const { resource, id } = await params;

  switch (resource) {
    case 'projects': {
      const auth = await requirePermission(req, 'projects:delete');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const removed = await mutateDb((draft) => {
        const idx = draft.projects.findIndex((p) => p.id === id);
        if (idx === -1) return false;
        draft.projects.splice(idx, 1);
        return true;
      });
      if (!removed) return apiError('Project not found.', 404);
      await recordAuditLog(req, auth.ctx.user, {
        action: 'PROJECT_DELETED',
        resource: 'projects',
        resourceId: id,
        details: 'Deleted portfolio project.',
      });
      revalidatePublicSite(['/', '/portfolio', '/sitemap.xml']);
      return apiOk({ deleted: true });
    }

    case 'services': {
      const auth = await requirePermission(req, 'services:delete');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const removed = await mutateDb((draft) => {
        const idx = draft.services.findIndex((s) => s.id === id);
        if (idx === -1) return false;
        draft.services.splice(idx, 1);
        return true;
      });
      if (!removed) return apiError('Service not found.', 404);
      await recordAuditLog(req, auth.ctx.user, {
        action: 'SERVICE_DELETED',
        resource: 'services',
        resourceId: id,
        details: 'Deleted service.',
      });
      revalidatePublicSite(['/', '/services']);
      return apiOk({ deleted: true });
    }

    case 'industries': {
      const auth = await requirePermission(req, 'industries:delete');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const removed = await mutateDb((draft) => {
        const idx = draft.industries.findIndex((i) => i.id === id);
        if (idx === -1) return false;
        draft.industries.splice(idx, 1);
        return true;
      });
      if (!removed) return apiError('Industry not found.', 404);
      await recordAuditLog(req, auth.ctx.user, {
        action: 'INDUSTRY_DELETED',
        resource: 'industries',
        resourceId: id,
        details: 'Deleted industry.',
      });
      revalidatePublicSite(['/', '/industries']);
      return apiOk({ deleted: true });
    }

    case 'blogs': {
      const auth = await requirePermission(req, 'blogs:delete');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const removed = await mutateDb((draft) => {
        const idx = draft.blogs.findIndex((b) => b.id === id);
        if (idx === -1) return false;
        draft.blogs.splice(idx, 1);
        return true;
      });
      if (!removed) return apiError('Blog not found.', 404);
      await recordAuditLog(req, auth.ctx.user, {
        action: 'BLOG_DELETED',
        resource: 'blogs',
        resourceId: id,
        details: 'Deleted blog article.',
      });
      revalidatePublicSite(['/', '/blog']);
      return apiOk({ deleted: true });
    }

    case 'team': {
      const auth = await requirePermission(req, 'team:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const removed = await mutateDb((draft) => {
        const idx = draft.teamMembers.findIndex((m) => m.id === id);
        if (idx === -1) return false;
        draft.teamMembers.splice(idx, 1);
        return true;
      });
      if (!removed) return apiError('Team member not found.', 404);
      revalidatePublicSite(['/about']);
      return apiOk({ deleted: true });
    }

    case 'testimonials': {
      const auth = await requirePermission(req, 'testimonials:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const removed = await mutateDb((draft) => {
        const idx = draft.testimonials.findIndex((t) => t.id === id);
        if (idx === -1) return false;
        draft.testimonials.splice(idx, 1);
        return true;
      });
      if (!removed) return apiError('Testimonial not found.', 404);
      revalidatePublicSite(['/']);
      return apiOk({ deleted: true });
    }

    case 'seo': {
      const auth = await requirePermission(req, 'seo:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const removed = await mutateDb((draft) => {
        const idx = draft.redirects.findIndex((r) => r.id === id);
        if (idx === -1) return false;
        draft.redirects.splice(idx, 1);
        return true;
      });
      if (!removed) return apiError('Redirect rule not found.', 404);
      return apiOk({ deleted: true });
    }

    case 'users': {
      const auth = await requirePermission(req, 'users:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      if (id === auth.ctx.user.id) {
        return apiError('You cannot delete your own active account.', 400);
      }
      const removed = await mutateDb((draft) => {
        const idx = draft.users.findIndex((u) => u.id === id);
        if (idx === -1) return false;
        if (draft.users[idx].roleSlug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN) {
          const superAdmins = draft.users.filter(
            (u) => u.roleSlug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN
          ).length;
          if (superAdmins <= 1) {
            throw new Error('Cannot delete the last Super Admin.');
          }
        }
        draft.users.splice(idx, 1);
        return true;
      }).catch((e) => e as Error);

      if (removed instanceof Error) return apiError(removed.message, 400);
      if (!removed) return apiError('User not found.', 404);
      await recordAuditLog(req, auth.ctx.user, {
        action: 'USER_DELETED',
        resource: 'users',
        resourceId: id,
        details: 'Deleted admin user account.',
      });
      return apiOk({ deleted: true });
    }

    case 'roles': {
      const auth = await requirePermission(req, 'roles:manage');
      if (!auth.ok) return apiError(auth.error, auth.status);
      const removed = await mutateDb((draft) => {
        const idx = draft.roles.findIndex((r) => r.id === id);
        if (idx === -1) return false;
        if (draft.roles[idx].isSystem) {
          throw new Error('Default system roles cannot be deleted.');
        }
        draft.roles.splice(idx, 1);
        return true;
      }).catch((e) => e as Error);
      if (removed instanceof Error) return apiError(removed.message, 400);
      if (!removed) return apiError('Role not found.', 404);
      return apiOk({ deleted: true });
    }

    default:
      return apiError(`DELETE not supported on "${resource}".`, 405);
  }
}

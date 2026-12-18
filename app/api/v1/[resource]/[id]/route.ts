import { NextRequest } from 'next/server';
import {
  ALL_PERMISSIONS,
  type PermissionKey,
} from '@/packages/shared-constants/src/index';
import {
  hashPassword,
  recordAuditLog,
  requirePermission,
} from '@/lib/server/auth';
import {
  apiError,
  apiOk,
  handleApiError,
  parseSafeJson,
  revalidatePublicSite,
} from '@/lib/server/api-helpers';
import { projectSchema } from '@/packages/shared-validation/src/index';
import {
  repoDeleteBlog,
  repoDeleteIndustry,
  repoDeleteProject,
  repoDeleteRedirect,
  repoDeleteRole,
  repoDeleteService,
  repoDeleteTeamMember,
  repoDeleteTestimonial,
  repoDeleteUser,
  repoUpdateBlog,
  repoUpdateIndustry,
  repoUpdatePage,
  repoUpdateProject,
  repoUpdateRole,
  repoUpdateService,
  repoUpdateTeamMember,
  repoUpdateTestimonial,
  repoUpdateUser,
} from '@/lib/server/mongo-repo';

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
  try {
    const body = await parseSafeJson<Record<string, unknown>>(req);
    if (!body.ok) return apiError(body.error, 400);

    switch (resource) {
      case 'pages': {
        const auth = await requirePermission(req, 'pages:write');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const updated = await repoUpdatePage(id, body.data, auth.ctx.user.name);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'PAGE_UPDATED',
          resource: 'pages',
          resourceId: id,
          details: `Updated CMS page "${updated.title}"`,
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
        const { updated, prevSlug } = await repoUpdateProject(id, parsed.data);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'PROJECT_UPDATED',
          resource: 'projects',
          resourceId: id,
          details: `Updated project "${updated.title}"`,
        });
        const pathsToRevalidate = ['/', '/portfolio', `/portfolio/${updated.slug}`, '/sitemap.xml'];
        if (prevSlug && prevSlug !== updated.slug) {
          pathsToRevalidate.push(`/portfolio/${prevSlug}`);
        }
        revalidatePublicSite(pathsToRevalidate);
        return apiOk(updated);
      }

      case 'services': {
        const auth = await requirePermission(req, 'services:write');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const updated = await repoUpdateService(id, body.data);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'SERVICE_UPDATED',
          resource: 'services',
          resourceId: id,
          details: `Updated service "${updated.title}"`,
        });
        revalidatePublicSite(['/', '/services']);
        return apiOk(updated);
      }

      case 'industries': {
        const auth = await requirePermission(req, 'industries:write');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const updated = await repoUpdateIndustry(id, body.data);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'INDUSTRY_UPDATED',
          resource: 'industries',
          resourceId: id,
          details: `Updated industry "${updated.name}"`,
        });
        revalidatePublicSite(['/', '/industries']);
        return apiOk(updated);
      }

      case 'blogs': {
        const auth = await requirePermission(req, 'blogs:write');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const updated = await repoUpdateBlog(id, body.data);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'BLOG_UPDATED',
          resource: 'blogs',
          resourceId: id,
          details: `Updated blog "${updated.title}"`,
        });
        revalidatePublicSite(['/', '/blog']);
        return apiOk(updated);
      }

      case 'team': {
        const auth = await requirePermission(req, 'team:manage');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const updated = await repoUpdateTeamMember(id, body.data);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'TEAM_UPDATED',
          resource: 'team_members',
          resourceId: id,
          details: `Updated team member "${updated.name}"`,
        });
        revalidatePublicSite(['/about']);
        return apiOk(updated);
      }

      case 'testimonials': {
        const auth = await requirePermission(req, 'testimonials:manage');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const updated = await repoUpdateTestimonial(id, body.data);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'TESTIMONIAL_UPDATED',
          resource: 'testimonials',
          resourceId: id,
          details: `Updated testimonial "${updated.clientName}"`,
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

        const updatedSafe = await repoUpdateUser(id, {
          name: rest.name ? String(rest.name) : undefined,
          roleSlug: rest.roleSlug ? String(rest.roleSlug) : undefined,
          status:
            rest.status === 'active' || rest.status === 'inactive'
              ? rest.status
              : undefined,
          newPasswordHash: newHash,
        });

        await recordAuditLog(req, auth.ctx.user, {
          action: 'USER_UPDATED',
          resource: 'users',
          resourceId: id,
          details: `Updated admin user "${updatedSafe.email}"`,
        });
        return apiOk(updatedSafe);
      }

      case 'roles': {
        const auth = await requirePermission(req, 'roles:manage');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const permSet = new Set<string>(ALL_PERMISSIONS);
        const incomingPerms = Array.isArray(body.data.permissions)
          ? (body.data.permissions.filter((p) =>
              permSet.has(String(p))
            ) as PermissionKey[])
          : undefined;
        const updated = await repoUpdateRole(id, {
          name: body.data.name ? String(body.data.name) : undefined,
          description:
            body.data.description !== undefined
              ? String(body.data.description)
              : undefined,
          permissions: incomingPerms,
        });
        await recordAuditLog(req, auth.ctx.user, {
          action: 'ROLE_UPDATED',
          resource: 'roles',
          resourceId: id,
          details: `Updated role permissions for "${updated.name}"`,
        });
        return apiOk(updated);
      }

      default:
        return apiError(`Update not supported on "${resource}".`, 405);
    }
  } catch (err) {
    return handleApiError(err, 'Unable to update record.');
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string; id: string }> }
) {
  try {
    const { resource, id } = await params;

    switch (resource) {
      case 'projects': {
        const auth = await requirePermission(req, 'projects:delete');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const removed = await repoDeleteProject(id);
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
        const removed = await repoDeleteService(id);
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
        const removed = await repoDeleteIndustry(id);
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
        const removed = await repoDeleteBlog(id);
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
        const removed = await repoDeleteTeamMember(id);
        if (!removed) return apiError('Team member not found.', 404);
        revalidatePublicSite(['/about']);
        return apiOk({ deleted: true });
      }

      case 'testimonials': {
        const auth = await requirePermission(req, 'testimonials:manage');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const removed = await repoDeleteTestimonial(id);
        if (!removed) return apiError('Testimonial not found.', 404);
        revalidatePublicSite(['/']);
        return apiOk({ deleted: true });
      }

      case 'seo': {
        const auth = await requirePermission(req, 'seo:manage');
        if (!auth.ok) return apiError(auth.error, auth.status);
        const removed = await repoDeleteRedirect(id);
        if (!removed) return apiError('Redirect rule not found.', 404);
        return apiOk({ deleted: true });
      }

      case 'users': {
        const auth = await requirePermission(req, 'users:manage');
        if (!auth.ok) return apiError(auth.error, auth.status);
        if (id === auth.ctx.user.id) {
          return apiError('You cannot delete your own active account.', 400);
        }
        const removed = await repoDeleteUser(id);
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
        const removed = await repoDeleteRole(id);
        if (!removed) return apiError('Role not found.', 404);
        return apiOk({ deleted: true });
      }

      default:
        return apiError(`DELETE not supported on "${resource}".`, 405);
    }
  } catch (err) {
    return handleApiError(err, 'Unable to delete record.');
  }
}


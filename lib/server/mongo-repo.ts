import crypto from 'crypto';
import type {
  AdminUserRecord,
  AiLogRecord,
  AiSettingsConfig,
  AnalyticsEventRecord,
  AuditLogRecord,
  BlogRecord,
  EmailNotificationLogRecord,
  FeaturedAppConfig,
  FooterConfig,
  IndustryRecord,
  LeadActivityRecord,
  LeadNoteRecord,
  LeadRecord,
  MediaAssetRecord,
  NavigationConfig,
  NotificationRecord,
  PageRecord,
  PopupConfig,
  ProjectRecord,
  RedirectRuleRecord,
  RoleRecord,
  SeoSettingsConfig,
  ServiceRecord,
  SessionRecord,
  SiteSettingsConfig,
  TeamMemberRecord,
  TestimonialRecord,
} from '@/packages/shared-types/src/index';
import {
  ALL_PERMISSIONS,
  LEAD_STATUSES,
  SYSTEM_ROLE_SLUGS,
  type PermissionKey,
} from '@/packages/shared-constants/src/index';
import { matchesPortfolioFilter, matchesSearchQuery } from '@/lib/portfolio-utils';
import {
  buildInitialState,
  mutateLocalDevDb,
  readDb,
} from './db';
import {
  checkMongoHealth,
  connectToMongo,
  DatabaseUnavailableError,
  getConfiguredDbMode,
  isMongoConfigured,
  isMongoRequired,
  sanitizeDbErrorMessage,
  withMongoTransaction,
} from './mongo-connection';
import { getMongoModels } from './mongo-models';
import {
  cleanMongoArray,
  cleanMongoDoc,
  slugifyTaxonomy,
} from './migration-utils';
import { encryptSecret } from './security';

export class ConflictError extends Error {
  readonly statusCode = 409;
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

export class NotFoundError extends Error {
  readonly statusCode = 404;
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class ValidationRuleError extends Error {
  readonly statusCode = 400;
  constructor(message: string) {
    super(message);
    this.name = 'ValidationRuleError';
  }
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isDuplicateKeyError(err: unknown): boolean {
  return Boolean(
    err &&
      typeof err === 'object' &&
      'code' in err &&
      (err as { code?: unknown }).code === 11000
  );
}

function rethrowMongoError(err: unknown, duplicateMessage?: string): never {
  if (err instanceof ConflictError || err instanceof NotFoundError || err instanceof ValidationRuleError) {
    throw err;
  }
  if (isDuplicateKeyError(err)) {
    throw new ConflictError(duplicateMessage || 'A record with this unique identifier already exists.');
  }
  if (err instanceof DatabaseUnavailableError || (err instanceof Error && err.name === 'DatabaseConfigurationError')) {
    throw err;
  }
  const msg = sanitizeDbErrorMessage(err);
  console.error('[MongoDB] Repository operation failed:', msg);
  throw new DatabaseUnavailableError(`Database operation failed: ${msg}`);
}

async function syncProjectCategoryInMongo(categoryName: string): Promise<void> {
  const name = categoryName.trim();
  if (!name) return;
  const slug = slugifyTaxonomy(name);
  const { ProjectCategory } = getMongoModels();
  await ProjectCategory.findOneAndUpdate(
    { slug },
    { $setOnInsert: { name, slug } },
    { upsert: true }
  );
}

async function syncBlogTaxonomyInMongo(
  categoryName: string,
  tags: string[]
): Promise<void> {
  const { BlogCategory, Tag } = getMongoModels();
  const cleanCat = categoryName.trim();
  if (cleanCat) {
    const catSlug = slugifyTaxonomy(cleanCat);
    await BlogCategory.findOneAndUpdate(
      { slug: catSlug },
      { $setOnInsert: { name: cleanCat, slug: catSlug } },
      { upsert: true }
    );
  }
  for (const rawTag of tags || []) {
    const name = rawTag.trim();
    if (!name) continue;
    const slug = slugifyTaxonomy(name);
    await Tag.findOneAndUpdate(
      { slug },
      { $setOnInsert: { name, slug } },
      { upsert: true }
    );
  }
}

async function syncEncryptedSecretInMongo(
  key: 'geminiApiKey' | 'turnstileSecretKey' | 'smtpPass',
  cipherText: string
): Promise<void> {
  const { EncryptedSecret } = getMongoModels();
  await EncryptedSecret.findOneAndUpdate(
    { key },
    { $set: { key, cipherText, algorithm: 'aes-256-gcm' } },
    { upsert: true }
  );
}

// ---------------------------------------------------------------------------
// Public Website Reads (Targeted MongoDB Queries)
// ---------------------------------------------------------------------------

export async function repoGetPublicBundle() {
  if (!isMongoRequired()) {
    const db = await readDb();
    return {
      navigation: db.navigation,
      footer: db.footer,
      featuredApp: db.featuredApp,
      popup: db.popup,
      services: db.services
        .filter((s) => s.status === 'published')
        .sort((a, b) => a.order - b.order)
        .map((s) => ({ title: s.title, slug: s.slug })),
      siteSettings: {
        siteName: db.siteSettings.siteName,
        tagline: db.siteSettings.tagline,
        logoUrl: db.siteSettings.logoUrl,
        faviconUrl: db.siteSettings.faviconUrl,
        contactEmail: db.siteSettings.contactEmail,
        phoneDisplay: db.siteSettings.phoneDisplay,
        whatsappNumber: db.siteSettings.whatsappNumber,
        whatsappUrl: db.siteSettings.whatsappUrl,
        address: db.siteSettings.address,
        primaryColor: db.siteSettings.primaryColor,
        secondaryColor: db.siteSettings.secondaryColor,
        accentColor: db.siteSettings.accentColor,
        announcementEnabled: db.siteSettings.announcementEnabled,
        announcementText: db.siteSettings.announcementText,
        announcementUrl: db.siteSettings.announcementUrl,
        cookieNoticeEnabled: db.siteSettings.cookieNoticeEnabled,
        cookieNoticeText: db.siteSettings.cookieNoticeText,
        maintenanceMode: db.siteSettings.maintenanceMode,
        maintenanceMessage: db.siteSettings.maintenanceMessage,
        securitySettings: {
          captchaMode: db.siteSettings.securitySettings.captchaMode,
          turnstileSiteKey: db.siteSettings.securitySettings.turnstileSiteKey,
        },
        forms: (db.siteSettings.forms || []).map((f) => ({
          key: f.key,
          name: f.name,
          enabled: f.enabled,
          captchaProtected: f.captchaProtected,
          successMessage: f.successMessage,
        })),
      },
      seoSettings: db.seoSettings,
      redirects: (db.redirects || [])
        .filter((r) => r.active)
        .map((r) => ({
          fromPath: r.fromPath,
          toPath: r.toPath,
          statusCode: r.statusCode,
        })),
      aiSettings: {
        enabled: db.aiSettings.enabled,
        welcomeMessage: db.aiSettings.welcomeMessage,
      },
    };
  }

  await connectToMongo();
  const models = getMongoModels();
  const defaults = buildInitialState();

  const [
    navDoc,
    footerDoc,
    featuredDoc,
    popupDoc,
    servicesDocs,
    siteDoc,
    seoDoc,
    redirectDocs,
    aiDoc,
  ] = await Promise.all([
    models.Navigation.findOne({ key: 'main' }).lean(),
    models.FooterSettings.findOne({ key: 'main' }).lean(),
    models.FeaturedApp.findOne().lean(),
    models.PopupSettings.findOne({ key: 'main' }).lean(),
    models.Service.find({ status: 'published' })
      .sort({ order: 1 })
      .select('title slug order -_id')
      .lean(),
    models.SiteSettings.findOne({ key: 'main' }).select('payload -_id').lean(),
    models.SeoSettings.findOne({ key: 'main' }).select('payload -_id').lean(),
    models.Redirect.find({ active: true }).select('fromPath toPath statusCode -_id').lean(),
    models.AiSettings.findOne({ key: 'main' }).select('payload -_id').lean(),
  ]);

  const navClean = navDoc
    ? (() => {
        const c = cleanMongoDoc<Record<string, unknown>>(navDoc);
        delete c.key;
        return c as unknown as NavigationConfig;
      })()
    : defaults.navigation;

  const footer =
    (footerDoc as unknown as { payload?: FooterConfig } | null)?.payload ??
    defaults.footer;
  const featuredApp = featuredDoc
    ? cleanMongoDoc<FeaturedAppConfig>(featuredDoc)
    : defaults.featuredApp;
  const popup =
    (popupDoc as unknown as { payload?: PopupConfig } | null)?.payload ??
    defaults.popup;
  const siteSettings =
    (siteDoc as unknown as { payload?: SiteSettingsConfig } | null)?.payload ??
    defaults.siteSettings;
  const seoSettings =
    (seoDoc as unknown as { payload?: SeoSettingsConfig } | null)?.payload ??
    defaults.seoSettings;
  const aiSettings =
    (aiDoc as unknown as { payload?: AiSettingsConfig } | null)?.payload ??
    defaults.aiSettings;

  return {
    navigation: navClean,
    footer,
    featuredApp,
    popup,
    services: servicesDocs.map((s) => ({
      title: String((s as { title: string }).title),
      slug: String((s as { slug: string }).slug),
    })),
    siteSettings: {
      siteName: siteSettings.siteName,
      tagline: siteSettings.tagline,
      logoUrl: siteSettings.logoUrl,
      faviconUrl: siteSettings.faviconUrl,
      contactEmail: siteSettings.contactEmail,
      phoneDisplay: siteSettings.phoneDisplay,
      whatsappNumber: siteSettings.whatsappNumber,
      whatsappUrl: siteSettings.whatsappUrl,
      address: siteSettings.address,
      primaryColor: siteSettings.primaryColor,
      secondaryColor: siteSettings.secondaryColor,
      accentColor: siteSettings.accentColor,
      announcementEnabled: siteSettings.announcementEnabled,
      announcementText: siteSettings.announcementText,
      announcementUrl: siteSettings.announcementUrl,
      cookieNoticeEnabled: siteSettings.cookieNoticeEnabled,
      cookieNoticeText: siteSettings.cookieNoticeText,
      maintenanceMode: siteSettings.maintenanceMode,
      maintenanceMessage: siteSettings.maintenanceMessage,
      securitySettings: {
        captchaMode: siteSettings.securitySettings?.captchaMode || 'svg-captcha',
        turnstileSiteKey: siteSettings.securitySettings?.turnstileSiteKey || '',
      },
      forms: (siteSettings.forms || []).map((f) => ({
        key: f.key,
        name: f.name,
        enabled: f.enabled,
        captchaProtected: f.captchaProtected,
        successMessage: f.successMessage,
      })),
    },
    seoSettings,
    redirects: (redirectDocs as Array<Record<string, unknown>>).map((r) => ({
      fromPath: String(r.fromPath),
      toPath: String(r.toPath),
      statusCode: (r.statusCode === 302 ? 302 : 301) as 301 | 302,
    })),
    aiSettings: {
      enabled: aiSettings.enabled,
      welcomeMessage: aiSettings.welcomeMessage,
    },
  };
}

export async function repoGetPublishedServices(): Promise<ServiceRecord[]> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return db.services.filter((s) => s.status === 'published').sort((a, b) => a.order - b.order);
  }
  await connectToMongo();
  const docs = await getMongoModels().Service.find({ status: 'published' }).sort({ order: 1 }).lean();
  return cleanMongoArray<ServiceRecord>(docs);
}

export async function repoGetPublishedServiceBySlug(slug: string): Promise<ServiceRecord | undefined> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return db.services.find((s) => s.slug === slug && s.status === 'published');
  }
  await connectToMongo();
  const doc = await getMongoModels().Service.findOne({ slug, status: 'published' }).lean();
  return doc ? cleanMongoDoc<ServiceRecord>(doc) : undefined;
}

export async function repoGetPublishedIndustries(): Promise<IndustryRecord[]> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return db.industries.filter((i) => i.status === 'published').sort((a, b) => a.order - b.order);
  }
  await connectToMongo();
  const docs = await getMongoModels().Industry.find({ status: 'published' }).sort({ order: 1 }).lean();
  return cleanMongoArray<IndustryRecord>(docs);
}

export async function repoGetPublishedIndustryBySlug(slug: string): Promise<IndustryRecord | undefined> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return db.industries.find((i) => i.slug === slug && i.status === 'published');
  }
  await connectToMongo();
  const doc = await getMongoModels().Industry.findOne({ slug, status: 'published' }).lean();
  return doc ? cleanMongoDoc<IndustryRecord>(doc) : undefined;
}

export async function repoGetPublishedProjects(): Promise<ProjectRecord[]> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return db.projects.filter((p) => p.status === 'published').sort((a, b) => a.order - b.order);
  }
  await connectToMongo();
  const docs = await getMongoModels().Project.find({ status: 'published' }).sort({ order: 1 }).lean();
  return cleanMongoArray<ProjectRecord>(docs);
}

export async function repoGetPublishedProjectBySlug(slug: string): Promise<ProjectRecord | undefined> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return db.projects.find((p) => p.slug === slug && p.status === 'published');
  }
  await connectToMongo();
  const doc = await getMongoModels().Project.findOne({ slug, status: 'published' }).lean();
  return doc ? cleanMongoDoc<ProjectRecord>(doc) : undefined;
}

export async function repoGetPublishedBlogs(): Promise<BlogRecord[]> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return db.blogs
      .filter((b) => b.status === 'published')
      .sort((a, b) => (b.publishedAt || b.createdAt).localeCompare(a.publishedAt || a.createdAt));
  }
  await connectToMongo();
  const docs = await getMongoModels()
    .Blog.find({ status: 'published' })
    .sort({ publishedAt: -1, createdAt: -1 })
    .lean();
  return cleanMongoArray<BlogRecord>(docs);
}

export async function repoGetPublishedBlogBySlug(slug: string): Promise<BlogRecord | undefined> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return db.blogs.find((b) => b.slug === slug && b.status === 'published');
  }
  await connectToMongo();
  const doc = await getMongoModels().Blog.findOne({ slug, status: 'published' }).lean();
  return doc ? cleanMongoDoc<BlogRecord>(doc) : undefined;
}

export async function repoGetPublishedTeamMembers(): Promise<TeamMemberRecord[]> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return db.teamMembers.filter((m) => m.status === 'published').sort((a, b) => a.order - b.order);
  }
  await connectToMongo();
  const docs = await getMongoModels().TeamMember.find({ status: 'published' }).sort({ order: 1 }).lean();
  return cleanMongoArray<TeamMemberRecord>(docs);
}

export async function repoGetPublishedTestimonials(): Promise<TestimonialRecord[]> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return db.testimonials.filter((t) => t.status === 'published').sort((a, b) => a.order - b.order);
  }
  await connectToMongo();
  const docs = await getMongoModels().Testimonial.find({ status: 'published' }).sort({ order: 1 }).lean();
  return cleanMongoArray<TestimonialRecord>(docs);
}

export async function repoGetPublishedPageBySlug(slug: string): Promise<PageRecord | undefined> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return db.pages.find((p) => p.slug === slug && p.status === 'published');
  }
  await connectToMongo();
  const doc = await getMongoModels().Page.findOne({ slug, status: 'published' }).lean();
  return doc ? cleanMongoDoc<PageRecord>(doc) : undefined;
}

// ---------------------------------------------------------------------------
// Auth, Sessions & Audit Logs
// ---------------------------------------------------------------------------

export async function repoInsertAuditLog(log: AuditLogRecord): Promise<void> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      draft.auditLogs.unshift(log);
      if (draft.auditLogs.length > 500) {
        draft.auditLogs = draft.auditLogs.slice(0, 500);
      }
    });
    return;
  }
  await connectToMongo();
  await getMongoModels().AuditLog.create(log);
}

export async function repoHasSuperAdmin(): Promise<boolean> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return db.users.some((u) => u.roleSlug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN);
  }
  await connectToMongo();
  const count = await getMongoModels().User.countDocuments({
    roleSlug: SYSTEM_ROLE_SLUGS.SUPER_ADMIN,
  });
  return count > 0;
}

export async function repoEnsureEnvSuperAdmin(
  email: string,
  createUser: () => Promise<AdminUserRecord>
): Promise<void> {
  if (!isMongoRequired()) {
    const db = await readDb();
    if (db.users.some((u) => u.email.toLowerCase() === email)) return;
    const newUser = await createUser();
    await mutateLocalDevDb((draft) => {
      if (!draft.users.some((u) => u.email.toLowerCase() === email)) {
        draft.users.push(newUser);
      }
    });
    return;
  }

  await connectToMongo();
  const { User } = getMongoModels();
  const existing = await User.findOne({ email }).select('id').lean();
  if (existing) return;
  const newUser = await createUser();
  await User.findOneAndUpdate(
    { email },
    { $setOnInsert: newUser },
    { upsert: true }
  );
}

export async function repoAuthenticateTokenSubject(
  userId: string,
  sessionId: string
): Promise<{
  user: AdminUserRecord;
  permissions: PermissionKey[];
  session: SessionRecord;
} | null> {
  if (!isMongoRequired()) {
    const db = await readDb();
    const user = db.users.find((u) => u.id === userId);
    if (!user || user.status !== 'active' || user.emailVerified === false) return null;
    const session = db.sessions.find(
      (s) => s.id === sessionId && s.userId === user.id && s.active
    );
    if (!session || new Date(session.expiresAt).getTime() <= Date.now()) return null;
    const role = db.roles.find((r) => r.slug === user.roleSlug);
    return {
      user,
      permissions: role ? role.permissions : [],
      session,
    };
  }

  await connectToMongo();
  const models = getMongoModels();
  const userDoc = await models.User.findOne({ id: userId }).lean();
  if (!userDoc) return null;
  const user = cleanMongoDoc<AdminUserRecord>(userDoc);
  if (user.status !== 'active' || user.emailVerified === false) return null;

  const sessionDoc = await models.Session.findOne({
    id: sessionId,
    userId: user.id,
    active: true,
  }).lean();
  if (!sessionDoc) return null;
  const session = cleanMongoDoc<SessionRecord>(sessionDoc);
  if (new Date(session.expiresAt).getTime() <= Date.now()) return null;

  const roleDoc = await models.Role.findOne({ slug: user.roleSlug }).lean();
  const role = roleDoc ? cleanMongoDoc<RoleRecord>(roleDoc) : null;
  return {
    user,
    permissions: role ? role.permissions : [],
    session,
  };
}

export async function repoBootstrapSuperAdmin(params: {
  createdUser: AdminUserRecord;
  session: SessionRecord;
}): Promise<{ permissions: PermissionKey[] }> {
  if (!isMongoRequired()) {
    let permissions: PermissionKey[] = [];
    await mutateLocalDevDb((draft) => {
      if (draft.users.some((u) => u.roleSlug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN)) {
        throw new ConflictError('Bootstrap already completed');
      }
      draft.users.push(params.createdUser);
      draft.sessions.unshift(params.session);
      permissions =
        draft.roles.find((r) => r.slug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN)
          ?.permissions ?? [];
    });
    return { permissions };
  }

  return withMongoTransaction(async (session) => {
    const models = getMongoModels();
    const opts = session ? { session } : {};
    const existingCount = await models.User.countDocuments(
      { roleSlug: SYSTEM_ROLE_SLUGS.SUPER_ADMIN },
      opts
    );
    if (existingCount > 0) {
      throw new ConflictError('Bootstrap already completed');
    }
    await models.User.create([params.createdUser], opts);
    await models.Session.create([params.session], opts);
    const roleDoc = await models.Role.findOne(
      { slug: SYSTEM_ROLE_SLUGS.SUPER_ADMIN },
      undefined,
      opts
    ).lean();
    const role = roleDoc ? cleanMongoDoc<RoleRecord>(roleDoc) : null;
    return {
      permissions: role?.permissions ?? [...ALL_PERMISSIONS],
    };
  });
}

export async function repoFindUserByEmail(email: string): Promise<AdminUserRecord | null> {
  const cleanEmail = email.trim().toLowerCase();
  if (!isMongoRequired()) {
    const db = await readDb();
    return db.users.find((u) => u.email.toLowerCase() === cleanEmail) ?? null;
  }
  await connectToMongo();
  const doc = await getMongoModels().User.findOne({ email: cleanEmail }).lean();
  return doc ? cleanMongoDoc<AdminUserRecord>(doc) : null;
}

export async function repoRecordUserLogin(params: {
  userId: string;
  roleSlug: string;
  now: string;
  ip: string;
  userAgent: string;
  session: SessionRecord;
}): Promise<{ permissions: PermissionKey[] }> {
  if (!isMongoRequired()) {
    let permissions: PermissionKey[] = [];
    await mutateLocalDevDb((draft) => {
      const target = draft.users.find((u) => u.id === params.userId);
      if (target) {
        target.lastLoginAt = params.now;
        target.lastLoginIp = params.ip;
        target.loginHistory = [
          { timestamp: params.now, ip: params.ip, userAgent: params.userAgent },
          ...(target.loginHistory || []),
        ].slice(0, 20);
        target.updatedAt = params.now;
      }
      draft.sessions.unshift(params.session);
      if (draft.sessions.length > 200) {
        draft.sessions = draft.sessions.slice(0, 200);
      }
      permissions =
        draft.roles.find((r) => r.slug === params.roleSlug)?.permissions ?? [];
    });
    return { permissions };
  }

  return withMongoTransaction(async (mongoSession) => {
    const models = getMongoModels();
    const opts = mongoSession ? { session: mongoSession } : {};

    await models.User.updateOne(
      { id: params.userId },
      {
        $set: {
          lastLoginAt: params.now,
          lastLoginIp: params.ip,
        },
        $push: {
          loginHistory: {
            $each: [
              {
                timestamp: params.now,
                ip: params.ip,
                userAgent: params.userAgent,
              },
            ],
            $position: 0,
            $slice: 20,
          },
        },
      },
      opts
    );

    await models.Session.create([params.session], opts);
    const roleDoc = await models.Role.findOne(
      { slug: params.roleSlug },
      undefined,
      opts
    ).lean();
    const role = roleDoc ? cleanMongoDoc<RoleRecord>(roleDoc) : null;
    return { permissions: role?.permissions ?? [] };
  });
}

export async function repoDeactivateSession(sessionId: string): Promise<void> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      const sess = draft.sessions.find((s) => s.id === sessionId);
      if (sess) sess.active = false;
    });
    return;
  }
  await connectToMongo();
  await getMongoModels().Session.updateOne(
    { id: sessionId },
    { $set: { active: false } }
  );
}

export async function repoRevokeSessionWithScope(
  sessionId: string,
  requester: { id: string; isSuperAdmin: boolean }
): Promise<void> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      const target = draft.sessions.find((s) => s.id === sessionId);
      if (target && (requester.isSuperAdmin || target.userId === requester.id)) {
        target.active = false;
      }
    });
    return;
  }
  await connectToMongo();
  const filter: Record<string, unknown> = { id: sessionId };
  if (!requester.isSuperAdmin) {
    filter.userId = requester.id;
  }
  await getMongoModels().Session.updateOne(filter, { $set: { active: false } });
}

export async function repoListSessions(requester: {
  id: string;
  isSuperAdmin: boolean;
}): Promise<SessionRecord[]> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return db.sessions
      .filter((s) => (requester.isSuperAdmin ? true : s.userId === requester.id))
      .slice(0, 50);
  }
  await connectToMongo();
  const filter = requester.isSuperAdmin ? {} : { userId: requester.id };
  const docs = await getMongoModels()
    .Session.find(filter)
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  return cleanMongoArray<SessionRecord>(docs);
}

export async function repoUpsertSuperAdminCli(params: {
  email: string;
  name: string;
  passwordHash: string;
  avatarUrl: string;
}): Promise<'created' | 'updated'> {
  const email = params.email.trim().toLowerCase();
  const now = new Date().toISOString();

  if (!isMongoRequired()) {
    let action: 'created' | 'updated' = 'created';
    await mutateLocalDevDb((draft) => {
      const existing = draft.users.find((u) => u.email.toLowerCase() === email);
      if (existing) {
        action = 'updated';
        existing.name = params.name || existing.name;
        existing.passwordHash = params.passwordHash;
        existing.roleSlug = SYSTEM_ROLE_SLUGS.SUPER_ADMIN;
        existing.status = 'active';
        existing.emailVerified = true;
        existing.updatedAt = now;
        return;
      }
      draft.users.push({
        id: crypto.randomUUID(),
        name: params.name || 'StackEarn Super Admin',
        email,
        passwordHash: params.passwordHash,
        roleSlug: SYSTEM_ROLE_SLUGS.SUPER_ADMIN,
        status: 'active',
        emailVerified: true,
        avatarUrl: params.avatarUrl,
        loginHistory: [],
        createdAt: now,
        updatedAt: now,
      });
    });
    return action;
  }

  await connectToMongo();
  const { User, Role } = getMongoModels();
  // Ensure Super Admin role exists before user upsert
  const defaultSuperRole = buildInitialState().roles.find(
    (r) => r.slug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN
  );
  if (defaultSuperRole) {
    await Role.findOneAndUpdate(
      { slug: defaultSuperRole.slug },
      { $setOnInsert: defaultSuperRole },
      { upsert: true }
    );
  }

  const existing = await User.findOne({ email }).lean();
  if (existing) {
    await User.updateOne(
      { email },
      {
        $set: {
          name: params.name || (existing as { name: string }).name,
          passwordHash: params.passwordHash,
          roleSlug: SYSTEM_ROLE_SLUGS.SUPER_ADMIN,
          status: 'active',
          emailVerified: true,
        },
      }
    );
    return 'updated';
  }

  await User.create({
    id: crypto.randomUUID(),
    name: params.name || 'StackEarn Super Admin',
    email,
    passwordHash: params.passwordHash,
    roleSlug: SYSTEM_ROLE_SLUGS.SUPER_ADMIN,
    status: 'active',
    emailVerified: true,
    avatarUrl: params.avatarUrl,
    loginHistory: [],
  });
  return 'created';
}

// ---------------------------------------------------------------------------
// Generic Resource Collection Operations (/api/v1/[resource])
// ---------------------------------------------------------------------------

export async function repoListPages(params: {
  isAdmin: boolean;
  search?: string;
}): Promise<PageRecord[]> {
  if (!isMongoRequired()) {
    const db = await readDb();
    let items = [...db.pages];
    if (!params.isAdmin) items = items.filter((p) => p.status === 'published');
    if (params.search) {
      const s = params.search.toLowerCase();
      items = items.filter(
        (p) => p.title.toLowerCase().includes(s) || p.slug.toLowerCase().includes(s)
      );
    }
    return items;
  }

  await connectToMongo();
  const filter: Record<string, unknown> = {};
  if (!params.isAdmin) filter.status = 'published';
  const docs = await getMongoModels().Page.find(filter).lean();
  let items = cleanMongoArray<PageRecord>(docs);
  if (params.search) {
    const s = params.search.toLowerCase();
    items = items.filter(
      (p) => p.title.toLowerCase().includes(s) || p.slug.toLowerCase().includes(s)
    );
  }
  return items;
}

export async function repoCreatePage(record: PageRecord): Promise<PageRecord> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      if (draft.pages.some((p) => p.slug === record.slug)) {
        throw new ConflictError('A page with this slug already exists.');
      }
      draft.pages.push(record);
    });
    return record;
  }

  try {
    await connectToMongo();
    const doc = await getMongoModels().Page.create(record);
    return cleanMongoDoc<PageRecord>(doc.toObject());
  } catch (err) {
    rethrowMongoError(err, 'A page with this slug already exists.');
  }
}

export async function repoUpdatePage(
  idOrSlug: string,
  patch: Record<string, unknown>,
  actorName: string
): Promise<PageRecord> {
  if (!isMongoRequired()) {
    let updated: PageRecord | null = null;
    await mutateLocalDevDb((draft) => {
      const idx = draft.pages.findIndex((p) => p.id === idOrSlug || p.slug === idOrSlug);
      if (idx === -1) return;
      draft.pages[idx] = {
        ...draft.pages[idx],
        ...patch,
        updatedBy: actorName,
        updatedAt: new Date().toISOString(),
      };
      updated = draft.pages[idx];
    });
    if (!updated) throw new NotFoundError('Page not found.');
    return updated;
  }

  await connectToMongo();
  const { _id, __v, id: _ignoreId, slug: _ignoreSlug, createdAt: _c, ...safePatch } = patch;
  void _id;
  void __v;
  void _ignoreId;
  void _ignoreSlug;
  void _c;

  const updated = await getMongoModels()
    .Page.findOneAndUpdate(
      { $or: [{ id: idOrSlug }, { slug: idOrSlug }] },
      { $set: { ...safePatch, updatedBy: actorName } },
      { new: true, lean: true }
    )
    .exec();

  if (!updated) throw new NotFoundError('Page not found.');
  return cleanMongoDoc<PageRecord>(updated);
}

export async function repoListServices(params: {
  isAdmin: boolean;
  status?: string;
  search?: string;
}): Promise<ServiceRecord[]> {
  if (!isMongoRequired()) {
    const db = await readDb();
    let items = [...db.services].sort((a, b) => a.order - b.order);
    if (!params.isAdmin) items = items.filter((s) => s.status === 'published');
    if (params.status && params.status !== 'all') {
      items = items.filter((s) => s.status === params.status);
    }
    if (params.search) {
      const s = params.search.toLowerCase();
      items = items.filter(
        (sv) => sv.title.toLowerCase().includes(s) || sv.summary.toLowerCase().includes(s)
      );
    }
    return items;
  }

  await connectToMongo();
  const filter: Record<string, unknown> = {};
  if (!params.isAdmin) filter.status = 'published';
  else if (params.status && params.status !== 'all') filter.status = params.status;
  const docs = await getMongoModels().Service.find(filter).sort({ order: 1 }).lean();
  let items = cleanMongoArray<ServiceRecord>(docs);
  if (params.search) {
    const s = params.search.toLowerCase();
    items = items.filter(
      (sv) => sv.title.toLowerCase().includes(s) || sv.summary.toLowerCase().includes(s)
    );
  }
  return items;
}

export async function repoCreateService(record: ServiceRecord): Promise<ServiceRecord> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      if (draft.services.some((s) => s.slug === record.slug)) {
        throw new ConflictError('A service with this slug already exists.');
      }
      draft.services.push(record);
    });
    return record;
  }
  try {
    await connectToMongo();
    const doc = await getMongoModels().Service.create(record);
    return cleanMongoDoc<ServiceRecord>(doc.toObject());
  } catch (err) {
    rethrowMongoError(err, 'A service with this slug already exists.');
  }
}

export async function repoUpdateService(
  idOrSlug: string,
  patch: Record<string, unknown>
): Promise<ServiceRecord> {
  if (!isMongoRequired()) {
    let updated: ServiceRecord | null = null;
    await mutateLocalDevDb((draft) => {
      const idx = draft.services.findIndex((s) => s.id === idOrSlug || s.slug === idOrSlug);
      if (idx === -1) return;
      draft.services[idx] = {
        ...draft.services[idx],
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      updated = draft.services[idx];
    });
    if (!updated) throw new NotFoundError('Service not found.');
    return updated;
  }
  try {
    await connectToMongo();
    const { _id, __v, id: _i, createdAt: _c, ...safePatch } = patch;
    void _id;
    void __v;
    void _i;
    void _c;
    const updated = await getMongoModels()
      .Service.findOneAndUpdate(
        { $or: [{ id: idOrSlug }, { slug: idOrSlug }] },
        { $set: safePatch },
        { new: true, lean: true }
      )
      .exec();
    if (!updated) throw new NotFoundError('Service not found.');
    return cleanMongoDoc<ServiceRecord>(updated);
  } catch (err) {
    rethrowMongoError(err, 'A service with this slug already exists.');
  }
}

export async function repoDeleteService(id: string): Promise<boolean> {
  if (!isMongoRequired()) {
    return mutateLocalDevDb((draft) => {
      const idx = draft.services.findIndex((s) => s.id === id);
      if (idx === -1) return false;
      draft.services.splice(idx, 1);
      return true;
    });
  }
  await connectToMongo();
  const res = await getMongoModels().Service.deleteOne({ id });
  return res.deletedCount > 0;
}

export async function repoListIndustries(params: {
  isAdmin: boolean;
  search?: string;
}): Promise<IndustryRecord[]> {
  if (!isMongoRequired()) {
    const db = await readDb();
    let items = [...db.industries].sort((a, b) => a.order - b.order);
    if (!params.isAdmin) items = items.filter((i) => i.status === 'published');
    if (params.search) {
      const s = params.search.toLowerCase();
      items = items.filter(
        (i) => i.name.toLowerCase().includes(s) || i.shortDescription.toLowerCase().includes(s)
      );
    }
    return items;
  }
  await connectToMongo();
  const filter: Record<string, unknown> = {};
  if (!params.isAdmin) filter.status = 'published';
  const docs = await getMongoModels().Industry.find(filter).sort({ order: 1 }).lean();
  let items = cleanMongoArray<IndustryRecord>(docs);
  if (params.search) {
    const s = params.search.toLowerCase();
    items = items.filter(
      (i) => i.name.toLowerCase().includes(s) || i.shortDescription.toLowerCase().includes(s)
    );
  }
  return items;
}

export async function repoCreateIndustry(record: IndustryRecord): Promise<IndustryRecord> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      if (draft.industries.some((i) => i.slug === record.slug)) {
        throw new ConflictError('An industry with this slug already exists.');
      }
      draft.industries.push(record);
    });
    return record;
  }
  try {
    await connectToMongo();
    const doc = await getMongoModels().Industry.create(record);
    return cleanMongoDoc<IndustryRecord>(doc.toObject());
  } catch (err) {
    rethrowMongoError(err, 'An industry with this slug already exists.');
  }
}

export async function repoUpdateIndustry(
  idOrSlug: string,
  patch: Record<string, unknown>
): Promise<IndustryRecord> {
  if (!isMongoRequired()) {
    let updated: IndustryRecord | null = null;
    await mutateLocalDevDb((draft) => {
      const idx = draft.industries.findIndex((i) => i.id === idOrSlug || i.slug === idOrSlug);
      if (idx === -1) return;
      draft.industries[idx] = {
        ...draft.industries[idx],
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      updated = draft.industries[idx];
    });
    if (!updated) throw new NotFoundError('Industry not found.');
    return updated;
  }
  try {
    await connectToMongo();
    const { _id, __v, id: _i, createdAt: _c, ...safePatch } = patch;
    void _id;
    void __v;
    void _i;
    void _c;
    const updated = await getMongoModels()
      .Industry.findOneAndUpdate(
        { $or: [{ id: idOrSlug }, { slug: idOrSlug }] },
        { $set: safePatch },
        { new: true, lean: true }
      )
      .exec();
    if (!updated) throw new NotFoundError('Industry not found.');
    return cleanMongoDoc<IndustryRecord>(updated);
  } catch (err) {
    rethrowMongoError(err, 'An industry with this slug already exists.');
  }
}

export async function repoDeleteIndustry(id: string): Promise<boolean> {
  if (!isMongoRequired()) {
    return mutateLocalDevDb((draft) => {
      const idx = draft.industries.findIndex((i) => i.id === id);
      if (idx === -1) return false;
      draft.industries.splice(idx, 1);
      return true;
    });
  }
  await connectToMongo();
  const res = await getMongoModels().Industry.deleteOne({ id });
  return res.deletedCount > 0;
}

export async function repoListProjects(params: {
  isAdmin: boolean;
  status?: string;
  platform?: string;
  featuredOnly?: boolean;
  category?: string;
  search?: string;
}): Promise<ProjectRecord[]> {
  let items: ProjectRecord[];
  if (!isMongoRequired()) {
    const db = await readDb();
    items = [...db.projects].sort((a, b) => a.order - b.order);
  } else {
    await connectToMongo();
    const filter: Record<string, unknown> = {};
    if (!params.isAdmin) filter.status = 'published';
    else if (params.status && params.status !== 'all') filter.status = params.status;
    if (params.featuredOnly) filter.featured = true;
    const docs = await getMongoModels().Project.find(filter).sort({ order: 1 }).lean();
    items = cleanMongoArray<ProjectRecord>(docs);
  }

  if (!params.isAdmin) items = items.filter((p) => p.status === 'published');
  if (params.status && params.status !== 'all') items = items.filter((p) => p.status === params.status);
  if (params.platform && params.platform !== 'all') {
    const pf = params.platform.toLowerCase();
    items = items.filter((p) => (p.platform || '').toLowerCase().includes(pf));
  }
  if (params.featuredOnly) items = items.filter((p) => p.featured);
  if (params.category && params.category !== 'all') {
    const cat = params.category.toLowerCase();
    items = items.filter(
      (p) => p.category.toLowerCase() === cat || matchesPortfolioFilter(p, cat)
    );
  }
  if (params.search) {
    items = items.filter((p) => matchesSearchQuery(p, params.search!));
  }
  return items;
}

export async function repoCreateProject(record: ProjectRecord): Promise<ProjectRecord> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      if (draft.projects.some((p) => p.slug === record.slug)) {
        throw new ConflictError('A project with this slug already exists.');
      }
      draft.projects.push(record);
    });
    return record;
  }

  try {
    await connectToMongo();
    const doc = await getMongoModels().Project.create(record);
    await syncProjectCategoryInMongo(record.category);
    return cleanMongoDoc<ProjectRecord>(doc.toObject());
  } catch (err) {
    rethrowMongoError(err, 'A project with this slug already exists.');
  }
}

export async function repoUpdateProject(
  idOrSlug: string,
  patch: Partial<ProjectRecord>
): Promise<{ updated: ProjectRecord; prevSlug: string }> {
  if (!isMongoRequired()) {
    let updated: ProjectRecord | null = null;
    let prevSlug = '';
    await mutateLocalDevDb((draft) => {
      const idx = draft.projects.findIndex((p) => p.id === idOrSlug || p.slug === idOrSlug);
      if (idx === -1) return;
      prevSlug = draft.projects[idx].slug;
      const nextSlug = patch.slug ?? prevSlug;
      if (nextSlug !== prevSlug && draft.projects.some((p, i) => i !== idx && p.slug === nextSlug)) {
        throw new ConflictError('Another project already uses this slug.');
      }
      draft.projects[idx] = {
        ...draft.projects[idx],
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      updated = draft.projects[idx];
    });
    if (!updated) throw new NotFoundError('Project not found.');
    return { updated, prevSlug };
  }

  try {
    await connectToMongo();
    const { Project } = getMongoModels();
    const existing = await Project.findOne({
      $or: [{ id: idOrSlug }, { slug: idOrSlug }],
    }).lean();
    if (!existing) throw new NotFoundError('Project not found.');
    const prevSlug = String((existing as { slug: string }).slug);
    const nextSlug = patch.slug ?? prevSlug;

    if (nextSlug !== prevSlug) {
      const dup = await Project.findOne({
        slug: nextSlug,
        id: { $ne: (existing as { id: string }).id },
      })
        .select('id')
        .lean();
      if (dup) throw new ConflictError('Another project already uses this slug.');
    }

    const updatedDoc = await Project.findOneAndUpdate(
      { id: (existing as { id: string }).id },
      { $set: patch },
      { new: true, lean: true }
    ).exec();
    if (!updatedDoc) throw new NotFoundError('Project not found.');
    const updated = cleanMongoDoc<ProjectRecord>(updatedDoc);
    await syncProjectCategoryInMongo(updated.category);
    return { updated, prevSlug };
  } catch (err) {
    rethrowMongoError(err, 'Another project already uses this slug.');
  }
}

export async function repoDeleteProject(id: string): Promise<boolean> {
  if (!isMongoRequired()) {
    return mutateLocalDevDb((draft) => {
      const idx = draft.projects.findIndex((p) => p.id === id);
      if (idx === -1) return false;
      draft.projects.splice(idx, 1);
      return true;
    });
  }
  await connectToMongo();
  const res = await getMongoModels().Project.deleteOne({ id });
  return res.deletedCount > 0;
}

export async function repoListBlogs(params: {
  isAdmin: boolean;
  status?: string;
  category?: string;
  search?: string;
}): Promise<BlogRecord[]> {
  if (!isMongoRequired()) {
    const db = await readDb();
    let items = [...db.blogs].sort((a, b) =>
      (b.publishedAt || b.createdAt).localeCompare(a.publishedAt || a.createdAt)
    );
    if (!params.isAdmin) items = items.filter((b) => b.status === 'published');
    if (params.status && params.status !== 'all') items = items.filter((b) => b.status === params.status);
    if (params.category && params.category !== 'all') {
      const cat = params.category.toLowerCase();
      items = items.filter((b) => b.category.toLowerCase() === cat);
    }
    if (params.search) {
      const s = params.search.toLowerCase();
      items = items.filter(
        (b) => b.title.toLowerCase().includes(s) || b.excerpt.toLowerCase().includes(s)
      );
    }
    return items;
  }

  await connectToMongo();
  const filter: Record<string, unknown> = {};
  if (!params.isAdmin) filter.status = 'published';
  else if (params.status && params.status !== 'all') filter.status = params.status;
  if (params.category && params.category !== 'all') {
    filter.category = { $regex: `^${escapeRegex(params.category)}$`, $options: 'i' };
  }
  if (params.search) {
    const rx = { $regex: escapeRegex(params.search), $options: 'i' };
    filter.$or = [{ title: rx }, { excerpt: rx }];
  }
  const docs = await getMongoModels()
    .Blog.find(filter)
    .sort({ publishedAt: -1, createdAt: -1 })
    .lean();
  return cleanMongoArray<BlogRecord>(docs);
}

export async function repoCreateBlog(record: BlogRecord): Promise<BlogRecord> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      if (draft.blogs.some((b) => b.slug === record.slug)) {
        throw new ConflictError('A blog post with this slug already exists.');
      }
      draft.blogs.unshift(record);
    });
    return record;
  }

  try {
    await connectToMongo();
    const doc = await getMongoModels().Blog.create(record);
    await syncBlogTaxonomyInMongo(record.category, record.tags);
    return cleanMongoDoc<BlogRecord>(doc.toObject());
  } catch (err) {
    rethrowMongoError(err, 'A blog post with this slug already exists.');
  }
}

export async function repoUpdateBlog(
  idOrSlug: string,
  patch: Record<string, unknown>
): Promise<BlogRecord> {
  const now = new Date().toISOString();
  if (!isMongoRequired()) {
    let updated: BlogRecord | null = null;
    await mutateLocalDevDb((draft) => {
      const idx = draft.blogs.findIndex((b) => b.id === idOrSlug || b.slug === idOrSlug);
      if (idx === -1) return;
      const nextStatus = patch.status || draft.blogs[idx].status;
      draft.blogs[idx] = {
        ...draft.blogs[idx],
        ...patch,
        publishedAt:
          nextStatus === 'published' && !draft.blogs[idx].publishedAt
            ? now.slice(0, 10)
            : draft.blogs[idx].publishedAt,
        updatedAt: now,
      };
      updated = draft.blogs[idx];
    });
    if (!updated) throw new NotFoundError('Blog post not found.');
    return updated;
  }

  try {
    await connectToMongo();
    const { Blog } = getMongoModels();
    const existing = await Blog.findOne({
      $or: [{ id: idOrSlug }, { slug: idOrSlug }],
    }).lean();
    if (!existing) throw new NotFoundError('Blog post not found.');
    const existingBlog = cleanMongoDoc<BlogRecord>(existing);
    const nextStatus = patch.status || existingBlog.status;

    const { _id, __v, id: _i, createdAt: _c, ...safePatch } = patch;
    void _id;
    void __v;
    void _i;
    void _c;

    const publishedAt =
      nextStatus === 'published' && !existingBlog.publishedAt
        ? now.slice(0, 10)
        : (patch.publishedAt as string | undefined) ?? existingBlog.publishedAt;

    const updatedDoc = await Blog.findOneAndUpdate(
      { id: existingBlog.id },
      { $set: { ...safePatch, publishedAt } },
      { new: true, lean: true }
    ).exec();
    if (!updatedDoc) throw new NotFoundError('Blog post not found.');
    const updated = cleanMongoDoc<BlogRecord>(updatedDoc);
    await syncBlogTaxonomyInMongo(updated.category, updated.tags);
    return updated;
  } catch (err) {
    rethrowMongoError(err, 'A blog post with this slug already exists.');
  }
}

export async function repoDeleteBlog(id: string): Promise<boolean> {
  if (!isMongoRequired()) {
    return mutateLocalDevDb((draft) => {
      const idx = draft.blogs.findIndex((b) => b.id === id);
      if (idx === -1) return false;
      draft.blogs.splice(idx, 1);
      return true;
    });
  }
  await connectToMongo();
  const res = await getMongoModels().Blog.deleteOne({ id });
  return res.deletedCount > 0;
}

export async function repoListTeamMembers(isAdmin: boolean): Promise<TeamMemberRecord[]> {
  if (!isMongoRequired()) {
    const db = await readDb();
    let items = [...db.teamMembers].sort((a, b) => a.order - b.order);
    if (!isAdmin) items = items.filter((m) => m.status === 'published');
    return items;
  }
  await connectToMongo();
  const filter = isAdmin ? {} : { status: 'published' };
  const docs = await getMongoModels().TeamMember.find(filter).sort({ order: 1 }).lean();
  return cleanMongoArray<TeamMemberRecord>(docs);
}

export async function repoCreateTeamMember(record: TeamMemberRecord): Promise<TeamMemberRecord> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      draft.teamMembers.push(record);
    });
    return record;
  }
  await connectToMongo();
  const doc = await getMongoModels().TeamMember.create(record);
  return cleanMongoDoc<TeamMemberRecord>(doc.toObject());
}

export async function repoUpdateTeamMember(
  id: string,
  patch: Record<string, unknown>
): Promise<TeamMemberRecord> {
  if (!isMongoRequired()) {
    let updated: TeamMemberRecord | null = null;
    await mutateLocalDevDb((draft) => {
      const idx = draft.teamMembers.findIndex((m) => m.id === id);
      if (idx === -1) return;
      draft.teamMembers[idx] = {
        ...draft.teamMembers[idx],
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      updated = draft.teamMembers[idx];
    });
    if (!updated) throw new NotFoundError('Team member not found.');
    return updated;
  }
  await connectToMongo();
  const { _id, __v, id: _i, createdAt: _c, ...safePatch } = patch;
  void _id;
  void __v;
  void _i;
  void _c;
  const updated = await getMongoModels()
    .TeamMember.findOneAndUpdate({ id }, { $set: safePatch }, { new: true, lean: true })
    .exec();
  if (!updated) throw new NotFoundError('Team member not found.');
  return cleanMongoDoc<TeamMemberRecord>(updated);
}

export async function repoDeleteTeamMember(id: string): Promise<boolean> {
  if (!isMongoRequired()) {
    return mutateLocalDevDb((draft) => {
      const idx = draft.teamMembers.findIndex((m) => m.id === id);
      if (idx === -1) return false;
      draft.teamMembers.splice(idx, 1);
      return true;
    });
  }
  await connectToMongo();
  const res = await getMongoModels().TeamMember.deleteOne({ id });
  return res.deletedCount > 0;
}

export async function repoListTestimonials(isAdmin: boolean): Promise<TestimonialRecord[]> {
  if (!isMongoRequired()) {
    const db = await readDb();
    let items = [...db.testimonials].sort((a, b) => a.order - b.order);
    if (!isAdmin) items = items.filter((t) => t.status === 'published');
    return items;
  }
  await connectToMongo();
  const filter = isAdmin ? {} : { status: 'published' };
  const docs = await getMongoModels().Testimonial.find(filter).sort({ order: 1 }).lean();
  return cleanMongoArray<TestimonialRecord>(docs);
}

export async function repoCreateTestimonial(record: TestimonialRecord): Promise<TestimonialRecord> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      draft.testimonials.push(record);
    });
    return record;
  }
  await connectToMongo();
  const doc = await getMongoModels().Testimonial.create(record);
  return cleanMongoDoc<TestimonialRecord>(doc.toObject());
}

export async function repoUpdateTestimonial(
  id: string,
  patch: Record<string, unknown>
): Promise<TestimonialRecord> {
  if (!isMongoRequired()) {
    let updated: TestimonialRecord | null = null;
    await mutateLocalDevDb((draft) => {
      const idx = draft.testimonials.findIndex((t) => t.id === id);
      if (idx === -1) return;
      draft.testimonials[idx] = {
        ...draft.testimonials[idx],
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      updated = draft.testimonials[idx];
    });
    if (!updated) throw new NotFoundError('Testimonial not found.');
    return updated;
  }
  await connectToMongo();
  const { _id, __v, id: _i, createdAt: _c, ...safePatch } = patch;
  void _id;
  void __v;
  void _i;
  void _c;
  const updated = await getMongoModels()
    .Testimonial.findOneAndUpdate({ id }, { $set: safePatch }, { new: true, lean: true })
    .exec();
  if (!updated) throw new NotFoundError('Testimonial not found.');
  return cleanMongoDoc<TestimonialRecord>(updated);
}

export async function repoDeleteTestimonial(id: string): Promise<boolean> {
  if (!isMongoRequired()) {
    return mutateLocalDevDb((draft) => {
      const idx = draft.testimonials.findIndex((t) => t.id === id);
      if (idx === -1) return false;
      draft.testimonials.splice(idx, 1);
      return true;
    });
  }
  await connectToMongo();
  const res = await getMongoModels().Testimonial.deleteOne({ id });
  return res.deletedCount > 0;
}

export async function repoGetSeoBundle(): Promise<{
  settings: SeoSettingsConfig;
  redirects: RedirectRuleRecord[];
}> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return { settings: db.seoSettings, redirects: db.redirects };
  }
  await connectToMongo();
  const [seoDoc, redirectDocs] = await Promise.all([
    getMongoModels().SeoSettings.findOne({ key: 'main' }).lean(),
    getMongoModels().Redirect.find().sort({ createdAt: -1 }).lean(),
  ]);
  const defaults = buildInitialState().seoSettings;
  return {
    settings:
      (seoDoc as unknown as { payload?: SeoSettingsConfig } | null)?.payload ??
      defaults,
    redirects: cleanMongoArray<RedirectRuleRecord>(redirectDocs),
  };
}

export async function repoCreateRedirect(rule: RedirectRuleRecord): Promise<RedirectRuleRecord> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      if (draft.redirects.some((r) => r.fromPath === rule.fromPath)) {
        throw new ConflictError('A redirect for this path already exists.');
      }
      draft.redirects.unshift(rule);
    });
    return rule;
  }
  try {
    await connectToMongo();
    const doc = await getMongoModels().Redirect.create(rule);
    return cleanMongoDoc<RedirectRuleRecord>(doc.toObject());
  } catch (err) {
    rethrowMongoError(err, 'A redirect for this path already exists.');
  }
}

export async function repoDeleteRedirect(id: string): Promise<boolean> {
  if (!isMongoRequired()) {
    return mutateLocalDevDb((draft) => {
      const idx = draft.redirects.findIndex((r) => r.id === id);
      if (idx === -1) return false;
      draft.redirects.splice(idx, 1);
      return true;
    });
  }
  await connectToMongo();
  const res = await getMongoModels().Redirect.deleteOne({ id });
  return res.deletedCount > 0;
}

export async function repoUpdateSeoSettings(
  patch: Record<string, unknown>
): Promise<SeoSettingsConfig> {
  const now = new Date().toISOString();
  if (!isMongoRequired()) {
    let updated!: SeoSettingsConfig;
    await mutateLocalDevDb((draft) => {
      draft.seoSettings = {
        ...draft.seoSettings,
        ...patch,
        updatedAt: now,
      };
      updated = draft.seoSettings;
    });
    return updated;
  }
  await connectToMongo();
  const { SeoSettings } = getMongoModels();
  const existingDoc = await SeoSettings.findOne({ key: 'main' }).lean();
  const current =
    (existingDoc as unknown as { payload?: SeoSettingsConfig } | null)?.payload ??
    buildInitialState().seoSettings;
  const nextPayload: SeoSettingsConfig = {
    ...current,
    ...patch,
    updatedAt: now,
  };
  await SeoSettings.findOneAndUpdate(
    { key: 'main' },
    { $set: { key: 'main', payload: nextPayload } },
    { upsert: true }
  );
  return nextPayload;
}

export async function repoGetSingleton<K extends 'featuredApp' | 'footer' | 'navigation' | 'popup'>(
  kind: K
): Promise<
  K extends 'featuredApp'
    ? FeaturedAppConfig
    : K extends 'footer'
      ? FooterConfig
      : K extends 'navigation'
        ? NavigationConfig
        : PopupConfig
> {
  type ReturnT = K extends 'featuredApp'
    ? FeaturedAppConfig
    : K extends 'footer'
      ? FooterConfig
      : K extends 'navigation'
        ? NavigationConfig
        : PopupConfig;

  if (!isMongoRequired()) {
    const db = await readDb();
    return db[kind] as ReturnT;
  }
  await connectToMongo();
  const models = getMongoModels();
  const defaults = buildInitialState();

  if (kind === 'featuredApp') {
    const doc = await models.FeaturedApp.findOne().lean();
    return (doc ? cleanMongoDoc<FeaturedAppConfig>(doc) : defaults.featuredApp) as ReturnT;
  }
  if (kind === 'footer') {
    const doc = await models.FooterSettings.findOne({ key: 'main' }).lean();
    return ((doc as unknown as { payload?: FooterConfig } | null)?.payload ?? defaults.footer) as ReturnT;
  }
  if (kind === 'navigation') {
    const doc = await models.Navigation.findOne({ key: 'main' }).lean();
    if (!doc) return defaults.navigation as ReturnT;
    const c = cleanMongoDoc<Record<string, unknown>>(doc);
    delete c.key;
    return c as unknown as ReturnT;
  }
  const doc = await models.PopupSettings.findOne({ key: 'main' }).lean();
  return ((doc as unknown as { payload?: PopupConfig } | null)?.payload ?? defaults.popup) as ReturnT;
}

export async function repoUpdateFeaturedApp(patch: Record<string, unknown>): Promise<FeaturedAppConfig> {
  const now = new Date().toISOString();
  if (!isMongoRequired()) {
    let updated!: FeaturedAppConfig;
    await mutateLocalDevDb((draft) => {
      draft.featuredApp = { ...draft.featuredApp, ...patch, updatedAt: now };
      updated = draft.featuredApp;
    });
    return updated;
  }
  await connectToMongo();
  const { FeaturedApp } = getMongoModels();
  const existing = await FeaturedApp.findOne().lean();
  const base = existing ? cleanMongoDoc<FeaturedAppConfig>(existing) : buildInitialState().featuredApp;
  const next: FeaturedAppConfig = { ...base, ...patch, updatedAt: now };
  await FeaturedApp.findOneAndUpdate(
    { id: next.id || 'featured-app-beego-live' },
    { $set: next },
    { upsert: true }
  );
  return next;
}

export async function repoUpdateFooter(patch: Record<string, unknown>): Promise<FooterConfig> {
  const now = new Date().toISOString();
  if (!isMongoRequired()) {
    let updated!: FooterConfig;
    await mutateLocalDevDb((draft) => {
      draft.footer = { ...draft.footer, ...patch, updatedAt: now };
      updated = draft.footer;
    });
    return updated;
  }
  await connectToMongo();
  const { FooterSettings } = getMongoModels();
  const existing = await FooterSettings.findOne({ key: 'main' }).lean();
  const base =
    (existing as unknown as { payload?: FooterConfig } | null)?.payload ??
    buildInitialState().footer;
  const next: FooterConfig = { ...base, ...patch, updatedAt: now };
  await FooterSettings.findOneAndUpdate(
    { key: 'main' },
    { $set: { key: 'main', payload: next } },
    { upsert: true }
  );
  return next;
}

export async function repoUpdateNavigation(patch: Record<string, unknown>): Promise<NavigationConfig> {
  const now = new Date().toISOString();
  if (!isMongoRequired()) {
    let updated!: NavigationConfig;
    await mutateLocalDevDb((draft) => {
      draft.navigation = { ...draft.navigation, ...patch, updatedAt: now };
      updated = draft.navigation;
    });
    return updated;
  }
  await connectToMongo();
  const { Navigation } = getMongoModels();
  const existing = await Navigation.findOne({ key: 'main' }).lean();
  const base = existing
    ? (() => {
        const c = cleanMongoDoc<Record<string, unknown>>(existing);
        delete c.key;
        return c as unknown as NavigationConfig;
      })()
    : buildInitialState().navigation;
  const next: NavigationConfig = { ...base, ...patch, updatedAt: now };
  await Navigation.findOneAndUpdate(
    { key: 'main' },
    { $set: { key: 'main', ...next } },
    { upsert: true }
  );
  return next;
}

export async function repoUpdatePopup(patch: Record<string, unknown>): Promise<PopupConfig> {
  const now = new Date().toISOString();
  if (!isMongoRequired()) {
    let updated!: PopupConfig;
    await mutateLocalDevDb((draft) => {
      draft.popup = { ...draft.popup, ...patch, updatedAt: now };
      updated = draft.popup;
    });
    return updated;
  }
  await connectToMongo();
  const { PopupSettings } = getMongoModels();
  const existing = await PopupSettings.findOne({ key: 'main' }).lean();
  const base =
    (existing as unknown as { payload?: PopupConfig } | null)?.payload ??
    buildInitialState().popup;
  const next: PopupConfig = { ...base, ...patch, updatedAt: now };
  await PopupSettings.findOneAndUpdate(
    { key: 'main' },
    { $set: { key: 'main', payload: next } },
    { upsert: true }
  );
  return next;
}

export async function repoGetSiteSettingsAdmin() {
  if (!isMongoRequired()) {
    const db = await readDb();
    return {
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
        mode: getConfiguredDbMode(),
        mongoConfigured: isMongoConfigured(),
      },
    };
  }

  await connectToMongo();
  const [siteDoc, secretDocs] = await Promise.all([
    getMongoModels().SiteSettings.findOne({ key: 'main' }).lean(),
    getMongoModels().EncryptedSecret.find({
      key: { $in: ['turnstileSecretKey', 'smtpPass'] },
    }).lean(),
  ]);

  const defaults = buildInitialState().siteSettings;
  const record = siteDoc as unknown as {
    payload?: SiteSettingsConfig;
    encryptedSecrets?: { turnstileSecretKey?: string; smtpPass?: string };
  } | null;
  const payload = record?.payload ?? defaults;
  const turnstileFromCol = (secretDocs as Array<{ key?: string; cipherText?: string }>).find(
    (s) => s.key === 'turnstileSecretKey'
  )?.cipherText;

  return {
    settings: {
      ...payload,
      securitySettings: {
        ...payload.securitySettings,
        hasTurnstileSecret: Boolean(
          process.env.TURNSTILE_SECRET_KEY?.trim() ||
            turnstileFromCol ||
            record?.encryptedSecrets?.turnstileSecretKey
        ),
      },
    },
    database: {
      mode: getConfiguredDbMode(),
      mongoConfigured: isMongoConfigured(),
    },
  };
}

export async function repoUpdateSiteSettings(input: {
  rest: Record<string, unknown>;
  turnstileSecretKey?: unknown;
  smtpPass?: unknown;
}): Promise<SiteSettingsConfig> {
  const now = new Date().toISOString();
  const { rest, turnstileSecretKey, smtpPass } = input;

  if (!isMongoRequired()) {
    let updated!: SiteSettingsConfig;
    await mutateLocalDevDb((draft) => {
      if (typeof turnstileSecretKey === 'string' && turnstileSecretKey.trim()) {
        draft.encryptedSecrets.turnstileSecretKey = encryptSecret(turnstileSecretKey.trim());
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
    return updated;
  }

  await connectToMongo();
  const { SiteSettings } = getMongoModels();
  const existing = (await SiteSettings.findOne({ key: 'main' }).lean()) as unknown as {
    payload?: SiteSettingsConfig;
    encryptedSecrets?: { turnstileSecretKey?: string; smtpPass?: string };
  } | null;

  const basePayload = existing?.payload ?? buildInitialState().siteSettings;
  const secrets = { ...(existing?.encryptedSecrets ?? {}) };

  if (typeof turnstileSecretKey === 'string' && turnstileSecretKey.trim()) {
    const encrypted = encryptSecret(turnstileSecretKey.trim());
    secrets.turnstileSecretKey = encrypted;
    await syncEncryptedSecretInMongo('turnstileSecretKey', encrypted);
  }
  if (typeof smtpPass === 'string' && smtpPass.trim()) {
    const encrypted = encryptSecret(smtpPass.trim());
    secrets.smtpPass = encrypted;
    await syncEncryptedSecretInMongo('smtpPass', encrypted);
  }

  const nextPayload: SiteSettingsConfig = {
    ...basePayload,
    ...rest,
    securitySettings: {
      ...basePayload.securitySettings,
      ...((rest.securitySettings as Record<string, unknown>) || {}),
      hasTurnstileSecret: Boolean(
        process.env.TURNSTILE_SECRET_KEY?.trim() || secrets.turnstileSecretKey
      ),
    },
    emailSettings: {
      ...basePayload.emailSettings,
      ...((rest.emailSettings as Record<string, unknown>) || {}),
    },
    updatedAt: now,
  };

  await SiteSettings.findOneAndUpdate(
    { key: 'main' },
    {
      $set: {
        key: 'main',
        payload: nextPayload,
        encryptedSecrets: secrets,
      },
    },
    { upsert: true }
  );

  return nextPayload;
}

export async function repoListUsersSafe(): Promise<Array<Omit<AdminUserRecord, 'passwordHash'>>> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return db.users.map(({ passwordHash: _o, ...u }) => {
      void _o;
      return u;
    });
  }
  await connectToMongo();
  const docs = await getMongoModels().User.find().select('-passwordHash').lean();
  return cleanMongoArray<Omit<AdminUserRecord, 'passwordHash'>>(docs);
}

export async function repoCreateUser(
  user: AdminUserRecord
): Promise<Omit<AdminUserRecord, 'passwordHash'>> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      if (draft.users.some((u) => u.email.toLowerCase() === user.email)) {
        throw new ConflictError('A user with this email already exists.');
      }
      if (!draft.roles.some((r) => r.slug === user.roleSlug)) {
        throw new ConflictError('Selected role does not exist.');
      }
      draft.users.push(user);
    });
    const { passwordHash: _o, ...safe } = user;
    void _o;
    return safe;
  }

  try {
    await connectToMongo();
    const { User, Role } = getMongoModels();
    const roleExists = await Role.findOne({ slug: user.roleSlug }).select('id').lean();
    if (!roleExists) throw new ConflictError('Selected role does not exist.');

    const createdDoc = await User.create(user);
    const cleaned = cleanMongoDoc<AdminUserRecord>(createdDoc.toObject());
    const { passwordHash: _o, ...safe } = cleaned;
    void _o;
    return safe;
  } catch (err) {
    rethrowMongoError(err, 'A user with this email already exists.');
  }
}

export async function repoUpdateUser(
  id: string,
  patch: {
    name?: string;
    roleSlug?: string;
    status?: 'active' | 'inactive';
    newPasswordHash?: string;
  }
): Promise<Omit<AdminUserRecord, 'passwordHash'>> {
  if (!isMongoRequired()) {
    let updatedSafe: Omit<AdminUserRecord, 'passwordHash'> | null = null;
    await mutateLocalDevDb((draft) => {
      const idx = draft.users.findIndex((u) => u.id === id);
      if (idx === -1) return;
      draft.users[idx] = {
        ...draft.users[idx],
        ...(patch.name ? { name: patch.name } : {}),
        ...(patch.roleSlug ? { roleSlug: patch.roleSlug } : {}),
        ...(patch.status ? { status: patch.status } : {}),
        ...(patch.newPasswordHash ? { passwordHash: patch.newPasswordHash } : {}),
        updatedAt: new Date().toISOString(),
      };
      if (patch.status === 'inactive') {
        for (const s of draft.sessions) {
          if (s.userId === id) s.active = false;
        }
      }
      const { passwordHash: _o, ...safe } = draft.users[idx];
      void _o;
      updatedSafe = safe;
    });
    if (!updatedSafe) throw new NotFoundError('User not found.');
    return updatedSafe;
  }

  return withMongoTransaction(async (mongoSession) => {
    const models = getMongoModels();
    const opts = mongoSession ? { session: mongoSession } : {};

    const $set: Record<string, unknown> = {};
    if (patch.name) $set.name = patch.name;
    if (patch.roleSlug) $set.roleSlug = patch.roleSlug;
    if (patch.status) $set.status = patch.status;
    if (patch.newPasswordHash) $set.passwordHash = patch.newPasswordHash;

    const updatedDoc = await models.User.findOneAndUpdate(
      { id },
      { $set },
      { new: true, lean: true, ...opts }
    ).exec();
    if (!updatedDoc) throw new NotFoundError('User not found.');

    if (patch.status === 'inactive') {
      await models.Session.updateMany(
        { userId: id },
        { $set: { active: false } },
        opts
      );
    }

    const cleaned = cleanMongoDoc<AdminUserRecord>(updatedDoc);
    const { passwordHash: _o, ...safe } = cleaned;
    void _o;
    return safe;
  });
}

export async function repoDeleteUser(id: string): Promise<boolean> {
  if (!isMongoRequired()) {
    return mutateLocalDevDb((draft) => {
      const idx = draft.users.findIndex((u) => u.id === id);
      if (idx === -1) return false;
      if (draft.users[idx].roleSlug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN) {
        const superAdmins = draft.users.filter(
          (u) => u.roleSlug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN
        ).length;
        if (superAdmins <= 1) {
          throw new ValidationRuleError('Cannot delete the last Super Admin.');
        }
      }
      draft.users.splice(idx, 1);
      return true;
    });
  }

  return withMongoTransaction(async (mongoSession) => {
    const models = getMongoModels();
    const opts = mongoSession ? { session: mongoSession } : {};
    const target = await models.User.findOne({ id }, undefined, opts).lean();
    if (!target) return false;
    if ((target as { roleSlug: string }).roleSlug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN) {
      const superAdmins = await models.User.countDocuments(
        { roleSlug: SYSTEM_ROLE_SLUGS.SUPER_ADMIN },
        opts
      );
      if (superAdmins <= 1) {
        throw new ValidationRuleError('Cannot delete the last Super Admin.');
      }
    }
    await models.User.deleteOne({ id }, opts);
    await models.Session.deleteMany({ userId: id }, opts);
    return true;
  });
}

export async function repoListRoles(): Promise<RoleRecord[]> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return db.roles;
  }
  await connectToMongo();
  const docs = await getMongoModels().Role.find().lean();
  return cleanMongoArray<RoleRecord>(docs);
}

export async function repoCreateRole(role: RoleRecord): Promise<RoleRecord> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      if (draft.roles.some((r) => r.slug === role.slug)) {
        throw new ConflictError('Role slug already exists.');
      }
      draft.roles.push(role);
    });
    return role;
  }
  try {
    await connectToMongo();
    const doc = await getMongoModels().Role.create(role);
    return cleanMongoDoc<RoleRecord>(doc.toObject());
  } catch (err) {
    rethrowMongoError(err, 'Role slug already exists.');
  }
}

export async function repoUpdateRole(
  idOrSlug: string,
  patch: { name?: string; description?: string; permissions?: PermissionKey[] }
): Promise<RoleRecord> {
  if (!isMongoRequired()) {
    let updated: RoleRecord | null = null;
    await mutateLocalDevDb((draft) => {
      const idx = draft.roles.findIndex((r) => r.id === idOrSlug || r.slug === idOrSlug);
      if (idx === -1) return;
      draft.roles[idx] = {
        ...draft.roles[idx],
        ...(patch.name ? { name: patch.name } : {}),
        ...(patch.description !== undefined ? { description: patch.description } : {}),
        ...(patch.permissions ? { permissions: patch.permissions } : {}),
        updatedAt: new Date().toISOString(),
      };
      updated = draft.roles[idx];
    });
    if (!updated) throw new NotFoundError('Role not found.');
    return updated;
  }

  await connectToMongo();
  const $set: Record<string, unknown> = {};
  if (patch.name) $set.name = patch.name;
  if (patch.description !== undefined) $set.description = patch.description;
  if (patch.permissions) $set.permissions = patch.permissions;

  const updated = await getMongoModels()
    .Role.findOneAndUpdate(
      { $or: [{ id: idOrSlug }, { slug: idOrSlug }] },
      { $set },
      { new: true, lean: true }
    )
    .exec();
  if (!updated) throw new NotFoundError('Role not found.');
  return cleanMongoDoc<RoleRecord>(updated);
}

export async function repoDeleteRole(id: string): Promise<boolean> {
  if (!isMongoRequired()) {
    return mutateLocalDevDb((draft) => {
      const idx = draft.roles.findIndex((r) => r.id === id);
      if (idx === -1) return false;
      if (draft.roles[idx].isSystem) {
        throw new ValidationRuleError('Default system roles cannot be deleted.');
      }
      draft.roles.splice(idx, 1);
      return true;
    });
  }

  await connectToMongo();
  const { Role } = getMongoModels();
  const target = await Role.findOne({ id }).lean();
  if (!target) return false;
  if ((target as { isSystem?: boolean }).isSystem) {
    throw new ValidationRuleError('Default system roles cannot be deleted.');
  }
  const res = await Role.deleteOne({ id });
  return res.deletedCount > 0;
}

export async function repoListAuditLogs(params: {
  action?: string;
  search?: string;
}): Promise<AuditLogRecord[]> {
  if (!isMongoRequired()) {
    const db = await readDb();
    let logs = [...db.auditLogs];
    if (params.action) {
      const af = params.action.toLowerCase();
      logs = logs.filter((l) => l.action.toLowerCase().includes(af));
    }
    if (params.search) {
      const s = params.search.toLowerCase();
      logs = logs.filter(
        (l) =>
          l.actorEmail.toLowerCase().includes(s) ||
          l.details.toLowerCase().includes(s) ||
          l.resource.toLowerCase().includes(s)
      );
    }
    return logs;
  }

  await connectToMongo();
  const filter: Record<string, unknown> = {};
  if (params.action) {
    filter.action = { $regex: escapeRegex(params.action), $options: 'i' };
  }
  if (params.search) {
    const rx = { $regex: escapeRegex(params.search), $options: 'i' };
    filter.$or = [{ actorEmail: rx }, { details: rx }, { resource: rx }];
  }
  const docs = await getMongoModels()
    .AuditLog.find(filter)
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();
  return cleanMongoArray<AuditLogRecord>(docs);
}

// ---------------------------------------------------------------------------
// Leads CRM Operations
// ---------------------------------------------------------------------------

export async function repoGetSecurityAndForms() {
  if (!isMongoRequired()) {
    const db = await readDb();
    return {
      siteSettings: db.siteSettings,
      turnstileSecretKey: db.encryptedSecrets.turnstileSecretKey || '',
    };
  }
  await connectToMongo();
  const [siteDoc, secretDoc] = await Promise.all([
    getMongoModels().SiteSettings.findOne({ key: 'main' }).lean(),
    getMongoModels().EncryptedSecret.findOne({ key: 'turnstileSecretKey' }).lean(),
  ]);
  const record = siteDoc as unknown as {
    payload?: SiteSettingsConfig;
    encryptedSecrets?: { turnstileSecretKey?: string };
  } | null;
  return {
    siteSettings: record?.payload ?? buildInitialState().siteSettings,
    turnstileSecretKey:
      (secretDoc as { cipherText?: string } | null)?.cipherText ||
      record?.encryptedSecrets?.turnstileSecretKey ||
      '',
  };
}

export async function repoCreatePublicLead(params: {
  leadData: Omit<LeadRecord, 'duplicateOfLeadId'>;
  cleanPhoneDigits: string;
  createNotification: boolean;
}): Promise<{ createdLead: LeadRecord; notification: NotificationRecord | null }> {
  const { leadData, cleanPhoneDigits, createNotification } = params;
  const now = leadData.submittedAt;

  if (!isMongoRequired()) {
    let createdLead!: LeadRecord;
    let notification: NotificationRecord | null = null;
    await mutateLocalDevDb((draft) => {
      const duplicate = draft.leads.find(
        (existing) =>
          existing.email.toLowerCase() === leadData.email.toLowerCase() ||
          (cleanPhoneDigits &&
            existing.phone.replace(/[^0-9]/g, '') === cleanPhoneDigits)
      );
      createdLead = {
        ...leadData,
        duplicateOfLeadId: duplicate?.leadId,
      };
      draft.leads.unshift(createdLead);
      draft.leadActivities.unshift({
        id: crypto.randomUUID(),
        leadId: createdLead.id,
        actorName: 'Website Visitor',
        action: 'Lead Created',
        details: `Submitted via ${createdLead.leadSource} (${createdLead.landingPageUrl})${
          duplicate ? ` · Possible duplicate of ${duplicate.leadId}` : ''
        }`,
        createdAt: now,
      });
      if (createNotification) {
        notification = {
          id: crypto.randomUUID(),
          type: 'lead',
          title: `New Enquiry: ${createdLead.fullName}`,
          message: `${createdLead.serviceRequired} · ${createdLead.leadSource}`,
          href: `/admin/leads/${createdLead.id}`,
          read: false,
          createdAt: now,
        };
        draft.notifications.unshift(notification);
        if (draft.notifications.length > 100) {
          draft.notifications = draft.notifications.slice(0, 100);
        }
      }
    });
    return { createdLead, notification };
  }

  return withMongoTransaction(async (mongoSession) => {
    const models = getMongoModels();
    const opts = mongoSession ? { session: mongoSession } : {};

    const candidates = await models.Lead.find(
      {
        $or: [
          { email: leadData.email.toLowerCase() },
          { phone: leadData.phone },
        ],
      },
      'leadId email phone',
      opts
    )
      .limit(5)
      .lean();

    const duplicate = candidates.find((c) => {
      const rec = c as { email?: string; phone?: string };
      return (
        rec.email?.toLowerCase() === leadData.email.toLowerCase() ||
        (cleanPhoneDigits &&
          String(rec.phone || '').replace(/[^0-9]/g, '') === cleanPhoneDigits)
      );
    }) as { leadId?: string } | undefined;

    const createdLead: LeadRecord = {
      ...leadData,
      duplicateOfLeadId: duplicate?.leadId,
    };

    await models.Lead.create([createdLead], opts);

    const activity: LeadActivityRecord = {
      id: crypto.randomUUID(),
      leadId: createdLead.id,
      actorName: 'Website Visitor',
      action: 'Lead Created',
      details: `Submitted via ${createdLead.leadSource} (${createdLead.landingPageUrl})${
        duplicate?.leadId ? ` · Possible duplicate of ${duplicate.leadId}` : ''
      }`,
      createdAt: now,
    };
    await models.LeadActivity.create([activity], opts);

    let notification: NotificationRecord | null = null;
    if (createNotification) {
      notification = {
        id: crypto.randomUUID(),
        type: 'lead',
        title: `New Enquiry: ${createdLead.fullName}`,
        message: `${createdLead.serviceRequired} · ${createdLead.leadSource}`,
        href: `/admin/leads/${createdLead.id}`,
        read: false,
        createdAt: now,
      };
      await models.Notification.create([notification], opts);
    }

    return { createdLead, notification };
  });
}

export async function repoListLeads(params: {
  search?: string;
  status?: string;
  service?: string;
  source?: string;
  fromMs?: number | null;
  toMs?: number | null;
  page?: number;
  limit?: number;
  exportAll?: boolean;
}): Promise<{
  filtered: LeadRecord[];
  allTotal: number;
  filteredTotal?: number;
  statusCounts: Record<string, number>;
}> {
  if (!isMongoRequired()) {
    const db = await readDb();
    const allLeads = [...db.leads];
    let items = [...allLeads];
    if (params.search) {
      const s = params.search.toLowerCase();
      items = items.filter(
        (l) =>
          l.fullName.toLowerCase().includes(s) ||
          l.email.toLowerCase().includes(s) ||
          l.phone.toLowerCase().includes(s) ||
          l.leadId.toLowerCase().includes(s) ||
          l.serviceRequired.toLowerCase().includes(s)
      );
    }
    if (params.status && params.status !== 'All') {
      items = items.filter((l) => l.status === params.status);
    }
    if (params.service && params.service !== 'all') {
      const sv = params.service.toLowerCase();
      items = items.filter((l) => l.serviceRequired.toLowerCase().includes(sv));
    }
    if (params.source && params.source !== 'all') {
      const sr = params.source.toLowerCase();
      items = items.filter((l) => l.leadSource.toLowerCase() === sr);
    }
    if (params.fromMs && !Number.isNaN(params.fromMs)) {
      items = items.filter((l) => new Date(l.submittedAt).getTime() >= params.fromMs!);
    }
    if (params.toMs && !Number.isNaN(params.toMs)) {
      items = items.filter((l) => new Date(l.submittedAt).getTime() <= params.toMs! + 86400000);
    }

    const statusCounts = LEAD_STATUSES.reduce<Record<string, number>>((acc, st) => {
      acc[st] = allLeads.filter((l) => l.status === st).length;
      return acc;
    }, {});

    return {
      filtered: items,
      allTotal: allLeads.length,
      filteredTotal: items.length,
      statusCounts,
    };
  }

  await connectToMongo();
  const { Lead } = getMongoModels();
  const filter: Record<string, unknown> = {};

  if (params.search) {
    const rx = { $regex: escapeRegex(params.search), $options: 'i' };
    filter.$or = [
      { fullName: rx },
      { email: rx },
      { phone: rx },
      { leadId: rx },
      { serviceRequired: rx },
    ];
  }
  if (params.status && params.status !== 'All') {
    filter.status = params.status;
  }
  if (params.service && params.service !== 'all') {
    filter.serviceRequired = { $regex: escapeRegex(params.service), $options: 'i' };
  }
  if (params.source && params.source !== 'all') {
    filter.leadSource = { $regex: `^${escapeRegex(params.source)}$`, $options: 'i' };
  }
  if (
    (params.fromMs && !Number.isNaN(params.fromMs)) ||
    (params.toMs && !Number.isNaN(params.toMs))
  ) {
    const range: Record<string, string> = {};
    if (params.fromMs && !Number.isNaN(params.fromMs)) {
      range.$gte = new Date(params.fromMs).toISOString();
    }
    if (params.toMs && !Number.isNaN(params.toMs)) {
      range.$lte = new Date(params.toMs + 86400000).toISOString();
    }
    filter.submittedAt = range;
  }

  const useDbPagination =
    !params.exportAll &&
    typeof params.page === 'number' &&
    typeof params.limit === 'number' &&
    params.page >= 1 &&
    params.limit >= 1;

  const query = Lead.find(filter).sort({ submittedAt: -1 });
  if (useDbPagination) {
    query.skip((params.page! - 1) * params.limit!).limit(params.limit!);
  }

  const [docs, filteredTotal, aggStatusRows] = await Promise.all([
    query.lean(),
    Lead.countDocuments(filter),
    Lead.aggregate<{ _id: string; count: number }>([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(aggStatusRows.map((row) => [row._id, row.count]));
  let allTotal = 0;
  const statusCounts = LEAD_STATUSES.reduce<Record<string, number>>((acc, st) => {
    const c = countMap.get(st) ?? 0;
    acc[st] = c;
    allTotal += c;
    return acc;
  }, {});

  return {
    filtered: cleanMongoArray<LeadRecord>(docs),
    allTotal,
    filteredTotal,
    statusCounts,
  };
}

export async function repoCreateManualLead(
  lead: LeadRecord,
  activity: LeadActivityRecord
): Promise<void> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      draft.leads.unshift(lead);
      draft.leadActivities.unshift(activity);
    });
    return;
  }

  await withMongoTransaction(async (mongoSession) => {
    const models = getMongoModels();
    const opts = mongoSession ? { session: mongoSession } : {};
    await models.Lead.create([lead], opts);
    await models.LeadActivity.create([activity], opts);
  });
}

export async function repoBulkDeleteLeads(ids: string[]): Promise<number> {
  if (!isMongoRequired()) {
    let deleted = 0;
    await mutateLocalDevDb((draft) => {
      const idSet = new Set(ids);
      const before = draft.leads.length;
      draft.leads = draft.leads.filter((l) => !idSet.has(l.id));
      draft.leadNotes = draft.leadNotes.filter((n) => !idSet.has(n.leadId));
      draft.leadActivities = draft.leadActivities.filter((a) => !idSet.has(a.leadId));
      deleted = before - draft.leads.length;
    });
    return deleted;
  }

  return withMongoTransaction(async (mongoSession) => {
    const models = getMongoModels();
    const opts = mongoSession ? { session: mongoSession } : {};
    const res = await models.Lead.deleteMany({ id: { $in: ids } }, opts);
    await models.LeadNote.deleteMany({ leadId: { $in: ids } }, opts);
    await models.LeadActivity.deleteMany({ leadId: { $in: ids } }, opts);
    return res.deletedCount ?? 0;
  });
}

export async function repoBulkUpdateLeadsStatus(
  ids: string[],
  nextStatus: LeadRecord['status'],
  actor: { id: string; name: string }
): Promise<number> {
  const now = new Date().toISOString();
  if (!isMongoRequired()) {
    let updated = 0;
    await mutateLocalDevDb((draft) => {
      for (const l of draft.leads) {
        if (ids.includes(l.id)) {
          l.status = nextStatus;
          l.updatedAt = now;
          updated++;
          draft.leadActivities.unshift({
            id: crypto.randomUUID(),
            leadId: l.id,
            actorId: actor.id,
            actorName: actor.name,
            action: 'Status Updated',
            details: `Bulk updated status to ${nextStatus}`,
            createdAt: now,
          });
        }
      }
    });
    return updated;
  }

  return withMongoTransaction(async (mongoSession) => {
    const models = getMongoModels();
    const opts = mongoSession ? { session: mongoSession } : {};
    const targets = await models.Lead.find({ id: { $in: ids } }, 'id', opts).lean();
    if (targets.length === 0) return 0;

    await models.Lead.updateMany(
      { id: { $in: ids } },
      { $set: { status: nextStatus } },
      opts
    );

    const activities: LeadActivityRecord[] = targets.map((t) => ({
      id: crypto.randomUUID(),
      leadId: String((t as { id: string }).id),
      actorId: actor.id,
      actorName: actor.name,
      action: 'Status Updated',
      details: `Bulk updated status to ${nextStatus}`,
      createdAt: now,
    }));
    await models.LeadActivity.insertMany(activities, opts);
    return targets.length;
  });
}

export async function repoGetLeadDetail(idOrLeadId: string): Promise<{
  lead: LeadRecord;
  notes: LeadNoteRecord[];
  activities: LeadActivityRecord[];
} | null> {
  if (!isMongoRequired()) {
    const db = await readDb();
    const lead = db.leads.find((l) => l.id === idOrLeadId || l.leadId === idOrLeadId);
    if (!lead) return null;
    return {
      lead,
      notes: db.leadNotes
        .filter((n) => n.leadId === lead.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      activities: db.leadActivities
        .filter((a) => a.leadId === lead.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    };
  }

  await connectToMongo();
  const models = getMongoModels();
  const leadDoc = await models.Lead.findOne({
    $or: [{ id: idOrLeadId }, { leadId: idOrLeadId }],
  }).lean();
  if (!leadDoc) return null;
  const lead = cleanMongoDoc<LeadRecord>(leadDoc);

  const [noteDocs, activityDocs] = await Promise.all([
    models.LeadNote.find({ leadId: lead.id }).sort({ createdAt: -1 }).lean(),
    models.LeadActivity.find({ leadId: lead.id }).sort({ createdAt: -1 }).lean(),
  ]);

  return {
    lead,
    notes: cleanMongoArray<LeadNoteRecord>(noteDocs),
    activities: cleanMongoArray<LeadActivityRecord>(activityDocs),
  };
}

export async function repoAddLeadNote(
  idOrLeadId: string,
  author: { id: string; name: string },
  cleanContent: string
): Promise<LeadNoteRecord> {
  const now = new Date().toISOString();
  if (!isMongoRequired()) {
    let createdNote: LeadNoteRecord | null = null;
    await mutateLocalDevDb((draft) => {
      const lead = draft.leads.find((l) => l.id === idOrLeadId || l.leadId === idOrLeadId);
      if (!lead) return;
      createdNote = {
        id: crypto.randomUUID(),
        leadId: lead.id,
        authorId: author.id,
        authorName: author.name,
        content: cleanContent,
        createdAt: now,
      };
      draft.leadNotes.unshift(createdNote);
      draft.leadActivities.unshift({
        id: crypto.randomUUID(),
        leadId: lead.id,
        actorId: author.id,
        actorName: author.name,
        action: 'Note Added',
        details: cleanContent.slice(0, 120),
        createdAt: now,
      });
      lead.updatedAt = now;
    });
    if (!createdNote) throw new NotFoundError('Lead not found.');
    return createdNote;
  }

  return withMongoTransaction(async (mongoSession) => {
    const models = getMongoModels();
    const opts = mongoSession ? { session: mongoSession } : {};
    const leadDoc = await models.Lead.findOne(
      { $or: [{ id: idOrLeadId }, { leadId: idOrLeadId }] },
      undefined,
      opts
    ).lean();
    if (!leadDoc) throw new NotFoundError('Lead not found.');
    const leadId = String((leadDoc as { id: string }).id);

    const createdNote: LeadNoteRecord = {
      id: crypto.randomUUID(),
      leadId,
      authorId: author.id,
      authorName: author.name,
      content: cleanContent,
      createdAt: now,
    };
    await models.LeadNote.create([createdNote], opts);
    await models.LeadActivity.create(
      [
        {
          id: crypto.randomUUID(),
          leadId,
          actorId: author.id,
          actorName: author.name,
          action: 'Note Added',
          details: cleanContent.slice(0, 120),
          createdAt: now,
        },
      ],
      opts
    );
    await models.Lead.updateOne({ id: leadId }, { $set: { updatedAt: now } }, opts);
    return createdNote;
  });
}

export async function repoUpdateLead(
  idOrLeadId: string,
  parsedData: {
    status?: LeadRecord['status'];
    assignedToId?: string | null;
    assignedToName?: string | null;
    followUpDate?: string | null;
    serviceRequired?: string;
    estimatedBudget?: string;
    country?: string;
  },
  actor: { id: string; name: string }
): Promise<LeadRecord> {
  const now = new Date().toISOString();

  if (!isMongoRequired()) {
    let updatedLead: LeadRecord | null = null;
    await mutateLocalDevDb((draft) => {
      const lead = draft.leads.find((l) => l.id === idOrLeadId || l.leadId === idOrLeadId);
      if (!lead) return;
      const changes: string[] = [];
      if (parsedData.status && parsedData.status !== lead.status) {
        changes.push(`Status: ${lead.status} -> ${parsedData.status}`);
        lead.status = parsedData.status;
      }
      if (parsedData.assignedToId !== undefined) {
        lead.assignedToId = parsedData.assignedToId || undefined;
        if (parsedData.assignedToId) {
          const assignee = draft.users.find((u) => u.id === parsedData.assignedToId);
          lead.assignedToName = assignee?.name || parsedData.assignedToName || '';
          changes.push(`Assigned to ${lead.assignedToName}`);
        } else {
          lead.assignedToName = undefined;
          changes.push('Unassigned lead');
        }
      }
      if (parsedData.followUpDate !== undefined) {
        lead.followUpDate = parsedData.followUpDate || undefined;
        changes.push(
          parsedData.followUpDate
            ? `Follow-up set for ${parsedData.followUpDate}`
            : 'Follow-up cleared'
        );
      }
      if (parsedData.serviceRequired) lead.serviceRequired = parsedData.serviceRequired;
      if (parsedData.estimatedBudget) lead.estimatedBudget = parsedData.estimatedBudget;
      if (parsedData.country) lead.country = parsedData.country;
      lead.updatedAt = now;
      updatedLead = { ...lead };

      if (changes.length > 0) {
        draft.leadActivities.unshift({
          id: crypto.randomUUID(),
          leadId: lead.id,
          actorId: actor.id,
          actorName: actor.name,
          action: 'Lead Updated',
          details: changes.join(' · '),
          createdAt: now,
        });
      }
    });
    if (!updatedLead) throw new NotFoundError('Lead not found.');
    return updatedLead;
  }

  return withMongoTransaction(async (mongoSession) => {
    const models = getMongoModels();
    const opts = mongoSession ? { session: mongoSession } : {};

    const leadDoc = await models.Lead.findOne(
      { $or: [{ id: idOrLeadId }, { leadId: idOrLeadId }] },
      undefined,
      opts
    ).lean();
    if (!leadDoc) throw new NotFoundError('Lead not found.');
    const lead = cleanMongoDoc<LeadRecord>(leadDoc);

    const changes: string[] = [];
    const $set: Record<string, unknown> = {};

    if (parsedData.status && parsedData.status !== lead.status) {
      changes.push(`Status: ${lead.status} -> ${parsedData.status}`);
      $set.status = parsedData.status;
    }
    if (parsedData.assignedToId !== undefined) {
      if (parsedData.assignedToId) {
        const assigneeDoc = await models.User.findOne(
          { id: parsedData.assignedToId },
          'name',
          opts
        ).lean();
        const assigneeName =
          (assigneeDoc as { name?: string } | null)?.name ||
          parsedData.assignedToName ||
          '';
        $set.assignedToId = parsedData.assignedToId;
        $set.assignedToName = assigneeName;
        changes.push(`Assigned to ${assigneeName}`);
      } else {
        $set.assignedToId = '';
        $set.assignedToName = '';
        changes.push('Unassigned lead');
      }
    }
    if (parsedData.followUpDate !== undefined) {
      $set.followUpDate = parsedData.followUpDate || '';
      changes.push(
        parsedData.followUpDate
          ? `Follow-up set for ${parsedData.followUpDate}`
          : 'Follow-up cleared'
      );
    }
    if (parsedData.serviceRequired) $set.serviceRequired = parsedData.serviceRequired;
    if (parsedData.estimatedBudget) $set.estimatedBudget = parsedData.estimatedBudget;
    if (parsedData.country) $set.country = parsedData.country;

    const updatedDoc = await models.Lead.findOneAndUpdate(
      { id: lead.id },
      { $set },
      { new: true, lean: true, ...opts }
    ).exec();
    if (!updatedDoc) throw new NotFoundError('Lead not found.');

    if (changes.length > 0) {
      await models.LeadActivity.create(
        [
          {
            id: crypto.randomUUID(),
            leadId: lead.id,
            actorId: actor.id,
            actorName: actor.name,
            action: 'Lead Updated',
            details: changes.join(' · '),
            createdAt: now,
          },
        ],
        opts
      );
    }

    return cleanMongoDoc<LeadRecord>(updatedDoc);
  });
}

export async function repoDeleteLead(idOrLeadId: string): Promise<boolean> {
  if (!isMongoRequired()) {
    return mutateLocalDevDb((draft) => {
      const idx = draft.leads.findIndex(
        (l) => l.id === idOrLeadId || l.leadId === idOrLeadId
      );
      if (idx === -1) return false;
      const removedId = draft.leads[idx].id;
      draft.leads.splice(idx, 1);
      draft.leadNotes = draft.leadNotes.filter((n) => n.leadId !== removedId);
      draft.leadActivities = draft.leadActivities.filter((a) => a.leadId !== removedId);
      return true;
    });
  }

  return withMongoTransaction(async (mongoSession) => {
    const models = getMongoModels();
    const opts = mongoSession ? { session: mongoSession } : {};
    const target = await models.Lead.findOne(
      { $or: [{ id: idOrLeadId }, { leadId: idOrLeadId }] },
      'id',
      opts
    ).lean();
    if (!target) return false;
    const removedId = String((target as { id: string }).id);
    await models.Lead.deleteOne({ id: removedId }, opts);
    await models.LeadNote.deleteMany({ leadId: removedId }, opts);
    await models.LeadActivity.deleteMany({ leadId: removedId }, opts);
    return true;
  });
}

// ---------------------------------------------------------------------------
// Media Operations
// ---------------------------------------------------------------------------

export async function repoListMedia(params: {
  mediaType?: string;
  search?: string;
}): Promise<MediaAssetRecord[]> {
  let items: MediaAssetRecord[];
  if (!isMongoRequired()) {
    const db = await readDb();
    items = [...db.media];
  } else {
    await connectToMongo();
    const filter: Record<string, unknown> = {};
    if (params.mediaType && params.mediaType !== 'all') {
      filter.mediaType = params.mediaType;
    }
    const docs = await getMongoModels()
      .Media.find(filter)
      .sort({ createdAt: -1 })
      .lean();
    items = cleanMongoArray<MediaAssetRecord>(docs);
  }

  if (params.mediaType && params.mediaType !== 'all') {
    items = items.filter((m) => m.mediaType === params.mediaType);
  }
  if (params.search) {
    const s = params.search.toLowerCase();
    items = items.filter(
      (m) =>
        m.filename.toLowerCase().includes(s) ||
        (m.altText || '').toLowerCase().includes(s)
    );
  }
  return items;
}

export async function repoCreateMedia(record: MediaAssetRecord): Promise<MediaAssetRecord> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      draft.media.unshift(record);
    });
    return record;
  }
  await connectToMongo();
  const doc = await getMongoModels().Media.create(record);
  return cleanMongoDoc<MediaAssetRecord>(doc.toObject());
}

export async function repoDeleteMedia(id: string): Promise<{ found: boolean; url: string }> {
  if (!isMongoRequired()) {
    let removedUrl = '';
    const found = await mutateLocalDevDb((draft) => {
      const idx = draft.media.findIndex((m) => m.id === id);
      if (idx === -1) return false;
      removedUrl = draft.media[idx].url;
      draft.media.splice(idx, 1);
      return true;
    });
    return { found, url: removedUrl };
  }

  await connectToMongo();
  const deleted = await getMongoModels().Media.findOneAndDelete({ id }).lean();
  if (!deleted) return { found: false, url: '' };
  return { found: true, url: String((deleted as { url?: string }).url || '') };
}

// ---------------------------------------------------------------------------
// Notifications & Analytics
// ---------------------------------------------------------------------------

export async function repoListNotifications(): Promise<{
  items: NotificationRecord[];
  unreadCount: number;
}> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return {
      items: db.notifications.slice(0, 40),
      unreadCount: db.notifications.filter((n) => !n.read).length,
    };
  }
  await connectToMongo();
  const { Notification } = getMongoModels();
  const [docs, unreadCount] = await Promise.all([
    Notification.find().sort({ createdAt: -1 }).limit(40).lean(),
    Notification.countDocuments({ read: false }),
  ]);
  return {
    items: cleanMongoArray<NotificationRecord>(docs),
    unreadCount,
  };
}

export async function repoMarkNotificationsRead(params: {
  id?: string;
  markAll?: boolean;
}): Promise<void> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      if (params.markAll) {
        for (const n of draft.notifications) n.read = true;
      } else if (params.id) {
        const target = draft.notifications.find((n) => n.id === params.id);
        if (target) target.read = true;
      }
    });
    return;
  }
  await connectToMongo();
  const { Notification } = getMongoModels();
  if (params.markAll) {
    await Notification.updateMany({ read: false }, { $set: { read: true } });
  } else if (params.id) {
    await Notification.updateOne({ id: params.id }, { $set: { read: true } });
  }
}

export async function repoTrackAnalyticsEvent(event: AnalyticsEventRecord): Promise<void> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      draft.analyticsEvents.unshift(event);
      if (draft.analyticsEvents.length > 5000) {
        draft.analyticsEvents = draft.analyticsEvents.slice(0, 5000);
      }
    });
    return;
  }
  await connectToMongo();
  await getMongoModels().AnalyticsEvent.create(event);
}

export async function repoGetAnalyticsCollections() {
  if (!isMongoRequired()) {
    const db = await readDb();
    return {
      leads: db.leads,
      analyticsEvents: db.analyticsEvents,
      projects: db.projects,
      services: db.services,
      blogs: db.blogs,
      pages: db.pages,
      usersCount: db.users.length,
      mediaCount: db.media.length,
      googleAnalyticsId: db.seoSettings.googleAnalyticsId,
    };
  }
  await connectToMongo();
  const m = getMongoModels();
  const [
    leads,
    analyticsEvents,
    projects,
    services,
    blogs,
    pages,
    usersCount,
    mediaCount,
    seoDoc,
  ] = await Promise.all([
    m.Lead.find()
      .sort({ submittedAt: -1 })
      .select('id leadId fullName companyName email phone country serviceRequired estimatedBudget status leadSource submittedAt assignedToName -_id')
      .lean(),
    m.AnalyticsEvent.find()
      .sort({ createdAt: -1 })
      .limit(5000)
      .select('eventType path source utmSource createdAt -_id')
      .lean(),
    m.Project.find().select('status -_id').lean(),
    m.Service.find().select('status -_id').lean(),
    m.Blog.find().select('status -_id').lean(),
    m.Page.find().select('status -_id').lean(),
    m.User.countDocuments(),
    m.Media.countDocuments(),
    m.SeoSettings.findOne({ key: 'main' }).select('payload.googleAnalyticsId -_id').lean(),
  ]);

  return {
    leads: cleanMongoArray<LeadRecord>(leads),
    analyticsEvents: cleanMongoArray<AnalyticsEventRecord>(analyticsEvents),
    projects: cleanMongoArray<Pick<ProjectRecord, 'status'>>(projects),
    services: cleanMongoArray<Pick<ServiceRecord, 'status'>>(services),
    blogs: cleanMongoArray<Pick<BlogRecord, 'status'>>(blogs),
    pages: cleanMongoArray<Pick<PageRecord, 'status'>>(pages),
    usersCount,
    mediaCount,
    googleAnalyticsId:
      (seoDoc as unknown as { payload?: SeoSettingsConfig } | null)?.payload
        ?.googleAnalyticsId || '',
  };
}

// ---------------------------------------------------------------------------
// AI Settings & Logs
// ---------------------------------------------------------------------------

export async function repoGetAiAdminState(): Promise<{
  aiSettings: AiSettingsConfig;
  encryptedGeminiKey: string;
  logs: AiLogRecord[];
}> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return {
      aiSettings: db.aiSettings,
      encryptedGeminiKey: db.encryptedSecrets.geminiApiKey || '',
      logs: db.aiLogs,
    };
  }
  await connectToMongo();
  const models = getMongoModels();
  const [aiDoc, aiLogDocs, secretDoc] = await Promise.all([
    models.AiSettings.findOne({ key: 'main' }).lean(),
    models.AiLog.find().sort({ createdAt: -1 }).limit(100).lean(),
    models.EncryptedSecret.findOne({ key: 'geminiApiKey' }).lean(),
  ]);
  const record = aiDoc as unknown as {
    payload?: AiSettingsConfig;
    encryptedGeminiKey?: string;
    logs?: AiLogRecord[];
  } | null;

  const logs =
    aiLogDocs.length > 0
      ? cleanMongoArray<AiLogRecord>(aiLogDocs)
      : Array.isArray(record?.logs)
        ? record.logs
        : [];

  return {
    aiSettings: record?.payload ?? buildInitialState().aiSettings,
    encryptedGeminiKey:
      (secretDoc as { cipherText?: string } | null)?.cipherText ||
      record?.encryptedGeminiKey ||
      '',
    logs,
  };
}

export async function repoUpdateAiSettings(patch: {
  enabled?: boolean;
  model?: string;
  welcomeMessage?: string;
  systemInstructions?: string;
  businessKnowledge?: string;
  rateLimitPer5Min?: number;
  encryptedGeminiKey?: string;
  clearManagedKey?: boolean;
}): Promise<AiSettingsConfig> {
  const now = new Date().toISOString();

  if (!isMongoRequired()) {
    let updated!: AiSettingsConfig;
    await mutateLocalDevDb((draft) => {
      if (typeof patch.enabled === 'boolean') draft.aiSettings.enabled = patch.enabled;
      if (patch.model) draft.aiSettings.model = patch.model;
      if (typeof patch.welcomeMessage === 'string') {
        draft.aiSettings.welcomeMessage = patch.welcomeMessage;
      }
      if (typeof patch.systemInstructions === 'string') {
        draft.aiSettings.systemInstructions = patch.systemInstructions;
      }
      if (typeof patch.businessKnowledge === 'string') {
        draft.aiSettings.businessKnowledge = patch.businessKnowledge;
      }
      if (typeof patch.rateLimitPer5Min === 'number') {
        draft.aiSettings.rateLimitPer5Min = patch.rateLimitPer5Min;
      }
      if (patch.clearManagedKey) {
        draft.encryptedSecrets.geminiApiKey = '';
      } else if (patch.encryptedGeminiKey) {
        draft.encryptedSecrets.geminiApiKey = patch.encryptedGeminiKey;
      }
      draft.aiSettings.hasEnvKey = Boolean(process.env.GEMINI_API_KEY?.trim());
      draft.aiSettings.hasManagedKey = Boolean(draft.encryptedSecrets.geminiApiKey);
      draft.aiSettings.updatedAt = now;
      updated = { ...draft.aiSettings };
    });
    return updated;
  }

  await connectToMongo();
  const { AiSettings } = getMongoModels();
  const existing = (await AiSettings.findOne({ key: 'main' }).lean()) as unknown as {
    payload?: AiSettingsConfig;
    encryptedGeminiKey?: string;
  } | null;

  const nextSettings: AiSettingsConfig = {
    ...(existing?.payload ?? buildInitialState().aiSettings),
  };
  if (typeof patch.enabled === 'boolean') nextSettings.enabled = patch.enabled;
  if (patch.model) nextSettings.model = patch.model;
  if (typeof patch.welcomeMessage === 'string') {
    nextSettings.welcomeMessage = patch.welcomeMessage;
  }
  if (typeof patch.systemInstructions === 'string') {
    nextSettings.systemInstructions = patch.systemInstructions;
  }
  if (typeof patch.businessKnowledge === 'string') {
    nextSettings.businessKnowledge = patch.businessKnowledge;
  }
  if (typeof patch.rateLimitPer5Min === 'number') {
    nextSettings.rateLimitPer5Min = patch.rateLimitPer5Min;
  }

  let nextEncryptedKey = existing?.encryptedGeminiKey || '';
  if (patch.clearManagedKey) {
    nextEncryptedKey = '';
    await syncEncryptedSecretInMongo('geminiApiKey', '');
  } else if (patch.encryptedGeminiKey) {
    nextEncryptedKey = patch.encryptedGeminiKey;
    await syncEncryptedSecretInMongo('geminiApiKey', nextEncryptedKey);
  }

  nextSettings.hasEnvKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  nextSettings.hasManagedKey = Boolean(nextEncryptedKey);
  nextSettings.updatedAt = now;

  await AiSettings.findOneAndUpdate(
    { key: 'main' },
    {
      $set: {
        key: 'main',
        payload: nextSettings,
        encryptedGeminiKey: nextEncryptedKey,
      },
    },
    { upsert: true }
  );

  return nextSettings;
}

export async function repoAppendAiLog(entry: AiLogRecord): Promise<void> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      draft.aiLogs.unshift(entry);
      if (draft.aiLogs.length > 200) {
        draft.aiLogs = draft.aiLogs.slice(0, 200);
      }
    });
    return;
  }
  await connectToMongo();
  await getMongoModels().AiLog.create(entry);
}

// ---------------------------------------------------------------------------
// Email Service Repository Operations
// ---------------------------------------------------------------------------

export async function repoGetEmailDispatchContext(): Promise<{
  siteSettings: SiteSettingsConfig;
  encryptedSmtpPass: string;
  superAdminEmails: string[];
}> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return {
      siteSettings: db.siteSettings,
      encryptedSmtpPass: db.encryptedSecrets.smtpPass || '',
      superAdminEmails: db.users
        .filter(
          (u) =>
            u.roleSlug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN &&
            u.status === 'active' &&
            u.emailVerified !== false
        )
        .map((u) => u.email.trim().toLowerCase()),
    };
  }

  await connectToMongo();
  const models = getMongoModels();
  const [siteDoc, secretDoc, admins] = await Promise.all([
    models.SiteSettings.findOne({ key: 'main' }).lean(),
    models.EncryptedSecret.findOne({ key: 'smtpPass' }).lean(),
    models.User.find({
      roleSlug: SYSTEM_ROLE_SLUGS.SUPER_ADMIN,
      status: 'active',
      emailVerified: { $ne: false },
    })
      .select('email')
      .lean(),
  ]);

  const record = siteDoc as unknown as {
    payload?: SiteSettingsConfig;
    encryptedSecrets?: { smtpPass?: string };
  } | null;

  return {
    siteSettings: record?.payload ?? buildInitialState().siteSettings,
    encryptedSmtpPass:
      (secretDoc as { cipherText?: string } | null)?.cipherText ||
      record?.encryptedSecrets?.smtpPass ||
      '',
    superAdminEmails: (admins as Array<{ email?: string }>)
      .map((u) => String(u.email || '').trim().toLowerCase())
      .filter(Boolean),
  };
}

export async function repoFindSentEmailByIdempotencyKey(
  idempotencyKey: string
): Promise<EmailNotificationLogRecord | null> {
  if (!isMongoRequired()) {
    const db = await readDb();
    return (
      db.emailLogs.find(
        (l) => l.idempotencyKey === idempotencyKey && l.status === 'sent'
      ) ?? null
    );
  }
  await connectToMongo();
  const doc = await getMongoModels()
    .EmailLog.findOne({ idempotencyKey, status: 'sent' })
    .lean();
  return doc ? cleanMongoDoc<EmailNotificationLogRecord>(doc) : null;
}

export async function repoAppendEmailLog(
  log: EmailNotificationLogRecord
): Promise<void> {
  if (!isMongoRequired()) {
    await mutateLocalDevDb((draft) => {
      draft.emailLogs.unshift(log);
      if (draft.emailLogs.length > 300) {
        draft.emailLogs = draft.emailLogs.slice(0, 300);
      }
    });
    return;
  }
  await connectToMongo();
  await getMongoModels().EmailLog.create(log);
}

// ---------------------------------------------------------------------------
// Health & Backup Export
// ---------------------------------------------------------------------------

export async function repoGetHealthReport() {
  if (!isMongoRequired()) {
    const db = await readDb();
    return {
      status: 'healthy',
      service: 'stackearn-cms-api',
      version: '1.0.0',
      database: {
        mode: getConfiguredDbMode(),
        mongoConfigured: isMongoConfigured(),
        connected: false,
        collectionsReady: 0,
        counts: {
          pages: db.pages.length,
          services: db.services.length,
          industries: db.industries.length,
          projects: db.projects.length,
          blogs: db.blogs.length,
          leads: db.leads.length,
          users: db.users.length,
        },
      },
      timestamp: new Date().toISOString(),
    };
  }

  const health = await checkMongoHealth();
  const m = getMongoModels();
  const [pages, services, industries, projects, blogs, leads, users] =
    await Promise.all([
      m.Page.countDocuments(),
      m.Service.countDocuments(),
      m.Industry.countDocuments(),
      m.Project.countDocuments(),
      m.Blog.countDocuments(),
      m.Lead.countDocuments(),
      m.User.countDocuments(),
    ]);

  return {
    status: 'healthy',
    service: 'stackearn-cms-api',
    version: '1.0.0',
    database: {
      mode: getConfiguredDbMode(),
      mongoConfigured: isMongoConfigured(),
      connected: health.connected,
      latencyMs: health.latencyMs,
      dbName: health.dbName,
      collectionsReady: Object.keys(m).length,
      counts: {
        pages,
        services,
        industries,
        projects,
        blogs,
        leads,
        users,
      },
    },
    timestamp: new Date().toISOString(),
  };
}

export async function repoExportSanitizedBackup() {
  const db = await readDb();
  return {
    ...db,
    encryptedSecrets: {},
    users: db.users.map(({ passwordHash: _p, ...u }) => {
      void _p;
      return u;
    }),
  };
}

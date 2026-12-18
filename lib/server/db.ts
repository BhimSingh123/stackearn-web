import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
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
  createSeedAiSettings,
  createSeedBlogs,
  createSeedFeaturedApp,
  createSeedFooter,
  createSeedIndustries,
  createSeedMedia,
  createSeedNavigation,
  createSeedPages,
  createSeedPopup,
  createSeedProjects,
  createSeedRoles,
  createSeedSeoSettings,
  createSeedServices,
  createSeedSiteSettings,
  createSeedTeamMembers,
  createSeedTestimonials,
} from './seed-data';
import {
  connectToMongo,
  DatabaseUnavailableError,
  getConfiguredDbMode,
  isMongoConfigured,
  isMongoRequired,
  sanitizeDbErrorMessage,
} from './mongo-connection';
import { getMongoModels } from './mongo-models';
import { cleanMongoArray, cleanMongoDoc } from './migration-utils';

export {
  DatabaseConfigurationError,
  DatabaseUnavailableError,
  isMongoConfigured,
  isMongoRequired,
  sanitizeDbErrorMessage,
} from './mongo-connection';

export interface StackEarnDatabaseState {
  version: number;
  roles: RoleRecord[];
  users: AdminUserRecord[];
  sessions: SessionRecord[];
  pages: PageRecord[];
  navigation: NavigationConfig;
  services: ServiceRecord[];
  industries: IndustryRecord[];
  projects: ProjectRecord[];
  blogs: BlogRecord[];
  teamMembers: TeamMemberRecord[];
  testimonials: TestimonialRecord[];
  media: MediaAssetRecord[];
  leads: LeadRecord[];
  leadNotes: LeadNoteRecord[];
  leadActivities: LeadActivityRecord[];
  notifications: NotificationRecord[];
  featuredApp: FeaturedAppConfig;
  footer: FooterConfig;
  popup: PopupConfig;
  siteSettings: SiteSettingsConfig;
  seoSettings: SeoSettingsConfig;
  redirects: RedirectRuleRecord[];
  auditLogs: AuditLogRecord[];
  analyticsEvents: AnalyticsEventRecord[];
  aiSettings: AiSettingsConfig;
  aiLogs: AiLogRecord[];
  emailLogs: EmailNotificationLogRecord[];
  encryptedSecrets: {
    geminiApiKey?: string;
    turnstileSecretKey?: string;
    smtpPass?: string;
  };
}

type NotificationListener = (notification: NotificationRecord) => void;

const globalForDb = globalThis as unknown as {
  __stackearnLocalState?: StackEarnDatabaseState;
  __stackearnLocalLoaded?: boolean;
  __stackearnLocalWriteLock?: Promise<void>;
  __stackearnNotificationListeners?: Set<NotificationListener>;
};

const DATA_DIR = path.join(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'stackearn-cms.json');

export function getDbMode(): 'mongodb' | 'local-dev-unconfigured' {
  return getConfiguredDbMode();
}

export function subscribeNotifications(listener: NotificationListener): () => void {
  if (!globalForDb.__stackearnNotificationListeners) {
    globalForDb.__stackearnNotificationListeners = new Set();
  }
  globalForDb.__stackearnNotificationListeners.add(listener);
  return () => {
    globalForDb.__stackearnNotificationListeners?.delete(listener);
  };
}

export function broadcastNotification(notification: NotificationRecord) {
  if (!globalForDb.__stackearnNotificationListeners) return;
  for (const listener of globalForDb.__stackearnNotificationListeners) {
    try {
      listener(notification);
    } catch {
      // Skip closed SSE client listener
    }
  }
}

export function buildInitialState(): StackEarnDatabaseState {
  return {
    version: 1,
    roles: createSeedRoles(),
    users: [],
    sessions: [],
    pages: createSeedPages(),
    navigation: createSeedNavigation(),
    services: createSeedServices(),
    industries: createSeedIndustries(),
    projects: createSeedProjects(),
    blogs: createSeedBlogs(),
    teamMembers: createSeedTeamMembers(),
    testimonials: createSeedTestimonials(),
    media: createSeedMedia(),
    leads: [],
    leadNotes: [],
    leadActivities: [],
    notifications: [],
    featuredApp: createSeedFeaturedApp(),
    footer: createSeedFooter(),
    popup: createSeedPopup(),
    siteSettings: createSeedSiteSettings(),
    seoSettings: createSeedSeoSettings(),
    redirects: [],
    auditLogs: [],
    analyticsEvents: [],
    aiSettings: createSeedAiSettings(),
    aiLogs: [],
    emailLogs: [],
    encryptedSecrets: {},
  };
}

export function mergeCatalogProjectsAndMedia(state: StackEarnDatabaseState): boolean {
  let changed = false;
  const seedProjects = createSeedProjects();
  const bySlug = new Map(state.projects.map((p) => [p.slug, p]));

  const legacyCategoryUpgrades = new Set([
    'E-commerce / Food & Lifestyle',
    'Live Streaming Mobile Application',
    'Voice Chat & Party Room Mobile Application',
    'Mobile Application / Property Management',
  ]);

  const seenOrders = new Set<number>();
  let hasOrderCollision = false;
  for (const proj of state.projects) {
    if (seenOrders.has(proj.order)) {
      hasOrderCollision = true;
      break;
    }
    seenOrders.add(proj.order);
  }

  for (const seedProj of seedProjects) {
    const existing = bySlug.get(seedProj.slug);
    if (!existing) {
      state.projects.push(seedProj);
      bySlug.set(seedProj.slug, seedProj);
      changed = true;
    } else {
      if (legacyCategoryUpgrades.has(existing.category) && existing.category !== seedProj.category) {
        existing.category = seedProj.category;
        changed = true;
      }
      if (hasOrderCollision && existing.order !== seedProj.order) {
        existing.order = seedProj.order;
        changed = true;
      }
      if (!existing.frameType && seedProj.frameType) {
        existing.frameType = seedProj.frameType;
        changed = true;
      }
      if (!existing.iconUrl && seedProj.iconUrl) {
        existing.iconUrl = seedProj.iconUrl;
        changed = true;
      }
      if (!existing.industry && seedProj.industry) {
        existing.industry = seedProj.industry;
        changed = true;
      }
      if ((!existing.requirements || existing.requirements.length === 0) && seedProj.requirements?.length) {
        existing.requirements = seedProj.requirements;
        changed = true;
      }
      if ((!existing.objectives || existing.objectives.length === 0) && seedProj.objectives?.length) {
        existing.objectives = seedProj.objectives;
        changed = true;
      }
      if ((!existing.challengesList || existing.challengesList.length === 0) && seedProj.challengesList?.length) {
        existing.challengesList = seedProj.challengesList;
        changed = true;
      }
      if ((!existing.solutionApproach || existing.solutionApproach.length === 0) && seedProj.solutionApproach?.length) {
        existing.solutionApproach = seedProj.solutionApproach;
        changed = true;
      }
      if (!existing.websiteUrl && seedProj.websiteUrl) {
        existing.websiteUrl = seedProj.websiteUrl;
        changed = true;
      }
      if (!existing.googlePlayUrl && seedProj.googlePlayUrl) {
        existing.googlePlayUrl = seedProj.googlePlayUrl;
        changed = true;
      }
      if (!existing.appStoreUrl && seedProj.appStoreUrl) {
        existing.appStoreUrl = seedProj.appStoreUrl;
        changed = true;
      }
      if (
        existing.slug === 'bindash-voice' &&
        (!existing.featuredImageUrl.includes('/images/portfolio/bindash-voice/') ||
          !existing.galleryImages?.some((g) => g.url.includes('/images/portfolio/bindash-voice/')))
      ) {
        existing.featuredImageUrl = seedProj.featuredImageUrl;
        existing.galleryImages = seedProj.galleryImages;
        existing.title = seedProj.title;
        changed = true;
      }
    }
  }

  const portfolioPage = state.pages.find((p) => p.slug === 'portfolio');
  if (
    portfolioPage &&
    (portfolioPage.heroHeadline === 'Real Websites & Mobile Applications' ||
      !portfolioPage.heroHeadline)
  ) {
    portfolioPage.heroBadge = 'Our Portfolio';
    portfolioPage.heroHeadline = 'Our Mobile Apps & Websites Portfolio';
    portfolioPage.heroDescription =
      'A showcase of real-world mobile applications, web platforms, enterprise software, and digital solutions built by StackEarn IT Solutions.';
    changed = true;
  }

  const mediaUrls = new Set(state.media.map((m) => m.url));
  for (const seedAsset of createSeedMedia()) {
    if (!mediaUrls.has(seedAsset.url)) {
      state.media.push(seedAsset);
      mediaUrls.add(seedAsset.url);
      changed = true;
    }
  }

  return changed;
}

export async function loadFullStateFromMongo(): Promise<StackEarnDatabaseState> {
  await connectToMongo();
  try {
    const models = getMongoModels();
    const [
      roles,
      users,
      sessions,
      pages,
      navDoc,
      services,
      industries,
      projects,
      blogs,
      teamMembers,
      testimonials,
      media,
      leads,
      leadNotes,
      leadActivities,
      notifications,
      featuredAppDoc,
      footerDoc,
      popupDoc,
      siteDoc,
      seoDoc,
      redirects,
      auditLogs,
      analyticsEvents,
      aiDoc,
      aiLogDocs,
      emailLogs,
      secretDocs,
    ] = await Promise.all([
      models.Role.find().lean(),
      models.User.find().lean(),
      models.Session.find().lean(),
      models.Page.find().lean(),
      models.Navigation.findOne({ key: 'main' }).lean(),
      models.Service.find().sort({ order: 1 }).lean(),
      models.Industry.find().sort({ order: 1 }).lean(),
      models.Project.find().sort({ order: 1 }).lean(),
      models.Blog.find().lean(),
      models.TeamMember.find().sort({ order: 1 }).lean(),
      models.Testimonial.find().sort({ order: 1 }).lean(),
      models.Media.find().lean(),
      models.Lead.find().sort({ submittedAt: -1 }).lean(),
      models.LeadNote.find().lean(),
      models.LeadActivity.find().lean(),
      models.Notification.find().sort({ createdAt: -1 }).limit(100).lean(),
      models.FeaturedApp.findOne().lean(),
      models.FooterSettings.findOne({ key: 'main' }).lean(),
      models.PopupSettings.findOne({ key: 'main' }).lean(),
      models.SiteSettings.findOne({ key: 'main' }).lean(),
      models.SeoSettings.findOne({ key: 'main' }).lean(),
      models.Redirect.find().lean(),
      models.AuditLog.find().sort({ createdAt: -1 }).limit(500).lean(),
      models.AnalyticsEvent.find().sort({ createdAt: -1 }).limit(5000).lean(),
      models.AiSettings.findOne({ key: 'main' }).lean(),
      models.AiLog.find().sort({ createdAt: -1 }).limit(200).lean(),
      models.EmailLog.find().sort({ createdAt: -1 }).limit(300).lean(),
      models.EncryptedSecret.find().lean(),
    ]);

    const defaults = buildInitialState();

    const navClean = navDoc
      ? (() => {
          const cleaned = cleanMongoDoc<Record<string, unknown>>(navDoc);
          delete cleaned.key;
          return cleaned as unknown as NavigationConfig;
        })()
      : defaults.navigation;

    const featuredClean = featuredAppDoc
      ? cleanMongoDoc<FeaturedAppConfig>(featuredAppDoc)
      : defaults.featuredApp;

    const aiRecord = aiDoc as unknown as {
      payload?: AiSettingsConfig;
      encryptedGeminiKey?: string;
      logs?: AiLogRecord[];
    } | null;

    const siteRecord = siteDoc as unknown as {
      payload?: SiteSettingsConfig;
      encryptedSecrets?: StackEarnDatabaseState['encryptedSecrets'];
    } | null;

    const secretMap = new Map<string, string>();
    for (const s of secretDocs as Array<{ key?: string; cipherText?: string }>) {
      if (s.key && s.cipherText) secretMap.set(s.key, s.cipherText);
    }

    const aiLogs =
      aiLogDocs.length > 0
        ? cleanMongoArray<AiLogRecord>(aiLogDocs)
        : Array.isArray(aiRecord?.logs)
          ? aiRecord.logs
          : [];

    return {
      version: 1,
      roles: cleanMongoArray<RoleRecord>(roles),
      users: cleanMongoArray<AdminUserRecord>(users),
      sessions: cleanMongoArray<SessionRecord>(sessions),
      pages: cleanMongoArray<PageRecord>(pages),
      navigation: navClean,
      services: cleanMongoArray<ServiceRecord>(services),
      industries: cleanMongoArray<IndustryRecord>(industries),
      projects: cleanMongoArray<ProjectRecord>(projects),
      blogs: cleanMongoArray<BlogRecord>(blogs),
      teamMembers: cleanMongoArray<TeamMemberRecord>(teamMembers),
      testimonials: cleanMongoArray<TestimonialRecord>(testimonials),
      media: cleanMongoArray<MediaAssetRecord>(media),
      leads: cleanMongoArray<LeadRecord>(leads),
      leadNotes: cleanMongoArray<LeadNoteRecord>(leadNotes),
      leadActivities: cleanMongoArray<LeadActivityRecord>(leadActivities),
      notifications: cleanMongoArray<NotificationRecord>(notifications),
      featuredApp: featuredClean,
      footer:
        (footerDoc as unknown as { payload?: FooterConfig } | null)?.payload ??
        defaults.footer,
      popup:
        (popupDoc as unknown as { payload?: PopupConfig } | null)?.payload ??
        defaults.popup,
      siteSettings: siteRecord?.payload ?? defaults.siteSettings,
      seoSettings:
        (seoDoc as unknown as { payload?: SeoSettingsConfig } | null)?.payload ??
        defaults.seoSettings,
      redirects: cleanMongoArray<RedirectRuleRecord>(redirects),
      auditLogs: cleanMongoArray<AuditLogRecord>(auditLogs),
      analyticsEvents: cleanMongoArray<AnalyticsEventRecord>(analyticsEvents),
      aiSettings: aiRecord?.payload ?? defaults.aiSettings,
      aiLogs,
      emailLogs: cleanMongoArray<EmailNotificationLogRecord>(emailLogs),
      encryptedSecrets: {
        turnstileSecretKey:
          secretMap.get('turnstileSecretKey') ||
          siteRecord?.encryptedSecrets?.turnstileSecretKey ||
          '',
        smtpPass:
          secretMap.get('smtpPass') ||
          siteRecord?.encryptedSecrets?.smtpPass ||
          '',
        geminiApiKey:
          secretMap.get('geminiApiKey') ||
          aiRecord?.encryptedGeminiKey ||
          '',
      },
    };
  } catch (err) {
    const safeMsg = sanitizeDbErrorMessage(err);
    console.error('[MongoDB] Failed to load database state:', safeMsg);
    throw new DatabaseUnavailableError(`MongoDB query failed: ${safeMsg}`);
  }
}

async function persistToDiskLocalOnly(state: StackEarnDatabaseState): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = `${DATA_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(state, null, 2), 'utf8');
  await fs.rename(tmpFile, DATA_FILE);
}

async function ensureLocalDevLoaded(): Promise<StackEarnDatabaseState> {
  if (globalForDb.__stackearnLocalLoaded && globalForDb.__stackearnLocalState) {
    return globalForDb.__stackearnLocalState;
  }

  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StackEarnDatabaseState>;
    const defaults = buildInitialState();
    const existingRoles = parsed.roles?.length ? [...parsed.roles] : [...defaults.roles];
    for (const defRole of defaults.roles) {
      if (!existingRoles.some((r) => r.slug === defRole.slug)) {
        existingRoles.push(defRole);
      }
    }
    const mergedSiteSettings: SiteSettingsConfig = {
      ...defaults.siteSettings,
      ...(parsed.siteSettings ?? {}),
      emailSettings: {
        ...defaults.siteSettings.emailSettings,
        ...(parsed.siteSettings?.emailSettings ?? {}),
      },
      securitySettings: {
        ...defaults.siteSettings.securitySettings,
        ...(parsed.siteSettings?.securitySettings ?? {}),
      },
    };
    const merged: StackEarnDatabaseState = {
      ...defaults,
      ...parsed,
      roles: existingRoles,
      pages: parsed.pages?.length ? parsed.pages : defaults.pages,
      services: parsed.services?.length ? parsed.services : defaults.services,
      industries: parsed.industries?.length
        ? parsed.industries
        : defaults.industries,
      projects: parsed.projects?.length ? parsed.projects : defaults.projects,
      blogs: parsed.blogs?.length ? parsed.blogs : defaults.blogs,
      teamMembers: parsed.teamMembers?.length
        ? parsed.teamMembers
        : defaults.teamMembers,
      testimonials: parsed.testimonials?.length
        ? parsed.testimonials
        : defaults.testimonials,
      media: parsed.media?.length ? parsed.media : defaults.media,
      emailLogs: Array.isArray(parsed.emailLogs) ? parsed.emailLogs : [],
      siteSettings: mergedSiteSettings,
      seoSettings: parsed.seoSettings ?? defaults.seoSettings,
      aiSettings: parsed.aiSettings ?? defaults.aiSettings,
      encryptedSecrets: parsed.encryptedSecrets ?? {},
    };
    const mergedChanged = mergeCatalogProjectsAndMedia(merged);
    if (mergedChanged) {
      await persistToDiskLocalOnly(merged).catch(() => undefined);
    }
    globalForDb.__stackearnLocalState = merged;
    globalForDb.__stackearnLocalLoaded = true;
    return merged;
  } catch {
    const initial = buildInitialState();
    globalForDb.__stackearnLocalState = initial;
    globalForDb.__stackearnLocalLoaded = true;
    await persistToDiskLocalOnly(initial).catch(() => undefined);
    return initial;
  }
}

export async function readLocalJsonSnapshotFile(
  filePath = DATA_FILE
): Promise<Partial<StackEarnDatabaseState>> {
  const raw = await fs.readFile(filePath, 'utf8');
  return JSON.parse(raw) as Partial<StackEarnDatabaseState>;
}

export function getJsonDataFilePath(): string {
  return DATA_FILE;
}

export async function readDb(): Promise<StackEarnDatabaseState> {
  if (isMongoRequired()) {
    return loadFullStateFromMongo();
  }
  return ensureLocalDevLoaded();
}

export async function mutateLocalDevDb<T>(
  mutator: (draft: StackEarnDatabaseState) => Promise<T> | T
): Promise<T> {
  if (isMongoRequired()) {
    throw new DatabaseUnavailableError(
      'Whole-file JSON mutation is disabled when MongoDB is the primary database.'
    );
  }
  const prevLock = globalForDb.__stackearnLocalWriteLock ?? Promise.resolve();
  let releaseLock!: () => void;
  globalForDb.__stackearnLocalWriteLock = new Promise<void>((resolve) => {
    releaseLock = resolve;
  });

  await prevLock;
  try {
    const state = await ensureLocalDevLoaded();
    const result = await mutator(state);
    await persistToDiskLocalOnly(state);
    return result;
  } finally {
    releaseLock();
  }
}

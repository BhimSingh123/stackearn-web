import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import mongoose from 'mongoose';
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
import { getMongoModels } from './mongo-models';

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
  __stackearnDbState?: StackEarnDatabaseState;
  __stackearnDbLoaded?: boolean;
  __stackearnWriteLock?: Promise<void>;
  __stackearnMongoConnected?: boolean;
  __stackearnNotificationListeners?: Set<NotificationListener>;
};

const DATA_DIR = path.join(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'stackearn-cms.json');

export function isMongoConfigured(): boolean {
  const uri = process.env.MONGODB_URI?.trim();
  return Boolean(uri && (uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://')));
}

export function getDbMode(): 'mongodb' | 'local-persistent' {
  return isMongoConfigured() && globalForDb.__stackearnMongoConnected
    ? 'mongodb'
    : isMongoConfigured()
      ? 'mongodb'
      : 'local-persistent';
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

function buildInitialState(): StackEarnDatabaseState {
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

function mergeCatalogProjectsAndMedia(state: StackEarnDatabaseState): boolean {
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
      // Enrich legacy 6 project records with frameType, iconUrl, verified URLs, normalized categories, and Play Store screenshots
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

  // Upgrade portfolio page default hero heading if still using pre-redesign text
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

  // Merge missing media assets by URL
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

async function ensureMongoConnectionAndSeed(): Promise<boolean> {
  if (!isMongoConfigured()) return false;
  try {
    if (mongoose.connection.readyState === 0) {
      mongoose.set('bufferCommands', false);
      await mongoose.connect(process.env.MONGODB_URI!.trim(), {
        serverSelectionTimeoutMS: 5000,
      });
    }
    globalForDb.__stackearnMongoConnected = mongoose.connection.readyState === 1;
    if (!globalForDb.__stackearnMongoConnected) return false;

    const models = getMongoModels();
    const roleCount = await models.Role.countDocuments();
    if (roleCount === 0) {
      const seed = buildInitialState();
      await Promise.all([
        models.Role.insertMany(seed.roles),
        models.Page.insertMany(seed.pages),
        models.Navigation.create({ key: 'main', ...seed.navigation }),
        models.Service.insertMany(seed.services),
        models.Industry.insertMany(seed.industries),
        models.Project.insertMany(seed.projects),
        models.Blog.insertMany(seed.blogs),
        models.TeamMember.insertMany(seed.teamMembers),
        models.Testimonial.insertMany(seed.testimonials),
        models.Media.insertMany(seed.media),
        models.FeaturedApp.create(seed.featuredApp),
        models.FooterSettings.create({ key: 'main', payload: seed.footer }),
        models.PopupSettings.create({ key: 'main', payload: seed.popup }),
        models.SiteSettings.create({
          key: 'main',
          payload: seed.siteSettings,
          encryptedSecrets: {},
        }),
        models.SeoSettings.create({ key: 'main', payload: seed.seoSettings }),
        models.AiSettings.create({
          key: 'main',
          payload: seed.aiSettings,
          encryptedGeminiKey: '',
          logs: [],
        }),
      ]);
    }
    return true;
  } catch {
    globalForDb.__stackearnMongoConnected = false;
    return false;
  }
}

async function loadStateFromMongo(): Promise<StackEarnDatabaseState | null> {
  const connected = await ensureMongoConnectionAndSeed();
  if (!connected) return null;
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
      emailLogs,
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
      models.EmailLog.find().sort({ createdAt: -1 }).limit(300).lean(),
    ]);

    const fallback = buildInitialState();
    const cleanArray = <T>(arr: unknown[]): T[] =>
      arr.map((doc) => {
        const copy = { ...(doc as Record<string, unknown>) };
        delete copy._id;
        delete copy.__v;
        return copy as T;
      });

    const navClean = navDoc
      ? (() => {
          const copy = { ...(navDoc as unknown as Record<string, unknown>) };
          delete copy._id;
          delete copy.__v;
          delete copy.key;
          return copy as unknown as NavigationConfig;
        })()
      : fallback.navigation;

    const featuredClean = featuredAppDoc
      ? (() => {
          const copy = { ...(featuredAppDoc as unknown as Record<string, unknown>) };
          delete copy._id;
          delete copy.__v;
          return copy as unknown as FeaturedAppConfig;
        })()
      : fallback.featuredApp;

    const aiRecord = aiDoc as unknown as {
      payload?: AiSettingsConfig;
      encryptedGeminiKey?: string;
      logs?: AiLogRecord[];
    } | null;

    const siteRecord = siteDoc as unknown as {
      payload?: SiteSettingsConfig;
      encryptedSecrets?: StackEarnDatabaseState['encryptedSecrets'];
    } | null;

    return {
      version: 1,
      roles: cleanArray<RoleRecord>(roles),
      users: cleanArray<AdminUserRecord>(users),
      sessions: cleanArray<SessionRecord>(sessions),
      pages: cleanArray<PageRecord>(pages),
      navigation: navClean,
      services: cleanArray<ServiceRecord>(services),
      industries: cleanArray<IndustryRecord>(industries),
      projects: cleanArray<ProjectRecord>(projects),
      blogs: cleanArray<BlogRecord>(blogs),
      teamMembers: cleanArray<TeamMemberRecord>(teamMembers),
      testimonials: cleanArray<TestimonialRecord>(testimonials),
      media: cleanArray<MediaAssetRecord>(media),
      leads: cleanArray<LeadRecord>(leads),
      leadNotes: cleanArray<LeadNoteRecord>(leadNotes),
      leadActivities: cleanArray<LeadActivityRecord>(leadActivities),
      notifications: cleanArray<NotificationRecord>(notifications),
      featuredApp: featuredClean,
      footer:
        (footerDoc as unknown as { payload?: FooterConfig } | null)?.payload ??
        fallback.footer,
      popup:
        (popupDoc as unknown as { payload?: PopupConfig } | null)?.payload ??
        fallback.popup,
      siteSettings: siteRecord?.payload ?? fallback.siteSettings,
      seoSettings:
        (seoDoc as unknown as { payload?: SeoSettingsConfig } | null)?.payload ??
        fallback.seoSettings,
      redirects: cleanArray<RedirectRuleRecord>(redirects),
      auditLogs: cleanArray<AuditLogRecord>(auditLogs),
      analyticsEvents: cleanArray<AnalyticsEventRecord>(analyticsEvents),
      aiSettings: aiRecord?.payload ?? fallback.aiSettings,
      aiLogs: aiRecord?.logs ?? [],
      emailLogs: cleanArray<EmailNotificationLogRecord>(emailLogs),
      encryptedSecrets: {
        ...(siteRecord?.encryptedSecrets ?? {}),
        geminiApiKey: aiRecord?.encryptedGeminiKey ?? '',
      },
    };
  } catch {
    return null;
  }
}

async function syncStateToMongo(state: StackEarnDatabaseState): Promise<void> {
  if (!isMongoConfigured()) return;
  const connected = await ensureMongoConnectionAndSeed();
  if (!connected) return;
  const models = getMongoModels();

  const replaceCollection = async <T>(
    model: mongoose.Model<T>,
    items: unknown[]
  ) => {
    await model.deleteMany({});
    if (items.length > 0) {
      await model.insertMany(items as T[]);
    }
  };

  await Promise.all([
    replaceCollection(models.Role, state.roles),
    replaceCollection(models.User, state.users),
    replaceCollection(models.Session, state.sessions),
    replaceCollection(models.Page, state.pages),
    models.Navigation.findOneAndUpdate(
      { key: 'main' },
      { $set: { key: 'main', ...state.navigation } },
      { upsert: true }
    ),
    replaceCollection(models.Service, state.services),
    replaceCollection(models.Industry, state.industries),
    replaceCollection(models.Project, state.projects),
    replaceCollection(models.Blog, state.blogs),
    replaceCollection(models.TeamMember, state.teamMembers),
    replaceCollection(models.Testimonial, state.testimonials),
    replaceCollection(models.Media, state.media),
    replaceCollection(models.Lead, state.leads),
    replaceCollection(models.LeadNote, state.leadNotes),
    replaceCollection(models.LeadActivity, state.leadActivities),
    replaceCollection(models.Notification, state.notifications.slice(0, 100)),
    models.FeaturedApp.findOneAndUpdate(
      { id: state.featuredApp.id || 'featured-app-beego-live' },
      { $set: state.featuredApp },
      { upsert: true }
    ),
    models.FooterSettings.findOneAndUpdate(
      { key: 'main' },
      { $set: { key: 'main', payload: state.footer } },
      { upsert: true }
    ),
    models.PopupSettings.findOneAndUpdate(
      { key: 'main' },
      { $set: { key: 'main', payload: state.popup } },
      { upsert: true }
    ),
    models.SiteSettings.findOneAndUpdate(
      { key: 'main' },
      {
        $set: {
          key: 'main',
          payload: state.siteSettings,
          encryptedSecrets: state.encryptedSecrets,
        },
      },
      { upsert: true }
    ),
    models.SeoSettings.findOneAndUpdate(
      { key: 'main' },
      { $set: { key: 'main', payload: state.seoSettings } },
      { upsert: true }
    ),
    replaceCollection(models.Redirect, state.redirects),
    replaceCollection(models.AuditLog, state.auditLogs.slice(0, 500)),
    replaceCollection(models.AnalyticsEvent, state.analyticsEvents.slice(0, 5000)),
    models.AiSettings.findOneAndUpdate(
      { key: 'main' },
      {
        $set: {
          key: 'main',
          payload: state.aiSettings,
          encryptedGeminiKey: state.encryptedSecrets.geminiApiKey || '',
          logs: state.aiLogs.slice(0, 200),
        },
      },
      { upsert: true }
    ),
    replaceCollection(models.EmailLog, state.emailLogs.slice(0, 300)),
  ]);
}

async function persistToDisk(state: StackEarnDatabaseState): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = `${DATA_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(state, null, 2), 'utf8');
  await fs.rename(tmpFile, DATA_FILE);
}

async function ensureLoaded(): Promise<StackEarnDatabaseState> {
  if (globalForDb.__stackearnDbLoaded && globalForDb.__stackearnDbState) {
    return globalForDb.__stackearnDbState;
  }

  const mongoState = await loadStateFromMongo();
  if (mongoState) {
    const changed = mergeCatalogProjectsAndMedia(mongoState);
    if (changed) {
      await syncStateToMongo(mongoState).catch(() => undefined);
    }
    globalForDb.__stackearnDbState = mongoState;
    globalForDb.__stackearnDbLoaded = true;
    return mongoState;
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
      await persistToDisk(merged).catch(() => undefined);
    }
    globalForDb.__stackearnDbState = merged;
    globalForDb.__stackearnDbLoaded = true;
    return merged;
  } catch {
    const initial = buildInitialState();
    globalForDb.__stackearnDbState = initial;
    globalForDb.__stackearnDbLoaded = true;
    await persistToDisk(initial).catch(() => undefined);
    return initial;
  }
}

export async function readDb(): Promise<StackEarnDatabaseState> {
  return ensureLoaded();
}

export async function mutateDb<T>(
  mutator: (draft: StackEarnDatabaseState) => Promise<T> | T
): Promise<T> {
  const prevLock = globalForDb.__stackearnWriteLock ?? Promise.resolve();
  let releaseLock!: () => void;
  globalForDb.__stackearnWriteLock = new Promise<void>((resolve) => {
    releaseLock = resolve;
  });

  await prevLock;
  try {
    const state = await ensureLoaded();
    const result = await mutator(state);
    await persistToDisk(state);
    if (isMongoConfigured()) {
      await syncStateToMongo(state);
    }
    return result;
  } finally {
    releaseLock();
  }
}

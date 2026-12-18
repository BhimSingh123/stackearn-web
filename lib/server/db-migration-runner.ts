import fs from 'fs/promises';
import path from 'path';
import type { Model } from 'mongoose';
import {
  getJsonDataFilePath,
  readLocalJsonSnapshotFile,
  type StackEarnDatabaseState,
} from './db';
import {
  buildMigrationBackupFilename,
  derivePermissionDocs,
  deriveTaxonomyFromRecords,
  validateJsonSnapshotForMigration,
  type JsonValidationReport,
} from './migration-utils';
import {
  checkMongoHealth,
  connectToMongo,
  DatabaseConfigurationError,
  getRedactedMongoTarget,
  isMongoConfigured,
  loadEnvFilesIfNeeded,
  sanitizeDbErrorMessage,
} from './mongo-connection';
import { getMongoModels } from './mongo-models';

export interface CollectionMigrationStat {
  collection: string;
  sourceCount: number;
  inserted: number;
  existing: number;
  updated: number;
  skipped: number;
  failed: number;
  conflicts: string[];
  errors: string[];
}

export interface MigrationExecutionReport {
  startedAt: string;
  finishedAt: string;
  target: { scheme: string; host: string; dbName: string };
  sourceFile: string;
  backupFile: string;
  validation: JsonValidationReport;
  totals: {
    collectionsProcessed: number;
    sourceRecords: number;
    inserted: number;
    existing: number;
    updated: number;
    skipped: number;
    failed: number;
  };
  collections: CollectionMigrationStat[];
  success: boolean;
}

export interface CollectionVerifyStat {
  collection: string;
  expectedMinCount: number;
  actualMongoCount: number;
  indexCount: number;
  passed: boolean;
  note?: string;
}

export interface MigrationVerificationReport {
  checkedAt: string;
  target: { scheme: string; host: string; dbName: string };
  latencyMs: number;
  collections: CollectionVerifyStat[];
  integrityChecks: Array<{ name: string; passed: boolean; details: string }>;
  passed: boolean;
}

export interface MongoStatusReport {
  checkedAt: string;
  configured: boolean;
  connected: boolean;
  target: { scheme: string; host: string; dbName: string };
  latencyMs: number | null;
  jsonSourcePresent: boolean;
  collections: Array<{ collection: string; count: number }>;
  totalDocuments: number;
  error?: string;
}

function assertMongoConfiguredForCli(): void {
  loadEnvFilesIfNeeded();
  if (!isMongoConfigured()) {
    throw new DatabaseConfigurationError(
      'MONGODB_URI is not configured. Set MONGODB_URI (mongodb:// or mongodb+srv://) in .env.local or environment secrets before running MongoDB migration or verification scripts.'
    );
  }
}

async function upsertIdempotentCollection<T extends Record<string, unknown>>(params: {
  model: Model<any>;
  collection: string;
  records: T[];
  primaryKey: string;
  secondaryUniqueKeys?: Array<{ field: string; lowercase?: boolean }>;
}): Promise<CollectionMigrationStat> {
  const { model, collection, records, primaryKey, secondaryUniqueKeys = [] } = params;
  const stat: CollectionMigrationStat = {
    collection,
    sourceCount: records.length,
    inserted: 0,
    existing: 0,
    updated: 0,
    skipped: 0,
    failed: 0,
    conflicts: [],
    errors: [],
  };

  for (const rawRecord of records) {
    const pkValue = rawRecord[primaryKey];
    if (pkValue === undefined || pkValue === null || String(pkValue).trim() === '') {
      stat.failed += 1;
      stat.errors.push(`Missing primary key "${primaryKey}" on record.`);
      continue;
    }

    try {
      const existingByPrimary = await model
        .findOne({ [primaryKey]: pkValue })
        .select(primaryKey)
        .lean();

      if (existingByPrimary) {
        stat.existing += 1;
        continue;
      }

      let conflictReason = '';
      for (const sec of secondaryUniqueKeys) {
        const secVal = rawRecord[sec.field];
        if (secVal === undefined || secVal === null || String(secVal).trim() === '') {
          continue;
        }
        const lookupVal = sec.lowercase
          ? String(secVal).trim().toLowerCase()
          : String(secVal).trim();
        const existingBySec = await model
          .findOne({ [sec.field]: lookupVal })
          .select(primaryKey)
          .lean();
        if (existingBySec) {
          conflictReason = `${sec.field}="${lookupVal}" already exists under ${primaryKey}=${String(
            (existingBySec as Record<string, unknown>)[primaryKey]
          )}`;
          break;
        }
      }

      if (conflictReason) {
        stat.skipped += 1;
        stat.conflicts.push(`${primaryKey}=${String(pkValue)}: ${conflictReason}`);
        continue;
      }

      await model.create(rawRecord);
      stat.inserted += 1;
    } catch (err) {
      stat.failed += 1;
      stat.errors.push(
        `${primaryKey}=${String(pkValue)}: ${sanitizeDbErrorMessage(err)}`
      );
    }
  }

  return stat;
}

export async function migrateJsonToMongo(): Promise<MigrationExecutionReport> {
  const startedAt = new Date().toISOString();
  assertMongoConfiguredForCli();

  const sourceFile = getJsonDataFilePath();
  const snapshot = await readLocalJsonSnapshotFile();
  if (!snapshot) {
    throw new Error(`Source JSON snapshot not found or unreadable at ${sourceFile}`);
  }

  const validation = validateJsonSnapshotForMigration(
    snapshot as unknown as Record<string, unknown>
  );
  if (!validation.valid) {
    throw new Error(
      `Source JSON validation failed (${validation.errors.length} error(s)): ${validation.errors
        .slice(0, 5)
        .join('; ')}`
    );
  }

  // Create timestamped pre-migration backup before touching MongoDB
  const backupDir = path.join(path.dirname(sourceFile), 'backups');
  await fs.mkdir(backupDir, { recursive: true });
  const backupFile = path.join(backupDir, buildMigrationBackupFilename());
  const rawSourceText = await fs.readFile(sourceFile, 'utf8');
  await fs.writeFile(backupFile, rawSourceText, 'utf8');

  await connectToMongo();
  const target = getRedactedMongoTarget();
  const m = getMongoModels();

  const permissionDocs = derivePermissionDocs();
  const taxonomy = deriveTaxonomyFromRecords(
    snapshot.projects || [],
    snapshot.blogs || []
  );

  const secretDocs = Object.entries(snapshot.encryptedSecrets || {})
    .filter(([, val]) => typeof val === 'string' && val.trim().length > 0)
    .map(([key, cipherText]) => ({
      key,
      cipherText: String(cipherText),
      algorithm: 'aes-256-gcm',
    }));

  const featuredAppDoc = snapshot.featuredApp
    ? [{ ...snapshot.featuredApp, id: snapshot.featuredApp.id || 'featured-app-beego-live' }]
    : [];

  const collections: CollectionMigrationStat[] = [];

  collections.push(
    await upsertIdempotentCollection({
      model: m.Permission,
      collection: 'permissions',
      records: permissionDocs as unknown as Array<Record<string, unknown>>,
      primaryKey: 'key',
    }),
    await upsertIdempotentCollection({
      model: m.Role,
      collection: 'roles',
      records: (snapshot.roles || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
      secondaryUniqueKeys: [{ field: 'slug', lowercase: true }],
    }),
    await upsertIdempotentCollection({
      model: m.User,
      collection: 'users',
      records: (snapshot.users || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
      secondaryUniqueKeys: [{ field: 'email', lowercase: true }],
    }),
    await upsertIdempotentCollection({
      model: m.Session,
      collection: 'sessions',
      records: (snapshot.sessions || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
    }),
    await upsertIdempotentCollection({
      model: m.Page,
      collection: 'pages',
      records: (snapshot.pages || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
      secondaryUniqueKeys: [{ field: 'slug', lowercase: true }],
    }),
    await upsertIdempotentCollection({
      model: m.Navigation,
      collection: 'navigation',
      records: snapshot.navigation
        ? [{ key: 'main', ...snapshot.navigation }]
        : [],
      primaryKey: 'key',
    }),
    await upsertIdempotentCollection({
      model: m.Service,
      collection: 'services',
      records: (snapshot.services || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
      secondaryUniqueKeys: [{ field: 'slug', lowercase: true }],
    }),
    await upsertIdempotentCollection({
      model: m.Industry,
      collection: 'industries',
      records: (snapshot.industries || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
      secondaryUniqueKeys: [{ field: 'slug', lowercase: true }],
    }),
    await upsertIdempotentCollection({
      model: m.ProjectCategory,
      collection: 'project_categories',
      records: taxonomy.projectCategories as unknown as Array<Record<string, unknown>>,
      primaryKey: 'slug',
      secondaryUniqueKeys: [{ field: 'name' }],
    }),
    await upsertIdempotentCollection({
      model: m.Project,
      collection: 'projects',
      records: (snapshot.projects || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
      secondaryUniqueKeys: [{ field: 'slug', lowercase: true }],
    }),
    await upsertIdempotentCollection({
      model: m.BlogCategory,
      collection: 'blog_categories',
      records: taxonomy.blogCategories as unknown as Array<Record<string, unknown>>,
      primaryKey: 'slug',
      secondaryUniqueKeys: [{ field: 'name' }],
    }),
    await upsertIdempotentCollection({
      model: m.Tag,
      collection: 'tags',
      records: taxonomy.tags as unknown as Array<Record<string, unknown>>,
      primaryKey: 'slug',
      secondaryUniqueKeys: [{ field: 'name' }],
    }),
    await upsertIdempotentCollection({
      model: m.Blog,
      collection: 'blogs',
      records: (snapshot.blogs || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
      secondaryUniqueKeys: [{ field: 'slug', lowercase: true }],
    }),
    await upsertIdempotentCollection({
      model: m.TeamMember,
      collection: 'team_members',
      records: (snapshot.teamMembers || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
    }),
    await upsertIdempotentCollection({
      model: m.Testimonial,
      collection: 'testimonials',
      records: (snapshot.testimonials || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
    }),
    await upsertIdempotentCollection({
      model: m.Media,
      collection: 'media',
      records: (snapshot.media || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
    }),
    await upsertIdempotentCollection({
      model: m.Lead,
      collection: 'leads',
      records: (snapshot.leads || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
      secondaryUniqueKeys: [{ field: 'leadId' }],
    }),
    await upsertIdempotentCollection({
      model: m.LeadNote,
      collection: 'lead_notes',
      records: (snapshot.leadNotes || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
    }),
    await upsertIdempotentCollection({
      model: m.LeadActivity,
      collection: 'lead_activities',
      records: (snapshot.leadActivities || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
    }),
    await upsertIdempotentCollection({
      model: m.Notification,
      collection: 'notifications',
      records: (snapshot.notifications || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
    }),
    await upsertIdempotentCollection({
      model: m.FeaturedApp,
      collection: 'featured_apps',
      records: featuredAppDoc as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
    }),
    await upsertIdempotentCollection({
      model: m.FooterSettings,
      collection: 'footer_settings',
      records: snapshot.footer ? [{ key: 'main', payload: snapshot.footer }] : [],
      primaryKey: 'key',
    }),
    await upsertIdempotentCollection({
      model: m.PopupSettings,
      collection: 'popup_settings',
      records: snapshot.popup ? [{ key: 'main', payload: snapshot.popup }] : [],
      primaryKey: 'key',
    }),
    await upsertIdempotentCollection({
      model: m.SiteSettings,
      collection: 'site_settings',
      records: snapshot.siteSettings
        ? [
            {
              key: 'main',
              payload: snapshot.siteSettings,
              encryptedSecrets: snapshot.encryptedSecrets || {},
            },
          ]
        : [],
      primaryKey: 'key',
    }),
    await upsertIdempotentCollection({
      model: m.SeoSettings,
      collection: 'seo_settings',
      records: snapshot.seoSettings
        ? [{ key: 'main', payload: snapshot.seoSettings }]
        : [],
      primaryKey: 'key',
    }),
    await upsertIdempotentCollection({
      model: m.Redirect,
      collection: 'redirects',
      records: (snapshot.redirects || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
      secondaryUniqueKeys: [{ field: 'fromPath', lowercase: true }],
    }),
    await upsertIdempotentCollection({
      model: m.AuditLog,
      collection: 'audit_logs',
      records: (snapshot.auditLogs || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
    }),
    await upsertIdempotentCollection({
      model: m.AnalyticsEvent,
      collection: 'analytics_events',
      records: (snapshot.analyticsEvents || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
    }),
    await upsertIdempotentCollection({
      model: m.AiSettings,
      collection: 'ai_settings',
      records: snapshot.aiSettings
        ? [
            {
              key: 'main',
              payload: snapshot.aiSettings,
              encryptedGeminiKey: snapshot.encryptedSecrets?.geminiApiKey || '',
              logs: snapshot.aiLogs || [],
            },
          ]
        : [],
      primaryKey: 'key',
    }),
    await upsertIdempotentCollection({
      model: m.AiLog,
      collection: 'ai_logs',
      records: (snapshot.aiLogs || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
    }),
    await upsertIdempotentCollection({
      model: m.EmailLog,
      collection: 'email_logs',
      records: (snapshot.emailLogs || []) as unknown as Array<Record<string, unknown>>,
      primaryKey: 'id',
    }),
    await upsertIdempotentCollection({
      model: m.EncryptedSecret,
      collection: 'encrypted_secrets',
      records: secretDocs,
      primaryKey: 'key',
    })
  );

  const totals = collections.reduce(
    (acc, item) => ({
      collectionsProcessed: acc.collectionsProcessed + 1,
      sourceRecords: acc.sourceRecords + item.sourceCount,
      inserted: acc.inserted + item.inserted,
      existing: acc.existing + item.existing,
      updated: acc.updated + item.updated,
      skipped: acc.skipped + item.skipped,
      failed: acc.failed + item.failed,
    }),
    {
      collectionsProcessed: 0,
      sourceRecords: 0,
      inserted: 0,
      existing: 0,
      updated: 0,
      skipped: 0,
      failed: 0,
    }
  );

  return {
    startedAt,
    finishedAt: new Date().toISOString(),
    target,
    sourceFile,
    backupFile,
    validation,
    totals,
    collections,
    success: totals.failed === 0,
  };
}

function getAllModelEntries(
  snapshot: Partial<StackEarnDatabaseState> | null
): Array<{
  collection: string;
  model: Model<any>;
  expectedMinCount: number;
}> {
  const m = getMongoModels();
  const permissionCount = derivePermissionDocs().length;
  const taxonomy = snapshot
    ? deriveTaxonomyFromRecords(snapshot.projects || [], snapshot.blogs || [])
    : { projectCategories: [], blogCategories: [], tags: [] };
  const secretCount = snapshot
    ? Object.values(snapshot.encryptedSecrets || {}).filter(
        (v) => typeof v === 'string' && v.trim().length > 0
      ).length
    : 0;

  return [
    { collection: 'permissions', model: m.Permission, expectedMinCount: permissionCount },
    { collection: 'roles', model: m.Role, expectedMinCount: snapshot?.roles?.length ?? 0 },
    { collection: 'users', model: m.User, expectedMinCount: snapshot?.users?.length ?? 0 },
    { collection: 'sessions', model: m.Session, expectedMinCount: snapshot?.sessions?.length ?? 0 },
    { collection: 'pages', model: m.Page, expectedMinCount: snapshot?.pages?.length ?? 0 },
    { collection: 'navigation', model: m.Navigation, expectedMinCount: snapshot?.navigation ? 1 : 0 },
    { collection: 'services', model: m.Service, expectedMinCount: snapshot?.services?.length ?? 0 },
    { collection: 'industries', model: m.Industry, expectedMinCount: snapshot?.industries?.length ?? 0 },
    { collection: 'project_categories', model: m.ProjectCategory, expectedMinCount: taxonomy.projectCategories.length },
    { collection: 'projects', model: m.Project, expectedMinCount: snapshot?.projects?.length ?? 0 },
    { collection: 'blog_categories', model: m.BlogCategory, expectedMinCount: taxonomy.blogCategories.length },
    { collection: 'tags', model: m.Tag, expectedMinCount: taxonomy.tags.length },
    { collection: 'blogs', model: m.Blog, expectedMinCount: snapshot?.blogs?.length ?? 0 },
    { collection: 'team_members', model: m.TeamMember, expectedMinCount: snapshot?.teamMembers?.length ?? 0 },
    { collection: 'testimonials', model: m.Testimonial, expectedMinCount: snapshot?.testimonials?.length ?? 0 },
    { collection: 'media', model: m.Media, expectedMinCount: snapshot?.media?.length ?? 0 },
    { collection: 'leads', model: m.Lead, expectedMinCount: snapshot?.leads?.length ?? 0 },
    { collection: 'lead_notes', model: m.LeadNote, expectedMinCount: snapshot?.leadNotes?.length ?? 0 },
    { collection: 'lead_activities', model: m.LeadActivity, expectedMinCount: snapshot?.leadActivities?.length ?? 0 },
    { collection: 'notifications', model: m.Notification, expectedMinCount: snapshot?.notifications?.length ?? 0 },
    { collection: 'featured_apps', model: m.FeaturedApp, expectedMinCount: snapshot?.featuredApp ? 1 : 0 },
    { collection: 'footer_settings', model: m.FooterSettings, expectedMinCount: snapshot?.footer ? 1 : 0 },
    { collection: 'popup_settings', model: m.PopupSettings, expectedMinCount: snapshot?.popup ? 1 : 0 },
    { collection: 'site_settings', model: m.SiteSettings, expectedMinCount: snapshot?.siteSettings ? 1 : 0 },
    { collection: 'seo_settings', model: m.SeoSettings, expectedMinCount: snapshot?.seoSettings ? 1 : 0 },
    { collection: 'redirects', model: m.Redirect, expectedMinCount: snapshot?.redirects?.length ?? 0 },
    { collection: 'audit_logs', model: m.AuditLog, expectedMinCount: snapshot?.auditLogs?.length ?? 0 },
    { collection: 'analytics_events', model: m.AnalyticsEvent, expectedMinCount: snapshot?.analyticsEvents?.length ?? 0 },
    { collection: 'ai_settings', model: m.AiSettings, expectedMinCount: snapshot?.aiSettings ? 1 : 0 },
    { collection: 'ai_logs', model: m.AiLog, expectedMinCount: snapshot?.aiLogs?.length ?? 0 },
    { collection: 'email_logs', model: m.EmailLog, expectedMinCount: snapshot?.emailLogs?.length ?? 0 },
    { collection: 'encrypted_secrets', model: m.EncryptedSecret, expectedMinCount: secretCount },
  ];
}

export async function verifyMongoMigration(): Promise<MigrationVerificationReport> {
  assertMongoConfiguredForCli();
  const health = await checkMongoHealth();
  const target = getRedactedMongoTarget();
  const snapshot = await readLocalJsonSnapshotFile();
  const entries = getAllModelEntries(snapshot);

  const collections: CollectionVerifyStat[] = await Promise.all(
    entries.map(async (entry) => {
      const actualMongoCount = await entry.model.countDocuments();
      let indexCount = 0;
      try {
        const idxList = await entry.model.collection.indexes();
        indexCount = idxList.length;
      } catch {
        indexCount = 0;
      }
      const passed = actualMongoCount >= entry.expectedMinCount;
      return {
        collection: entry.collection,
        expectedMinCount: entry.expectedMinCount,
        actualMongoCount,
        indexCount,
        passed,
        ...(passed
          ? {}
          : {
              note: `Expected at least ${entry.expectedMinCount}, found ${actualMongoCount}.`,
            }),
      };
    })
  );

  const m = getMongoModels();
  const [roleSlugs, users, leads, leadNotes, leadActivities] = await Promise.all([
    m.Role.find().select('slug').lean(),
    m.User.find().select('id roleSlug').lean(),
    m.Lead.find().select('id').lean(),
    m.LeadNote.find().select('id leadId').lean(),
    m.LeadActivity.find().select('id leadId').lean(),
  ]);

  const roleSet = new Set(roleSlugs.map((r) => String((r as { slug?: string }).slug)));
  const orphanUsers = users.filter(
    (u) => !roleSet.has(String((u as { roleSlug?: string }).roleSlug))
  );

  const leadIdSet = new Set(leads.map((l) => String((l as { id?: string }).id)));
  const orphanNotes = leadNotes.filter(
    (n) => !leadIdSet.has(String((n as { leadId?: string }).leadId))
  );
  const orphanActivities = leadActivities.filter(
    (a) => !leadIdSet.has(String((a as { leadId?: string }).leadId))
  );

  const integrityChecks = [
    {
      name: 'All users reference an existing role slug',
      passed: orphanUsers.length === 0,
      details:
        orphanUsers.length === 0
          ? `Verified ${users.length} user(s) against ${roleSet.size} role(s).`
          : `${orphanUsers.length} user(s) reference missing role slug.`,
    },
    {
      name: 'All lead notes and activities reference an existing lead',
      passed: orphanNotes.length === 0 && orphanActivities.length === 0,
      details:
        orphanNotes.length === 0 && orphanActivities.length === 0
          ? `Verified ${leadNotes.length} note(s) and ${leadActivities.length} activity log(s) against ${leads.length} lead(s).`
          : `${orphanNotes.length} orphan note(s), ${orphanActivities.length} orphan activity log(s).`,
    },
  ];

  const passed =
    collections.every((c) => c.passed) && integrityChecks.every((i) => i.passed);

  return {
    checkedAt: new Date().toISOString(),
    target,
    latencyMs: health.latencyMs,
    collections,
    integrityChecks,
    passed,
  };
}

export async function getMongoStatusReport(): Promise<MongoStatusReport> {
  loadEnvFilesIfNeeded();
  const target = getRedactedMongoTarget();
  const snapshot = await readLocalJsonSnapshotFile();
  const jsonSourcePresent = Boolean(snapshot);

  if (!isMongoConfigured()) {
    return {
      checkedAt: new Date().toISOString(),
      configured: false,
      connected: false,
      target,
      latencyMs: null,
      jsonSourcePresent,
      collections: [],
      totalDocuments: 0,
      error:
        'MONGODB_URI is not configured. Set MONGODB_URI in .env.local or environment secrets to connect to MongoDB Atlas.',
    };
  }

  try {
    const health = await checkMongoHealth();
    const entries = getAllModelEntries(snapshot);
    const collections = await Promise.all(
      entries.map(async (entry) => ({
        collection: entry.collection,
        count: await entry.model.countDocuments(),
      }))
    );
    const totalDocuments = collections.reduce((sum, c) => sum + c.count, 0);

    return {
      checkedAt: new Date().toISOString(),
      configured: true,
      connected: health.connected,
      target,
      latencyMs: health.latencyMs,
      jsonSourcePresent,
      collections,
      totalDocuments,
    };
  } catch (err) {
    return {
      checkedAt: new Date().toISOString(),
      configured: true,
      connected: false,
      target,
      latencyMs: null,
      jsonSourcePresent,
      collections: [],
      totalDocuments: 0,
      error: sanitizeDbErrorMessage(err),
    };
  }
}

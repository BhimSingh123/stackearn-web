import { ALL_PERMISSIONS } from '@/packages/shared-constants/src/index';
import type { BlogRecord, ProjectRecord } from '@/packages/shared-types/src/index';

export interface MigrationPermissionDoc {
  key: string;
  label: string;
  group: string;
}

export interface MigrationTaxonomyDoc {
  name: string;
  slug: string;
}

export interface JsonValidationReport {
  valid: boolean;
  errors: string[];
  warnings: string[];
  duplicates: Array<{ section: string; field: string; value: string }>;
  brokenReferences: Array<{ section: string; id: string; refField: string; missingTarget: string }>;
}

export function cleanMongoDoc<T>(doc: unknown): T {
  if (!doc || typeof doc !== 'object') {
    return doc as T;
  }
  const copy = { ...(doc as Record<string, unknown>) };
  delete copy._id;
  delete copy.__v;

  for (const [k, v] of Object.entries(copy)) {
    if (v instanceof Date) {
      copy[k] = v.toISOString();
    }
  }
  if (copy.createdAt === undefined && copy.submittedAt && typeof copy.submittedAt === 'string') {
    copy.createdAt = copy.submittedAt;
  }
  return copy as T;
}

export function cleanMongoArray<T>(docs: unknown[]): T[] {
  return docs.map((d) => cleanMongoDoc<T>(d));
}

export function slugifyTaxonomy(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'general';
}

export function derivePermissionDocs(): MigrationPermissionDoc[] {
  return ALL_PERMISSIONS.map((key) => {
    const [groupRaw, actionRaw] = key.split(':');
    const group = (groupRaw || 'general').replace(/_/g, ' ');
    const action = (actionRaw || 'access').replace(/_/g, ' ');
    const label = `${group.charAt(0).toUpperCase() + group.slice(1)}: ${action}`;
    return {
      key,
      label,
      group: groupRaw || 'general',
    };
  });
}

export function deriveTaxonomyFromRecords(
  projects: Array<Pick<ProjectRecord, 'category'>>,
  blogs: Array<Pick<BlogRecord, 'category' | 'tags'>>
): {
  projectCategories: MigrationTaxonomyDoc[];
  blogCategories: MigrationTaxonomyDoc[];
  tags: MigrationTaxonomyDoc[];
} {
  const projCatMap = new Map<string, MigrationTaxonomyDoc>();
  for (const p of projects) {
    const name = (p.category || '').trim();
    if (!name) continue;
    const slug = slugifyTaxonomy(name);
    if (!projCatMap.has(slug)) {
      projCatMap.set(slug, { name, slug });
    }
  }

  const blogCatMap = new Map<string, MigrationTaxonomyDoc>();
  const tagMap = new Map<string, MigrationTaxonomyDoc>();
  for (const b of blogs) {
    const cat = (b.category || '').trim();
    if (cat) {
      const slug = slugifyTaxonomy(cat);
      if (!blogCatMap.has(slug)) {
        blogCatMap.set(slug, { name: cat, slug });
      }
    }
    for (const rawTag of b.tags || []) {
      const tagName = (rawTag || '').trim();
      if (!tagName) continue;
      const slug = slugifyTaxonomy(tagName);
      if (!tagMap.has(slug)) {
        tagMap.set(slug, { name: tagName, slug });
      }
    }
  }

  return {
    projectCategories: Array.from(projCatMap.values()),
    blogCategories: Array.from(blogCatMap.values()),
    tags: Array.from(tagMap.values()),
  };
}

export function buildMigrationBackupFilename(date = new Date()): string {
  const stamp = date.toISOString().replace(/[:.]/g, '-');
  return `stackearn-cms.backup-${stamp}.json`;
}

export function validateJsonSnapshotForMigration(
  raw: Record<string, unknown>
): JsonValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const duplicates: JsonValidationReport['duplicates'] = [];
  const brokenReferences: JsonValidationReport['brokenReferences'] = [];

  if (!raw || typeof raw !== 'object') {
    return {
      valid: false,
      errors: ['JSON root must be an object.'],
      warnings,
      duplicates,
      brokenReferences,
    };
  }

  const checkCollection = (
    section: string,
    requiredFields: string[],
    uniqueFields: string[]
  ): Array<Record<string, unknown>> => {
    const arr = raw[section];
    if (arr === undefined) {
      warnings.push(`Section "${section}" is missing; treating as empty array.`);
      return [];
    }
    if (!Array.isArray(arr)) {
      errors.push(`Section "${section}" must be an array.`);
      return [];
    }

    const seenByField = new Map<string, Set<string>>();
    for (const uf of uniqueFields) seenByField.set(uf, new Set());

    arr.forEach((item, idx) => {
      if (!item || typeof item !== 'object') {
        errors.push(`${section}[${idx}] is not a valid object.`);
        return;
      }
      const rec = item as Record<string, unknown>;
      for (const reqField of requiredFields) {
        const val = rec[reqField];
        if (val === undefined || val === null || String(val).trim() === '') {
          errors.push(`${section}[${idx}] missing required field "${reqField}".`);
        }
      }
      for (const uf of uniqueFields) {
        const rawVal = rec[uf];
        if (rawVal === undefined || rawVal === null || String(rawVal).trim() === '') {
          continue;
        }
        const normalized =
          uf === 'email' || uf === 'slug' || uf === 'fromPath'
            ? String(rawVal).trim().toLowerCase()
            : String(rawVal).trim();
        const seen = seenByField.get(uf)!;
        if (seen.has(normalized)) {
          duplicates.push({ section, field: uf, value: normalized });
          errors.push(`Duplicate ${section}.${uf}: "${normalized}".`);
        }
        seen.add(normalized);
      }
    });

    return arr as Array<Record<string, unknown>>;
  };

  checkCollection('roles', ['id', 'name', 'slug'], ['id', 'slug']);
  const users = checkCollection(
    'users',
    ['id', 'name', 'email', 'passwordHash', 'roleSlug'],
    ['id', 'email']
  );
  const sessions = checkCollection(
    'sessions',
    ['id', 'userId', 'email', 'roleSlug', 'expiresAt'],
    ['id']
  );
  checkCollection('pages', ['id', 'slug', 'title', 'seoTitle', 'metaDescription'], ['id', 'slug']);
  checkCollection('services', ['id', 'slug', 'title', 'shortTitle', 'summary', 'overview'], ['id', 'slug']);
  checkCollection('industries', ['id', 'slug', 'name', 'shortDescription', 'heroHeadline', 'heroSummary'], ['id', 'slug']);
  checkCollection('projects', ['id', 'slug', 'title', 'category', 'shortSummary', 'overview'], ['id', 'slug']);
  checkCollection('blogs', ['id', 'slug', 'title', 'category', 'excerpt', 'contentHtmlOrMarkdown'], ['id', 'slug']);
  checkCollection('teamMembers', ['id', 'name', 'designation'], ['id']);
  checkCollection('testimonials', ['id', 'clientName', 'company', 'quote'], ['id']);
  checkCollection('media', ['id', 'filename', 'originalName', 'url', 'mimeType'], ['id']);
  const leads = checkCollection(
    'leads',
    ['id', 'leadId', 'fullName', 'email', 'phone', 'projectDetails', 'submittedAt'],
    ['id', 'leadId']
  );
  const leadNotes = checkCollection('leadNotes', ['id', 'leadId', 'authorId', 'authorName', 'content'], ['id']);
  const leadActivities = checkCollection(
    'leadActivities',
    ['id', 'leadId', 'actorName', 'action', 'details'],
    ['id']
  );
  checkCollection('notifications', ['id', 'title', 'message'], ['id']);
  checkCollection('redirects', ['id', 'fromPath', 'toPath'], ['id', 'fromPath']);
  checkCollection('auditLogs', ['id', 'actorId', 'actorEmail', 'actorName', 'action', 'resource', 'details'], ['id']);
  checkCollection('analyticsEvents', ['id', 'eventType', 'path'], ['id']);
  checkCollection('aiLogs', ['id', 'type', 'model', 'status', 'message'], ['id']);
  checkCollection('emailLogs', ['id', 'kind', 'provider', 'recipient', 'subject', 'status'], ['id']);

  const userIds = new Set(users.map((u) => String(u.id)));
  for (const s of sessions) {
    if (s.userId && !userIds.has(String(s.userId))) {
      brokenReferences.push({
        section: 'sessions',
        id: String(s.id),
        refField: 'userId',
        missingTarget: String(s.userId),
      });
      warnings.push(`Session ${String(s.id)} references missing userId ${String(s.userId)}.`);
    }
  }

  const leadIds = new Set(leads.map((l) => String(l.id)));
  for (const n of leadNotes) {
    if (n.leadId && !leadIds.has(String(n.leadId))) {
      brokenReferences.push({
        section: 'leadNotes',
        id: String(n.id),
        refField: 'leadId',
        missingTarget: String(n.leadId),
      });
      warnings.push(`LeadNote ${String(n.id)} references missing leadId ${String(n.leadId)}.`);
    }
  }
  for (const a of leadActivities) {
    if (a.leadId && !leadIds.has(String(a.leadId))) {
      brokenReferences.push({
        section: 'leadActivities',
        id: String(a.id),
        refField: 'leadId',
        missingTarget: String(a.leadId),
      });
      warnings.push(`LeadActivity ${String(a.id)} references missing leadId ${String(a.leadId)}.`);
    }
  }

  for (const singleton of ['navigation', 'featuredApp', 'footer', 'popup', 'siteSettings', 'seoSettings', 'aiSettings']) {
    if (!raw[singleton] || typeof raw[singleton] !== 'object') {
      warnings.push(`Singleton section "${singleton}" is missing; defaults will apply.`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    duplicates,
    brokenReferences,
  };
}

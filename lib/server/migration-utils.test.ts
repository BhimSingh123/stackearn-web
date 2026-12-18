import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildMigrationBackupFilename,
  cleanMongoDoc,
  derivePermissionDocs,
  deriveTaxonomyFromRecords,
  slugifyTaxonomy,
  validateJsonSnapshotForMigration,
} from './migration-utils';
import {
  getRedactedMongoTarget,
  sanitizeDbErrorMessage,
} from './mongo-connection';

test('cleanMongoDoc strips _id/__v and normalizes Date fields to ISO strings', () => {
  const created = new Date('2026-01-15T10:30:00.000Z');
  const doc = {
    _id: '507f1f77bcf86cd799439011',
    __v: 3,
    id: 'proj-1',
    title: 'TennisKhelo',
    createdAt: created,
  };
  const cleaned = cleanMongoDoc<Record<string, unknown>>(doc);
  assert.equal('_id' in cleaned, false);
  assert.equal('__v' in cleaned, false);
  assert.equal(cleaned.id, 'proj-1');
  assert.equal(cleaned.createdAt, '2026-01-15T10:30:00.000Z');
});

test('derivePermissionDocs produces unique key/label/group entries for every permission', () => {
  const docs = derivePermissionDocs();
  assert.ok(docs.length >= 20);
  const keys = new Set(docs.map((d) => d.key));
  assert.equal(keys.size, docs.length);
  assert.ok(docs.some((d) => d.key === 'leads:read' && d.group === 'leads'));
});

test('deriveTaxonomyFromRecords extracts unique project categories, blog categories, and tags', () => {
  const result = deriveTaxonomyFromRecords(
    [
      { category: 'Mobile Apps' },
      { category: 'Mobile Apps' },
      { category: 'Web & SaaS' },
    ],
    [
      { category: 'AI & Automation', tags: ['Next.js', 'MongoDB', 'Next.js'] },
      { category: 'Engineering', tags: ['TypeScript'] },
    ]
  );

  assert.deepEqual(
    result.projectCategories.map((c) => c.slug),
    ['mobile-apps', 'web-and-saas']
  );
  assert.deepEqual(
    result.blogCategories.map((c) => c.slug),
    ['ai-and-automation', 'engineering']
  );
  assert.deepEqual(
    result.tags.map((t) => t.slug),
    ['next-js', 'mongodb', 'typescript']
  );
});

test('slugifyTaxonomy normalizes punctuation and ampersands cleanly', () => {
  assert.equal(slugifyTaxonomy('AI & Automation!'), 'ai-and-automation');
  assert.equal(slugifyTaxonomy('   '), 'general');
});

test('validateJsonSnapshotForMigration detects duplicate IDs/slugs and broken references', () => {
  const invalidSnapshot = {
    roles: [
      { id: 'r1', name: 'Admin', slug: 'admin' },
      { id: 'r2', name: 'Admin Dup', slug: 'admin' },
    ],
    users: [
      { id: 'u1', name: 'Alice', email: 'a@stackearn.com', passwordHash: 'h', roleSlug: 'admin' },
    ],
    sessions: [
      { id: 's1', userId: 'missing-user', email: 'a@stackearn.com', roleSlug: 'admin', expiresAt: '2026-12-31T00:00:00.000Z' },
    ],
    pages: [],
    services: [],
    industries: [],
    projects: [],
    blogs: [],
    teamMembers: [],
    testimonials: [],
    media: [],
    leads: [],
    leadNotes: [
      { id: 'n1', leadId: 'missing-lead', authorId: 'u1', authorName: 'Alice', content: 'Test' },
    ],
    leadActivities: [],
    notifications: [],
    redirects: [],
    auditLogs: [],
    analyticsEvents: [],
    aiLogs: [],
    emailLogs: [],
  };

  const report = validateJsonSnapshotForMigration(invalidSnapshot);
  assert.equal(report.valid, false);
  assert.equal(report.duplicates.length, 1);
  assert.equal(report.duplicates[0].field, 'slug');
  assert.equal(report.brokenReferences.length, 2);
});

test('sanitizeDbErrorMessage and getRedactedMongoTarget never leak credentials', () => {
  const err = new Error('Connection failed for mongodb+srv://adminUser:SuperSecret123@cluster0.mongodb.net/stackearn');
  const sanitized = sanitizeDbErrorMessage(err);
  assert.equal(sanitized.includes('SuperSecret123'), false);
  assert.equal(sanitized.includes('adminUser'), false);
  assert.ok(sanitized.includes('mongodb+srv://***:***@cluster0.mongodb.net/stackearn'));

  const target = getRedactedMongoTarget('mongodb+srv://user:secretpass@cluster0.example.net/stackearn_prod?retryWrites=true');
  assert.deepEqual(target, {
    scheme: 'mongodb+srv',
    host: 'cluster0.example.net',
    dbName: 'stackearn_prod',
  });
});

test('buildMigrationBackupFilename generates safe timestamped filename', () => {
  const name = buildMigrationBackupFilename(new Date('2026-12-18T03:30:00.123Z'));
  assert.equal(name, 'stackearn-cms.backup-2026-12-18T03-30-00-123Z.json');
});

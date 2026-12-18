import { disconnectMongo, sanitizeDbErrorMessage } from '../lib/server/mongo-connection';
import { verifyMongoMigration } from '../lib/server/db-migration-runner';

async function main() {
  console.log('[db:verify] Verifying MongoDB Atlas collections, counts, indexes, and integrity...');
  const report = await verifyMongoMigration();

  console.log(
    `[db:verify] Connected to ${report.target.scheme}://${report.target.host}/${report.target.dbName} (${report.latencyMs}ms)`
  );

  console.log('\nCollection Verification:');
  for (const c of report.collections) {
    const badge = c.passed ? 'OK  ' : 'FAIL';
    console.log(
      `  [${badge}] ${c.collection.padEnd(20)} expected>=${String(
        c.expectedMinCount
      ).padStart(3)} actual=${String(c.actualMongoCount).padStart(3)} indexes=${String(
        c.indexCount
      ).padStart(2)}${c.note ? `  (${c.note})` : ''}`
    );
  }

  console.log('\nReferential Integrity Checks:');
  for (const check of report.integrityChecks) {
    console.log(`  [${check.passed ? 'OK  ' : 'FAIL'}] ${check.name}: ${check.details}`);
  }

  if (!report.passed) {
    console.error('\n[db:verify] Verification failed. Review mismatched collections above.');
    process.exitCode = 1;
  } else {
    console.log('\n[db:verify] All 32 MongoDB collections and integrity checks passed.');
  }
}

main()
  .catch((err) => {
    console.error('[db:verify] Failed:', sanitizeDbErrorMessage(err));
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectMongo().catch(() => {});
  });

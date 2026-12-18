import { disconnectMongo, sanitizeDbErrorMessage } from '../lib/server/mongo-connection';
import { migrateJsonToMongo } from '../lib/server/db-migration-runner';

async function main() {
  console.log('[db:migrate] Starting idempotent JSON -> MongoDB Atlas migration...');
  const report = await migrateJsonToMongo();

  console.log(`[db:migrate] Target: ${report.target.scheme}://${report.target.host}/${report.target.dbName}`);
  console.log(`[db:migrate] Pre-migration backup saved: ${report.backupFile}`);
  if (report.validation.warnings.length > 0) {
    console.log(`[db:migrate] Validation warnings (${report.validation.warnings.length}):`);
    for (const w of report.validation.warnings) {
      console.log(`  - ${w}`);
    }
  }

  console.log('\nCollection Migration Summary:');
  for (const c of report.collections) {
    console.log(
      `  ${c.collection.padEnd(20)} source=${String(c.sourceCount).padStart(3)} inserted=${String(
        c.inserted
      ).padStart(3)} existing=${String(c.existing).padStart(3)} updated=${String(
        c.updated
      ).padStart(3)} skipped=${String(c.skipped).padStart(3)} failed=${String(c.failed).padStart(2)}`
    );
    for (const conflict of c.conflicts) {
      console.warn(`    [conflict] ${conflict}`);
    }
    for (const err of c.errors) {
      console.error(`    [error] ${err}`);
    }
  }

  console.log(
    `\nTotals: collections=${report.totals.collectionsProcessed} source=${report.totals.sourceRecords} inserted=${report.totals.inserted} existing=${report.totals.existing} skipped=${report.totals.skipped} failed=${report.totals.failed}`
  );

  if (!report.success) {
    process.exitCode = 1;
  }
}

main()
  .catch((err) => {
    console.error('[db:migrate] Failed:', sanitizeDbErrorMessage(err));
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectMongo().catch(() => {});
  });

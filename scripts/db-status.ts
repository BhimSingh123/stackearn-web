import { disconnectMongo, sanitizeDbErrorMessage } from '../lib/server/mongo-connection';
import { getMongoStatusReport } from '../lib/server/db-migration-runner';

async function main() {
  const status = await getMongoStatusReport();

  console.log('[db:status] StackEarn MongoDB Atlas Status');
  console.log(`  Configured:          ${status.configured ? 'yes' : 'no'}`);
  console.log(`  Connected:           ${status.connected ? 'yes' : 'no'}`);
  console.log(`  Target:              ${status.target.scheme}://${status.target.host}/${status.target.dbName}`);
  console.log(`  Latency:             ${status.latencyMs !== null ? `${status.latencyMs}ms` : 'n/a'}`);
  console.log(`  JSON Source Present: ${status.jsonSourcePresent ? 'yes' : 'no'}`);

  if (status.error) {
    console.error(`  Status Notice:       ${status.error}`);
    process.exitCode = 1;
    return;
  }

  console.log(`  Total Documents:     ${status.totalDocuments}`);
  console.log('\nCollection Counts:');
  for (const c of status.collections) {
    console.log(`  ${c.collection.padEnd(20)} ${c.count}`);
  }
}

main()
  .catch((err) => {
    console.error('[db:status] Failed:', sanitizeDbErrorMessage(err));
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectMongo().catch(() => {});
  });

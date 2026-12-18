import bcrypt from 'bcryptjs';
import {
  disconnectMongo,
  getConfiguredDbMode,
  loadEnvFilesIfNeeded,
} from '../lib/server/mongo-connection';
import { repoUpsertSuperAdminCli } from '../lib/server/mongo-repo';

function parseArg(flag: string): string {
  const prefix = `--${flag}=`;
  const found = process.argv.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length).trim() : '';
}

async function main() {
  loadEnvFilesIfNeeded();

  const email = (
    parseArg('email') ||
    process.env.SUPER_ADMIN_EMAIL ||
    'bhim@stackearn.com'
  )
    .trim()
    .toLowerCase();

  const password = (
    parseArg('password') ||
    process.env.SUPER_ADMIN_PASSWORD ||
    ''
  ).trim();

  const name = (
    parseArg('name') ||
    process.env.SUPER_ADMIN_NAME ||
    'Bhim Singh Saini'
  ).trim();

  if (!email || !email.includes('@')) {
    console.error('Error: Provide a valid email via --email=<email> or SUPER_ADMIN_EMAIL.');
    process.exit(1);
  }

  if (password.length < 8) {
    console.error(
      'Error: Password must be at least 8 characters. Provide --password=<secret> or SUPER_ADMIN_PASSWORD.'
    );
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const action = await repoUpsertSuperAdminCli({
    email,
    name,
    passwordHash,
    avatarUrl: '/assets/aistudio/founder-bhim.jpg',
  });

  console.log(
    `Super Admin ${action} successfully for ${email} (storage: ${getConfiguredDbMode()}).`
  );
  await disconnectMongo();
  process.exit(0);
}

main().catch(async (err) => {
  console.error('Failed to provision Super Admin:', err instanceof Error ? err.message : err);
  await disconnectMongo().catch(() => undefined);
  process.exit(1);
});


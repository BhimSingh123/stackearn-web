import bcrypt from 'bcryptjs';
import {
  disconnectMongo,
  loadEnvFilesIfNeeded,
} from '../../../lib/server/mongo-connection';
import { repoUpsertSuperAdminCli } from '../../../lib/server/mongo-repo';

async function main() {
  loadEnvFilesIfNeeded();
  const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD?.trim();
  const name = process.env.SUPER_ADMIN_NAME?.trim() || 'Super Admin';

  if (!email || !password || password.length < 10) {
    console.error(
      'Missing SUPER_ADMIN_EMAIL or strong SUPER_ADMIN_PASSWORD (min 10 chars) in environment variables.'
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
  console.log(`${action === 'created' ? 'Created' : 'Updated'} Super Admin account: ${email}`);
  await disconnectMongo();
}

main().catch(async (err) => {
  console.error('Failed to provision Super Admin:', err instanceof Error ? err.message : err);
  await disconnectMongo().catch(() => undefined);
  process.exit(1);
});


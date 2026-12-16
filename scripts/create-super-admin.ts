import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { mutateDb, readDb, getDbMode } from '../lib/server/db';
import { SYSTEM_ROLE_SLUGS } from '../packages/shared-constants/src/index';

function parseArg(flag: string): string {
  const prefix = `--${flag}=`;
  const found = process.argv.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length).trim() : '';
}

async function main() {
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

  await readDb();
  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date().toISOString();
  let action: 'created' | 'updated' = 'created';

  await mutateDb((draft) => {
    const existing = draft.users.find((u) => u.email.toLowerCase() === email);
    if (existing) {
      action = 'updated';
      existing.name = name || existing.name;
      existing.passwordHash = passwordHash;
      existing.roleSlug = SYSTEM_ROLE_SLUGS.SUPER_ADMIN;
      existing.status = 'active';
      existing.updatedAt = now;
      return;
    }

    draft.users.push({
      id: crypto.randomUUID(),
      name: name || 'StackEarn Super Admin',
      email,
      passwordHash,
      roleSlug: SYSTEM_ROLE_SLUGS.SUPER_ADMIN,
      status: 'active',
      avatarUrl: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_01.31.26_d81661a5.jpeg',
      loginHistory: [],
      createdAt: now,
      updatedAt: now,
    });
  });

  console.log(
    `Super Admin ${action} successfully for ${email} (storage: ${getDbMode()}).`
  );
  process.exit(0);
}

main().catch((err) => {
  console.error('Failed to provision Super Admin:', err instanceof Error ? err.message : err);
  process.exit(1);
});

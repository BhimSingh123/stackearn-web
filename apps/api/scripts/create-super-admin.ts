import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { mutateDb } from '../../../lib/server/db';

async function main() {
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
  const now = new Date().toISOString();

  await mutateDb((draft) => {
    const existing = draft.users.find(
      (u) => u.email.toLowerCase() === email
    );
    if (existing) {
      existing.name = name;
      existing.passwordHash = passwordHash;
      existing.roleSlug = 'super_admin';
      existing.status = 'active';
      existing.updatedAt = now;
      console.log(`Updated Super Admin account: ${email}`);
      return;
    }

    draft.users.push({
      id: crypto.randomUUID(),
      name,
      email,
      passwordHash,
      roleSlug: 'super_admin',
      status: 'active',
      loginHistory: [],
      createdAt: now,
      updatedAt: now,
    });
    console.log(`Created Super Admin account: ${email}`);
  });
}

main().catch((err) => {
  console.error('Failed to provision Super Admin:', err);
  process.exit(1);
});

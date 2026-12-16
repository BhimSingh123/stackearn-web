import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export interface LocalSecretsPayload {
  jwtSecret: string;
  captchaSecret: string;
  masterKey: string;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const SECRETS_FILE = path.join(DATA_DIR, '.local-secrets.json');

const globalForLocalSecrets = globalThis as unknown as {
  __stackearnLocalSecrets?: LocalSecretsPayload;
};

function readOrCreateSecretsFile(): LocalSecretsPayload {
  if (globalForLocalSecrets.__stackearnLocalSecrets) {
    return globalForLocalSecrets.__stackearnLocalSecrets;
  }

  let existing: Partial<LocalSecretsPayload> = {};
  try {
    const raw = fs.readFileSync(SECRETS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalSecretsPayload>;
    if (parsed && typeof parsed === 'object') {
      existing = parsed;
    }
  } catch {
    // Secrets file does not exist yet
  }

  const next: LocalSecretsPayload = {
    jwtSecret:
      typeof existing.jwtSecret === 'string' && existing.jwtSecret.length >= 32
        ? existing.jwtSecret
        : crypto.randomBytes(32).toString('hex'),
    captchaSecret:
      typeof existing.captchaSecret === 'string' &&
      existing.captchaSecret.length >= 32
        ? existing.captchaSecret
        : crypto.randomBytes(32).toString('hex'),
    masterKey:
      typeof existing.masterKey === 'string' && existing.masterKey.length >= 32
        ? existing.masterKey
        : crypto.randomBytes(32).toString('hex'),
  };

  if (
    existing.jwtSecret !== next.jwtSecret ||
    existing.captchaSecret !== next.captchaSecret ||
    existing.masterKey !== next.masterKey
  ) {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(SECRETS_FILE, JSON.stringify(next, null, 2), {
        encoding: 'utf8',
        mode: 0o600,
      });
    } catch {
      // Fallback to in-memory cache if filesystem is read-only
    }
  }

  globalForLocalSecrets.__stackearnLocalSecrets = next;
  return next;
}

export function getOrCreateLocalSecret(
  key: keyof LocalSecretsPayload
): string {
  return readOrCreateSecretsFile()[key];
}

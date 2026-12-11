import crypto from 'crypto';

const CAPTCHA_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CHALLENGE_TTL_MS = 10 * 60 * 1000;

interface CaptchaEntry {
  code: string;
  expiresAt: number;
}

const globalForCaptcha = globalThis as unknown as {
  __stackearnCaptchaKey?: Buffer;
  __stackearnCaptchaStore?: Map<string, CaptchaEntry>;
  __stackearnEnquiryStore?: Array<{
    referenceId: string;
    submissionType?: string;
    fullName: string;
    companyName?: string;
    phone: string;
    email: string;
    service: string;
    budget: string;
    country: string;
    preferredContact?: string;
    requirements: string;
    attachmentName: string | null;
    attachmentSize: number | null;
    submittedAt: string;
  }>;
};

function getSigningKey(): Buffer {
  const envSecret = process.env.CAPTCHA_SIGNING_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return crypto.createHash('sha256').update(envSecret).digest();
  }
  if (!globalForCaptcha.__stackearnCaptchaKey) {
    globalForCaptcha.__stackearnCaptchaKey = crypto.randomBytes(32);
  }
  return globalForCaptcha.__stackearnCaptchaKey;
}

function getStore(): Map<string, CaptchaEntry> {
  if (!globalForCaptcha.__stackearnCaptchaStore) {
    globalForCaptcha.__stackearnCaptchaStore = new Map();
  }
  const now = Date.now();
  if (globalForCaptcha.__stackearnCaptchaStore.size > 500) {
    for (const [k, v] of globalForCaptcha.__stackearnCaptchaStore.entries()) {
      if (v.expiresAt <= now) {
        globalForCaptcha.__stackearnCaptchaStore.delete(k);
      }
    }
  }
  return globalForCaptcha.__stackearnCaptchaStore;
}

export function getEnquiryStore() {
  if (!globalForCaptcha.__stackearnEnquiryStore) {
    globalForCaptcha.__stackearnEnquiryStore = [];
  }
  return globalForCaptcha.__stackearnEnquiryStore;
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac('sha256', getSigningKey())
    .update(payloadB64)
    .digest('base64url');
}

export function createCaptchaChallenge(): {
  token: string;
  expiresAt: number;
} {
  let code = '';
  for (let i = 0; i < 5; i++) {
    const idx = crypto.randomInt(0, CAPTCHA_ALPHABET.length);
    code += CAPTCHA_ALPHABET[idx];
  }

  const nonce = crypto.randomBytes(16).toString('hex');
  const expiresAt = Date.now() + CHALLENGE_TTL_MS;

  const store = getStore();
  store.set(nonce, { code, expiresAt });

  const payloadB64 = Buffer.from(
    JSON.stringify({ nonce, expiresAt }),
    'utf8'
  ).toString('base64url');
  const signature = signPayload(payloadB64);

  return {
    token: `${payloadB64}.${signature}`,
    expiresAt,
  };
}

function parseAndVerifyToken(token: string): { nonce: string; expiresAt: number } | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return null;

  const expectedSig = signPayload(payloadB64);
  const sigBufA = Buffer.from(providedSig, 'utf8');
  const sigBufB = Buffer.from(expectedSig, 'utf8');
  if (sigBufA.length !== sigBufB.length) return null;
  if (!crypto.timingSafeEqual(sigBufA, sigBufB)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as { nonce?: string; expiresAt?: number };

    if (!parsed.nonce || typeof parsed.expiresAt !== 'number') return null;
    if (Date.now() > parsed.expiresAt) return null;

    return { nonce: parsed.nonce, expiresAt: parsed.expiresAt };
  } catch {
    return null;
  }
}

export function getCaptchaCodeForToken(token: string): string | null {
  const verified = parseAndVerifyToken(token);
  if (!verified) return null;

  const entry = getStore().get(verified.nonce);
  if (!entry || Date.now() > entry.expiresAt) return null;
  return entry.code;
}

export function verifyAndConsumeCaptcha(
  token: string,
  userInput: string
): { valid: boolean; reason?: string } {
  const verified = parseAndVerifyToken(token);
  if (!verified) {
    return {
      valid: false,
      reason: 'Verification challenge expired. Please refresh and try again.',
    };
  }

  const store = getStore();
  const entry = store.get(verified.nonce);
  if (!entry || Date.now() > entry.expiresAt) {
    store.delete(verified.nonce);
    return {
      valid: false,
      reason: 'Verification code expired or already used. Please try the new code.',
    };
  }

  // Consume nonce immediately to prevent replay attacks
  store.delete(verified.nonce);

  const normalizedInput = userInput.trim().toUpperCase();
  if (normalizedInput.length !== entry.code.length) {
    return {
      valid: false,
      reason: 'Incorrect verification code. Please enter the new code.',
    };
  }

  const a = Buffer.from(normalizedInput, 'utf8');
  const b = Buffer.from(entry.code, 'utf8');
  if (!crypto.timingSafeEqual(a, b)) {
    return {
      valid: false,
      reason: 'Incorrect verification code. Please enter the new code.',
    };
  }

  return { valid: true };
}

export function renderCaptchaSvg(code: string): string {
  const chars = code.split('');
  const letterNodes = chars
    .map((ch, idx) => {
      const x = 18 + idx * 21;
      const y = 29 + ((idx % 2 === 0 ? -1 : 1) * (crypto.randomInt(0, 3)));
      const rot = crypto.randomInt(-9, 10);
      return `<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" fill="#FFFFFF" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="19" font-weight="700" letter-spacing="1">${ch}</text>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="132" height="44" viewBox="0 0 132 44" role="img" aria-label="Security verification code">
  <defs>
    <linearGradient id="capBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#079BFA"/>
      <stop offset="100%" stop-color="#0666B5"/>
    </linearGradient>
  </defs>
  <rect width="132" height="44" rx="6" fill="url(#capBg)"/>
  <path d="M8 ${crypto.randomInt(10, 34)} Q 66 ${crypto.randomInt(6, 38)} 124 ${crypto.randomInt(10, 34)}" stroke="rgba(255,255,255,0.28)" stroke-width="1.4" fill="none"/>
  <path d="M12 ${crypto.randomInt(8, 36)} L 120 ${crypto.randomInt(8, 36)}" stroke="rgba(0,201,242,0.4)" stroke-width="1" fill="none"/>
  ${letterNodes}
</svg>`;
}

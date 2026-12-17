import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import { NextRequest } from 'next/server';
import { recordAuditLog, requirePermission } from '@/lib/server/auth';
import {
  apiError,
  apiOk,
  parseSafeJson,
  revalidatePublicSite,
} from '@/lib/server/api-helpers';
import { mutateDb, readDb } from '@/lib/server/db';
import {
  decryptSecret,
  encryptSecret,
  sanitizePlainText,
} from '@/lib/server/security';

export async function GET(req: NextRequest) {
  const auth = await requirePermission(req, 'ai:manage');
  if (!auth.ok) return apiError(auth.error, auth.status);

  const db = await readDb();
  const hasEnvKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasManagedKey = Boolean(db.encryptedSecrets.geminiApiKey);

  return apiOk({
    settings: {
      ...db.aiSettings,
      hasEnvKey,
      hasManagedKey,
      configured: hasEnvKey || hasManagedKey,
    },
    logs: db.aiLogs.slice(0, 100),
  });
}

export async function PUT(req: NextRequest) {
  const auth = await requirePermission(req, 'ai:manage');
  if (!auth.ok) return apiError(auth.error, auth.status);

  const body = await parseSafeJson<{
    enabled?: boolean;
    model?: string;
    welcomeMessage?: string;
    systemInstructions?: string;
    businessKnowledge?: string;
    rateLimitPer5Min?: number;
    geminiApiKey?: string;
    clearManagedKey?: boolean;
  }>(req);

  if (!body.ok) return apiError(body.error, 400);

  const now = new Date().toISOString();
  let updatedSettings = null;

  await mutateDb((draft) => {
    if (typeof body.data.enabled === 'boolean') {
      draft.aiSettings.enabled = body.data.enabled;
    }
    if (typeof body.data.model === 'string' && body.data.model.trim()) {
      draft.aiSettings.model = sanitizePlainText(body.data.model, 80);
    }
    if (typeof body.data.welcomeMessage === 'string') {
      draft.aiSettings.welcomeMessage = sanitizePlainText(
        body.data.welcomeMessage,
        800
      );
    }
    if (typeof body.data.systemInstructions === 'string') {
      draft.aiSettings.systemInstructions = sanitizePlainText(
        body.data.systemInstructions,
        4000
      );
    }
    if (typeof body.data.businessKnowledge === 'string') {
      draft.aiSettings.businessKnowledge = sanitizePlainText(
        body.data.businessKnowledge,
        8000
      );
    }
    if (typeof body.data.rateLimitPer5Min === 'number') {
      draft.aiSettings.rateLimitPer5Min = Math.min(
        200,
        Math.max(1, Math.round(body.data.rateLimitPer5Min))
      );
    }
    if (body.data.clearManagedKey) {
      draft.encryptedSecrets.geminiApiKey = '';
    } else if (
      typeof body.data.geminiApiKey === 'string' &&
      body.data.geminiApiKey.trim().length > 10
    ) {
      draft.encryptedSecrets.geminiApiKey = encryptSecret(
        body.data.geminiApiKey.trim()
      );
    }

    draft.aiSettings.hasEnvKey = Boolean(process.env.GEMINI_API_KEY?.trim());
    draft.aiSettings.hasManagedKey = Boolean(draft.encryptedSecrets.geminiApiKey);
    draft.aiSettings.updatedAt = now;
    updatedSettings = { ...draft.aiSettings };
  });

  await recordAuditLog(req, auth.ctx.user, {
    action: 'AI_SETTINGS_UPDATED',
    resource: 'ai_settings',
    details: 'Updated StackEarn Gemini AI Assistant settings.',
  });

  revalidatePublicSite(['/']);
  return apiOk(updatedSettings);
}

export async function POST(req: NextRequest) {
  const auth = await requirePermission(req, 'ai:manage');
  if (!auth.ok) return apiError(auth.error, auth.status);

  const db = await readDb();
  const activeKey =
    process.env.GEMINI_API_KEY?.trim() ||
    decryptSecret(db.encryptedSecrets.geminiApiKey || '');

  if (!activeKey) {
    return apiError(
      'GEMINI_API_KEY is missing. Set GEMINI_API_KEY in Secrets or save a key here on the server.',
      503
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey: activeKey });
    const interaction = await ai.interactions.create({
      model: db.aiSettings.model || 'gemini-4-hydrogen',
      input: 'Reply in one short sentence confirming StackEarn AI Assistant connection works.',
      system_instruction: 'You are StackEarn AI Assistant.',
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const outputs =
      (
        interaction as unknown as {
          outputs?: Array<{ type?: string; text?: string }>;
        }
      ).outputs ?? [];
    const text = outputs.find((o) => o.type === 'text')?.text?.trim() || 'Connected.';

    await mutateDb((draft) => {
      draft.aiLogs.unshift({
        id: crypto.randomUUID(),
        type: 'usage',
        model: draft.aiSettings.model,
        promptPreview: 'Admin connection test',
        status: 200,
        message: 'Gemini API connection verified.',
        createdAt: new Date().toISOString(),
      });
    });

    return apiOk({ connected: true, model: db.aiSettings.model, reply: text });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gemini test failed.';
    await mutateDb((draft) => {
      draft.aiLogs.unshift({
        id: crypto.randomUUID(),
        type: 'error',
        model: draft.aiSettings.model,
        promptPreview: 'Admin connection test',
        status: 502,
        message: msg.slice(0, 220),
        createdAt: new Date().toISOString(),
      });
    });
    return apiError(msg, 502);
  }
}

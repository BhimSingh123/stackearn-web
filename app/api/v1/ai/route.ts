import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import { NextRequest } from 'next/server';
import { recordAuditLog, requirePermission } from '@/lib/server/auth';
import {
  apiError,
  apiOk,
  handleApiError,
  parseSafeJson,
  revalidatePublicSite,
} from '@/lib/server/api-helpers';
import {
  repoAppendAiLog,
  repoGetAiAdminState,
  repoUpdateAiSettings,
} from '@/lib/server/mongo-repo';
import {
  decryptSecret,
  encryptSecret,
  sanitizePlainText,
} from '@/lib/server/security';

export async function GET(req: NextRequest) {
  try {
    const auth = await requirePermission(req, 'ai:manage');
    if (!auth.ok) return apiError(auth.error, auth.status);

    const { aiSettings, encryptedGeminiKey, logs } = await repoGetAiAdminState();
    const hasEnvKey = Boolean(process.env.GEMINI_API_KEY?.trim());
    const hasManagedKey = Boolean(encryptedGeminiKey);

    return apiOk({
      settings: {
        ...aiSettings,
        hasEnvKey,
        hasManagedKey,
        configured: hasEnvKey || hasManagedKey,
      },
      logs: logs.slice(0, 100),
    });
  } catch (err) {
    return handleApiError(err, 'Unable to load AI settings.');
  }
}

export async function PUT(req: NextRequest) {
  try {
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

    const encryptedGeminiKey =
      !body.data.clearManagedKey &&
      typeof body.data.geminiApiKey === 'string' &&
      body.data.geminiApiKey.trim().length > 10
        ? encryptSecret(body.data.geminiApiKey.trim())
        : undefined;

    const updatedSettings = await repoUpdateAiSettings({
      enabled: typeof body.data.enabled === 'boolean' ? body.data.enabled : undefined,
      model:
        typeof body.data.model === 'string' && body.data.model.trim()
          ? sanitizePlainText(body.data.model, 80)
          : undefined,
      welcomeMessage:
        typeof body.data.welcomeMessage === 'string'
          ? sanitizePlainText(body.data.welcomeMessage, 800)
          : undefined,
      systemInstructions:
        typeof body.data.systemInstructions === 'string'
          ? sanitizePlainText(body.data.systemInstructions, 4000)
          : undefined,
      businessKnowledge:
        typeof body.data.businessKnowledge === 'string'
          ? sanitizePlainText(body.data.businessKnowledge, 8000)
          : undefined,
      rateLimitPer5Min:
        typeof body.data.rateLimitPer5Min === 'number'
          ? Math.min(200, Math.max(1, Math.round(body.data.rateLimitPer5Min)))
          : undefined,
      encryptedGeminiKey,
      clearManagedKey: body.data.clearManagedKey,
    });

    await recordAuditLog(req, auth.ctx.user, {
      action: 'AI_SETTINGS_UPDATED',
      resource: 'ai_settings',
      details: 'Updated StackEarn Gemini AI Assistant settings.',
    });

    await revalidatePublicSite(['/'], ['cms:public-bundle', 'cms:site']);
    return apiOk(updatedSettings);
  } catch (err) {
    return handleApiError(err, 'Unable to update AI settings.');
  }
}

export async function POST(req: NextRequest) {
  let model = 'gemini-4-hydrogen';
  try {
    const auth = await requirePermission(req, 'ai:manage');
    if (!auth.ok) return apiError(auth.error, auth.status);

    const { aiSettings, encryptedGeminiKey } = await repoGetAiAdminState();
    model = aiSettings.model || model;
    const activeKey =
      process.env.GEMINI_API_KEY?.trim() ||
      decryptSecret(encryptedGeminiKey || '');

    if (!activeKey) {
      return apiError(
        'GEMINI_API_KEY is missing. Set GEMINI_API_KEY in Secrets or save a key here on the server.',
        503
      );
    }

    try {
      const ai = new GoogleGenAI({ apiKey: activeKey });
      const interaction = await ai.interactions.create({
        model,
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

      await repoAppendAiLog({
        id: crypto.randomUUID(),
        type: 'usage',
        model,
        promptPreview: 'Admin connection test',
        status: 200,
        message: 'Gemini API connection verified.',
        createdAt: new Date().toISOString(),
      });

      return apiOk({ connected: true, model, reply: text });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini test failed.';
      await repoAppendAiLog({
        id: crypto.randomUUID(),
        type: 'error',
        model,
        promptPreview: 'Admin connection test',
        status: 502,
        message: msg.slice(0, 220),
        createdAt: new Date().toISOString(),
      }).catch(() => {});
      return apiError(msg, 502);
    }
  } catch (err) {
    return handleApiError(err, 'Unable to test AI Assistant connection.');
  }
}

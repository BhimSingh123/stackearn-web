export interface PublicLeadSubmitResponse {
  ok: boolean;
  status: number;
  success?: boolean;
  referenceId?: string;
  leadId?: string;
  submittedAt?: string;
  message?: string;
  error?: string;
  captchaInvalid?: boolean;
}

async function sendOnce(
  endpoint: string,
  init: RequestInit
): Promise<PublicLeadSubmitResponse> {
  const res = await fetch(endpoint, {
    ...init,
    credentials: 'same-origin',
    cache: 'no-store',
  });

  const rawText = await res.text();
  let parsed: Record<string, unknown> = {};
  if (rawText) {
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      // Non-JSON response (for example proxy 413/502/504 HTML page)
    }
  }

  let fallbackError: string | undefined;
  if (!res.ok) {
    if (res.status === 413) {
      fallbackError =
        'Attached file exceeds the server upload size limit. Please upload a smaller file or submit without an attachment.';
    } else if (res.status === 403 && !parsed.error) {
      fallbackError =
        'Request blocked or session expired. Please refresh the page and try again.';
    } else if (res.status >= 502) {
      fallbackError =
        'Server is warming up or temporarily busy. Please click submit again in a moment.';
    } else {
      fallbackError = `Submission failed (HTTP ${res.status}). Please try again.`;
    }
  }

  return {
    ok: res.ok && parsed.success === true && typeof parsed.referenceId === 'string',
    status: res.status,
    success: Boolean(parsed.success),
    referenceId:
      typeof parsed.referenceId === 'string' ? parsed.referenceId : undefined,
    leadId: typeof parsed.leadId === 'string' ? parsed.leadId : undefined,
    submittedAt:
      typeof parsed.submittedAt === 'string' ? parsed.submittedAt : undefined,
    message: typeof parsed.message === 'string' ? parsed.message : undefined,
    error:
      typeof parsed.error === 'string' && parsed.error
        ? parsed.error
        : fallbackError,
    captchaInvalid: Boolean(parsed.captchaInvalid),
  };
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function submitPublicLeadRequest(
  fields: Record<string, string>,
  attachment?: File | null
): Promise<PublicLeadSubmitResponse> {
  const buildInit = (): RequestInit => {
    if (attachment) {
      const formData = new FormData();
      for (const [key, val] of Object.entries(fields)) {
        formData.append(key, val);
      }
      formData.append('attachment', attachment);
      return { method: 'POST', body: formData };
    }
    return {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    };
  };

  const attempts: Array<{ endpoint: string; delayMs: number }> = [
    { endpoint: '/api/v1/leads/public', delayMs: 0 },
    { endpoint: '/api/v1/leads/public', delayMs: 900 },
    { endpoint: '/api/enquiries', delayMs: 600 },
  ];

  let lastResult: PublicLeadSubmitResponse | null = null;

  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await sleep(attempt.delayMs);
    }
    try {
      const res = await sendOnce(attempt.endpoint, buildInit());
      lastResult = res;
      if (res.ok) return res;
      // Do not retry client validation, CAPTCHA, rate limit, or paused-form responses
      if (res.status > 0 && res.status < 500 && res.status !== 404) {
        return res;
      }
    } catch {
      // Transient network / connection reset — continue to next retry/fallback
    }
  }

  return (
    lastResult ?? {
      ok: false,
      status: 0,
      error:
        'Unable to reach the submission server. Please check your connection and try again, or contact sales@stackearn.com.',
    }
  );
}

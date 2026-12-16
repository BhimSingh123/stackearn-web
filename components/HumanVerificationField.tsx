'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, RefreshCw, ShieldCheck } from 'lucide-react';

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          theme?: 'light' | 'dark' | 'auto';
          callback?: (token: string) => void;
          'expired-callback'?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

export interface VerificationPayload {
  mode: 'svg-captcha' | 'turnstile' | 'none';
  captchaToken: string;
  captchaInput: string;
  turnstileToken: string;
}

export function useHumanVerification(formKey?: string) {
  const [mode, setMode] = useState<'svg-captcha' | 'turnstile' | 'none'>('svg-captcha');
  const [turnstileSiteKey, setTurnstileSiteKey] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaImageUrl, setCaptchaImageUrl] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [loading, setLoading] = useState(true);
  const [dynamicServices, setDynamicServices] = useState<string[] | null>(null);
  const [formEnabled, setFormEnabled] = useState(true);
  const [formSuccessMessage, setFormSuccessMessage] = useState<string | null>(
    null
  );

  const loadSvgCaptcha = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/captcha', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load verification challenge');
      const data = (await res.json()) as { token: string; imageUrl: string };
      setCaptchaToken(data.token);
      setCaptchaImageUrl(data.imageUrl);
      setCaptchaInput('');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const bundleRes = await fetch('/api/v1/public-bundle', { cache: 'no-store' });
        if (bundleRes.ok) {
          const json = (await bundleRes.json()) as {
            data?: {
              services?: Array<{ title: string }>;
              siteSettings?: {
                securitySettings?: {
                  captchaMode?: 'svg-captcha' | 'turnstile' | 'disabled' | 'none';
                  turnstileSiteKey?: string;
                };
                forms?: Array<{
                  key: string;
                  enabled: boolean;
                  captchaProtected: boolean;
                  successMessage: string;
                }>;
              };
            };
          };
          const sec = json.data?.siteSettings?.securitySettings;
          const forms = json.data?.siteSettings?.forms || [];
          const formConfig = formKey
            ? forms.find((f) => f.key === formKey)
            : undefined;

          if (active && json.data?.services?.length) {
            setDynamicServices(json.data.services.map((s) => s.title));
          }
          if (active && formConfig) {
            setFormEnabled(formConfig.enabled);
            if (formConfig.successMessage) {
              setFormSuccessMessage(formConfig.successMessage);
            }
          }

          const desiredMode = sec?.captchaMode || 'svg-captcha';
          const siteKey = sec?.turnstileSiteKey || '';
          const formRequiresCaptcha = formConfig
            ? formConfig.captchaProtected
            : true;

          if (
            active &&
            (desiredMode === 'none' ||
              desiredMode === 'disabled' ||
              !formRequiresCaptcha)
          ) {
            setMode('none');
            setLoading(false);
            return;
          }
          if (active && desiredMode === 'turnstile' && siteKey) {
            setMode('turnstile');
            setTurnstileSiteKey(siteKey);
            setLoading(false);
            return;
          }
        }
      } catch {
        // Fallback to SVG CAPTCHA below
      }
      if (active) {
        setMode('svg-captcha');
        await loadSvgCaptcha().catch(() => setLoading(false));
      }
    })();

    return () => {
      active = false;
    };
  }, [formKey, loadSvgCaptcha]);

  const reset = useCallback(async () => {
    setTurnstileToken('');
    setCaptchaInput('');
    if (mode === 'svg-captcha') {
      await loadSvgCaptcha().catch(() => {});
    }
  }, [loadSvgCaptcha, mode]);

  const validateBeforeSubmit = useCallback((): string | null => {
    if (!formEnabled) return 'This form is currently closed by the administrator.';
    if (mode === 'none') return null;
    if (mode === 'turnstile' && turnstileSiteKey) {
      if (!turnstileToken) {
        return 'Please complete the Cloudflare Turnstile verification check.';
      }
      return null;
    }
    if (!captchaInput.trim() || !captchaToken) {
      return 'Please enter the security verification code.';
    }
    return null;
  }, [
    captchaInput,
    captchaToken,
    formEnabled,
    mode,
    turnstileSiteKey,
    turnstileToken,
  ]);

  return {
    mode,
    turnstileSiteKey,
    captchaToken,
    captchaImageUrl,
    captchaInput,
    setCaptchaInput,
    turnstileToken,
    setTurnstileToken,
    loading,
    loadSvgCaptcha,
    reset,
    validateBeforeSubmit,
    dynamicServices,
    formEnabled,
    formSuccessMessage,
  };
}

export function HumanVerificationField({
  idPrefix,
  state,
}: {
  idPrefix: string;
  state: ReturnType<typeof useHumanVerification>;
}) {
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (state.mode !== 'turnstile' || !state.turnstileSiteKey) return;
    let cancelled = false;

    const mountWidget = () => {
      if (cancelled || !widgetRef.current || !window.turnstile) return;
      widgetRef.current.innerHTML = '';
      widgetIdRef.current = window.turnstile.render(widgetRef.current, {
        sitekey: state.turnstileSiteKey,
        theme: 'light',
        callback: (token: string) => state.setTurnstileToken(token),
        'expired-callback': () => state.setTurnstileToken(''),
      });
    };

    if (window.turnstile) {
      mountWidget();
    } else {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[data-cf-turnstile="1"]'
      );
      if (!existing) {
        const script = document.createElement('script');
        script.src =
          'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.dataset.cfTurnstile = '1';
        script.onload = mountWidget;
        document.head.appendChild(script);
      } else {
        existing.addEventListener('load', mountWidget);
      }
    }

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore cleanup
        }
      }
    };
  }, [state]);

  if (state.mode === 'none') {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] px-3.5 py-2.5 text-xs text-[#4C6285]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#1274C0]" />
        <span>Protected by server-side validation and IP rate limiting.</span>
      </div>
    );
  }

  if (state.mode === 'turnstile' && state.turnstileSiteKey) {
    return (
      <div>
        <span className="mb-1.5 block text-xs font-semibold text-[#002060]">
          Security Verification (Cloudflare Turnstile)*
        </span>
        <div
          ref={widgetRef}
          className="min-h-[65px] rounded-lg border border-[#D4E2F4] bg-[#F7FAFF] p-2"
        />
      </div>
    );
  }

  return (
    <div>
      <label
        htmlFor={`${idPrefix}-captcha`}
        className="mb-1.5 block text-xs font-semibold text-[#002060]"
      >
        Security Verification*
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <div className="relative flex-1">
          <input
            id={`${idPrefix}-captcha`}
            type="text"
            required
            autoComplete="off"
            maxLength={5}
            value={state.captchaInput}
            onChange={(e) => state.setCaptchaInput(e.target.value.toUpperCase())}
            placeholder="Enter Captcha code*"
            className="h-full w-full rounded-lg border border-[#D4E2F4] bg-[#F7FAFF] px-4 py-3 text-sm uppercase tracking-widest text-[#002060] placeholder:normal-case placeholder:tracking-normal placeholder:text-[#6E84A3] transition-colors focus:border-[#1274C0] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1274C0]"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex h-[46px] w-[134px] items-center justify-center overflow-hidden rounded-lg border border-[#1274C0]/40 bg-[#1274C0]">
            {state.loading || !state.captchaImageUrl ? (
              <Loader2 className="h-5 w-5 animate-spin text-white" />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={state.captchaImageUrl}
                alt="Security verification code"
                className="h-full w-full object-cover select-none"
              />
            )}
          </div>
          <button
            type="button"
            onClick={() => void state.loadSvgCaptcha()}
            aria-label="Refresh verification code"
            title="Refresh verification code"
            className="flex h-[46px] w-[46px] items-center justify-center rounded-lg border border-[#D4E2F4] bg-[#F7FAFF] text-[#4C6285] transition-colors hover:border-[#1274C0] hover:text-[#002060]"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

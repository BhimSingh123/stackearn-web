'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const { refreshAuth } = useAdminAuth();

  const [status, setStatus] = useState<
    'verifying' | 'success' | 'expired' | 'error'
  >(token ? 'verifying' : 'error');
  const [message, setMessage] = useState(
    token
      ? 'Verifying your email address...'
      : 'Verification token is missing from the link.'
  );
  const [expiredEmail, setExpiredEmail] = useState('');
  const [resendState, setResendState] = useState('');
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    let redirectTimer: ReturnType<typeof setTimeout> | null = null;

    Promise.resolve().then(async () => {
      try {
        const res = await fetch('/api/v1/auth/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          cache: 'no-store',
          body: JSON.stringify({ token }),
        });
        const json = (await res.json().catch(() => ({}))) as {
          success?: boolean;
          expired?: boolean;
          email?: string;
          error?: string;
          data?: { message?: string; alreadyVerified?: boolean };
        };
        if (!active) return;

        if (res.ok && json.success) {
          setStatus('success');
          setMessage(
            json.data?.message ||
              'Email verified successfully. Redirecting to login...'
          );
          await refreshAuth();
          redirectTimer = setTimeout(() => {
            if (active) router.replace('/admin/login?verified=1');
          }, 1400);
        } else if (res.status === 410 || json.expired) {
          setStatus('expired');
          setExpiredEmail(json.email || '');
          setMessage(
            json.error ||
              'This verification link has expired. Request a new link below.'
          );
        } else {
          setStatus('error');
          setMessage(json.error || 'Unable to verify this email token.');
        }
      } catch {
        if (!active) return;
        setStatus('error');
        setMessage('Network error verifying email. Please try again.');
      }
    });

    return () => {
      active = false;
      if (redirectTimer) clearTimeout(redirectTimer);
    };
  }, [token, router, refreshAuth]);

  const handleResend = async () => {
    if (!expiredEmail) return;
    setResending(true);
    setResendState('');
    try {
      const res = await fetch('/api/v1/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: expiredEmail }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
        data?: { message?: string };
      };
      setResendState(
        res.ok && json.success
          ? json.data?.message || 'Verification link resent.'
          : json.error || 'Unable to resend link.'
      );
    } catch {
      setResendState('Network error resending verification link.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="atmospheric-bg flex min-h-screen flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-[#DCE7F5] bg-white p-8 text-center shadow-xl">
        {status === 'verifying' && (
          <>
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#1274C0]" />
            <h1 className="mt-4 font-display text-xl font-extrabold text-[#002060]">
              Verifying Email
            </h1>
            <p className="mt-2 text-xs text-[#4C6285]">{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-display text-xl font-extrabold text-[#002060]">
              Account Verified
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#4C6285]">
              {message}
            </p>
            <Link
              href="/admin/login?verified=1"
              className="btn-orange-primary mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-xl px-5 text-xs font-bold text-white"
            >
              <span>Continue to Sign In</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        )}

        {(status === 'expired' || status === 'error') && (
          <>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-display text-xl font-extrabold text-[#002060]">
              {status === 'expired'
                ? 'Verification Link Expired'
                : 'Verification Failed'}
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#4C6285]">
              {message}
            </p>
            {status === 'expired' && expiredEmail && (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => void handleResend()}
                  disabled={resending}
                  className="btn-orange-primary inline-flex h-10 items-center justify-center gap-2 rounded-xl px-5 text-xs font-bold text-white disabled:opacity-60"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>
                    {resending ? 'Sending...' : 'Resend Verification Link'}
                  </span>
                </button>
                {resendState && (
                  <p className="mt-3 text-xs font-medium text-[#1274C0]">
                    {resendState}
                  </p>
                )}
              </div>
            )}
            <div className="mt-6 border-t border-[#EFF5FE] pt-4 text-xs">
              <Link
                href="/admin/login"
                className="font-semibold text-[#1274C0] hover:underline"
              >
                Back to Admin Sign In
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminVerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="atmospheric-bg flex min-h-screen items-center justify-center text-xs font-semibold text-[#4C6285]">
          Verifying link...
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}

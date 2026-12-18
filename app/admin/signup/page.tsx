'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
} from 'lucide-react';

export default function AdminSignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdInfo, setCreatedInfo] = useState<{
    email: string;
    message: string;
    devVerificationUrl?: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
        data?: {
          email: string;
          message: string;
          devVerificationUrl?: string;
        };
      };
      if (!res.ok || !json.success || !json.data) {
        setError(json.error || 'Unable to register account.');
      } else {
        setCreatedInfo(json.data);
      }
    } catch {
      setError('Network error during registration. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="atmospheric-bg flex min-h-screen flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 text-center">
          <Link href="/" className="inline-flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/stackearn-logo-light.png"
              alt="StackEarn IT Solutions"
              className="h-11 w-auto object-contain mix-blend-multiply"
            />
          </Link>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
            Workspace Member Registration
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-7 shadow-xl">
          {createdInfo ? (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h1 className="font-display text-xl font-extrabold text-[#002060]">
                Verify Your Email
              </h1>
              <p className="text-xs leading-relaxed text-[#4C6285]">
                {createdInfo.message} Sent to{' '}
                <strong className="text-[#002060]">{createdInfo.email}</strong>.
              </p>
              {createdInfo.devVerificationUrl && (
                <div className="rounded-xl border border-[#1274C0]/25 bg-[#EFF5FE] p-3 text-left text-xs">
                  <p className="font-semibold text-[#002060]">
                    Local Mail Preview Link
                  </p>
                  <Link
                    href={createdInfo.devVerificationUrl}
                    className="mt-1 inline-block break-all font-bold text-[#1274C0] underline"
                  >
                    Verify Email Now
                  </Link>
                </div>
              )}
              <Link
                href="/admin/login"
                className="btn-orange-primary inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl text-xs font-bold text-white"
              >
                <span>Go to Sign In</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-5">
                <h1 className="font-display text-2xl font-extrabold text-[#002060]">
                  Create Staff Account
                </h1>
                <p className="mt-1 text-xs text-[#4C6285]">
                  Register with your email and verify your inbox. A Super Admin
                  can assign module permissions after verification.
                </p>
              </div>

              {error && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#002060]">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#4C6285]" />
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="h-10 w-full rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] pl-9 pr-3 text-sm text-[#002060] focus:border-[#1274C0] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#002060]">
                    Work Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#4C6285]" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@stackearn.com"
                      className="h-10 w-full rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] pl-9 pr-3 text-sm text-[#002060] focus:border-[#1274C0] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#002060]">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#4C6285]" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 8 strong characters"
                      className="h-10 w-full rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] pl-9 pr-10 text-sm text-[#002060] focus:border-[#1274C0] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-2.5 text-[#4C6285] hover:text-[#002060]"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-orange-primary inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-60"
                >
                  <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="mt-5 flex items-center justify-between border-t border-[#EFF5FE] pt-4 text-xs text-[#4C6285]">
                <Link
                  href="/admin/login"
                  className="font-semibold text-[#1274C0] hover:underline"
                >
                  Already have an account? Sign In
                </Link>
                <Link href="/" className="font-semibold text-[#4C6285] hover:underline">
                  Website
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

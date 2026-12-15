'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';

export default function AdminLoginPage() {
  const router = useRouter();
  const { user, loading, loginWithCredentials, bootstrapSuperAdmin } =
    useAdminAuth();

  const [needsBootstrap, setNeedsBootstrap] = useState<boolean | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loading && user) {
      router.replace('/admin/dashboard');
    }
  }, [loading, user, router]);

  useEffect(() => {
    let active = true;
    fetch('/api/v1/auth/bootstrap-status', { cache: 'no-store' })
      .then((r) => r.json())
      .then((json: { success?: boolean; data?: { needsBootstrap?: boolean } }) => {
        if (active) {
          setNeedsBootstrap(Boolean(json?.data?.needsBootstrap));
        }
      })
      .catch(() => {
        if (active) setNeedsBootstrap(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const res = needsBootstrap
      ? await bootstrapSuperAdmin({ name, email, password })
      : await loginWithCredentials(email, password);

    setSubmitting(false);
    if (res.ok) {
      router.replace('/admin/dashboard');
    } else {
      setError(res.error || 'Authentication failed.');
    }
  };

  return (
    <div className="atmospheric-bg flex min-h-screen flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 text-center">
          <Link href="/" className="inline-flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/aistudio/stackearn-logo.png"
              alt="StackEarn IT Solutions"
              className="h-11 w-auto object-contain"
            />
          </Link>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
            Website CMS, CRM & Admin Platform
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-7 shadow-xl">
          {needsBootstrap ? (
            <div className="mb-5 rounded-xl border border-[#1274C0]/25 bg-[#EFF5FE] p-4">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1274C0]" />
                <div>
                  <p className="text-xs font-bold text-[#002060]">
                    First-Run Super Admin Setup
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4C6285]">
                    No admin account exists yet. Create your initial Super Admin
                    account below to unlock the StackEarn CMS & Leads CRM.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="mb-5">
              <h1 className="font-display text-2xl font-extrabold text-[#002060]">
                Admin Sign In
              </h1>
              <p className="mt-1 text-xs text-[#4C6285]">
                Enter your StackEarn administrator credentials to manage website
                content and enquiries.
              </p>
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {needsBootstrap && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#002060]">
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#4C6285]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Bhim Singh Saini"
                    className="h-10 w-full rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] pl-9 pr-3 text-sm text-[#002060] focus:border-[#1274C0] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#002060]">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#4C6285]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@stackearn.com"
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
                  minLength={needsBootstrap ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    needsBootstrap ? 'Minimum 8 strong characters' : '••••••••'
                  }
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
              disabled={submitting || needsBootstrap === null}
              className="btn-orange-primary inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold text-white transition-all disabled:opacity-60"
            >
              <span>
                {submitting
                  ? 'Authenticating...'
                  : needsBootstrap
                    ? 'Create Super Admin & Enter Dashboard'
                    : 'Sign In to Admin Panel'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between border-t border-[#EFF5FE] pt-4 text-xs text-[#4C6285]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1274C0]" />
              RBAC & Audit Protected
            </span>
            <Link href="/" className="font-semibold text-[#1274C0] hover:underline">
              Back to Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

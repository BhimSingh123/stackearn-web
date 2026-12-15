'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { BUDGET_OPTIONS, SERVICES } from '@/lib/stackearn-data';

const PREFERRED_CONTACT_OPTIONS = [
  'Email',
  'Phone Call',
  'WhatsApp',
  'Video Consultation',
];

export default function HireConsultationForm() {
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState('');
  const [budget, setBudget] = useState('');
  const [preferredContact, setPreferredContact] = useState('Email');
  const [requirements, setRequirements] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');

  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaImageUrl, setCaptchaImageUrl] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    referenceId: string;
    submittedAt: string;
  } | null>(null);

  const loadCaptcha = useCallback(async () => {
    setCaptchaLoading(true);
    try {
      const res = await fetch('/api/captcha', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load verification challenge');
      const data = (await res.json()) as {
        token: string;
        imageUrl: string;
      };
      setCaptchaToken(data.token);
      setCaptchaImageUrl(data.imageUrl);
      setCaptchaInput('');
    } catch {
      setErrorMsg('Unable to initialize anti-spam verification. Please retry.');
    } finally {
      setCaptchaLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/captcha', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load verification challenge');
        return res.json() as Promise<{ token: string; imageUrl: string }>;
      })
      .then((data) => {
        if (cancelled) return;
        setCaptchaToken(data.token);
        setCaptchaImageUrl(data.imageUrl);
        setCaptchaLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setErrorMsg('Unable to initialize anti-spam verification. Please retry.');
        setCaptchaLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid business email address.');
      return;
    }
    if (phone.replace(/[^0-9]/g, '').length < 7) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (!service) {
      setErrorMsg('Please select the service required.');
      return;
    }
    if (requirements.trim().length < 10) {
      setErrorMsg(
        'Please describe your project requirements (at least 10 characters).'
      );
      return;
    }
    if (!captchaInput.trim() || !captchaToken) {
      setErrorMsg('Please enter the security verification code.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('submissionType', 'hire-consultation');
      formData.append('fullName', fullName.trim());
      formData.append('companyName', companyName.trim());
      formData.append('email', email.trim());
      formData.append('phone', phone.trim());
      formData.append('service', service);
      formData.append('budget', budget || 'To be confirmed after scope analysis');
      formData.append('preferredContact', preferredContact);
      formData.append('requirements', requirements.trim());
      formData.append('captchaToken', captchaToken);
      formData.append('captchaInput', captchaInput.trim());

      const res = await fetch('/api/enquiries', {
        method: 'POST',
        body: formData,
      });

      const payload = (await res.json()) as {
        success?: boolean;
        referenceId?: string;
        submittedAt?: string;
        error?: string;
      };

      if (!res.ok || !payload.success || !payload.referenceId) {
        setErrorMsg(payload.error ?? 'Consultation request could not be verified.');
        await loadCaptcha();
        return;
      }

      setReceipt({
        referenceId: payload.referenceId,
        submittedAt: payload.submittedAt ?? new Date().toISOString(),
      });
    } catch {
      setErrorMsg(
        'Network error submitting your request. Please try again or email sales@stackearn.com.'
      );
      await loadCaptcha();
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setReceipt(null);
    setFullName('');
    setCompanyName('');
    setEmail('');
    setPhone('');
    setService('');
    setBudget('');
    setPreferredContact('Email');
    setRequirements('');
    setErrorMsg(null);
    void loadCaptcha();
  };

  const inputClassName =
    'w-full rounded-lg border border-[#D4E2F4] bg-[#F7FAFF] px-4 py-3 text-sm text-[#002060] placeholder:text-[#6E84A3] transition-colors focus:border-[#1274C0] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1274C0]';

  return (
    <div className="glass-card-elevated rounded-xl p-7 sm:p-10">
      <div className="mb-8 text-center">
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#002060] sm:text-3xl">
          Hire StackEarn /{' '}
          <span className="text-[#1274C0]">Project Consultation</span>
        </h2>
        <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-[#4C6285]">
          Share your project scope, target platform, and preferred contact method.
          Availability, timeline, and pricing are confirmed after requirement analysis.
        </p>
      </div>

      {receipt ? (
        <div className="rounded-xl border border-[#1274C0]/30 bg-[#F2F7FE] p-8 text-center">
          <div className="glow-tile mx-auto flex h-14 w-14 items-center justify-center rounded-xl text-white">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h3 className="mt-5 font-display text-2xl font-bold text-[#002060]">
            Consultation Request Logged
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#4C6285]">
            Thank you,{' '}
            <span className="font-semibold text-[#002060]">{fullName}</span>.
            StackEarn IT Solutions has recorded your hiring consultation request
            and will follow up via{' '}
            <span className="font-semibold text-[#FF6C00]">
              {preferredContact}
            </span>{' '}
            or <span className="font-semibold text-[#1274C0]">{email}</span>.
          </p>
          <div className="mx-auto mt-6 inline-flex flex-wrap items-center justify-center gap-3 rounded-lg border border-[#DCE7F5] bg-white px-5 py-3 text-xs">
            <span className="text-[#4C6285]">Reference ID:</span>
            <span className="font-mono font-semibold text-[#002060]">
              {receipt.referenceId}
            </span>
          </div>
          <div className="mt-7">
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center justify-center rounded-lg border border-[#DCE7F5] bg-white px-5 py-2.5 text-sm font-semibold text-[#002060] transition-colors hover:border-[#1274C0] hover:text-[#1274C0]"
            >
              Submit Another Consultation
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="hire-full-name"
                className="mb-1.5 block text-xs font-semibold text-[#002060]"
              >
                Full Name*
              </label>
              <input
                id="hire-full-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter Your Full Name"
                className={inputClassName}
              />
            </div>

            <div>
              <label
                htmlFor="hire-company-name"
                className="mb-1.5 block text-xs font-semibold text-[#002060]"
              >
                Company Name
              </label>
              <input
                id="hire-company-name"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Company / Organization Name (Optional)"
                className={inputClassName}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="hire-email"
                className="mb-1.5 block text-xs font-semibold text-[#002060]"
              >
                Email*
              </label>
              <input
                id="hire-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className={inputClassName}
              />
            </div>

            <div>
              <label
                htmlFor="hire-phone"
                className="mb-1.5 block text-xs font-semibold text-[#002060]"
              >
                Phone*
              </label>
              <input
                id="hire-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className={inputClassName}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div>
              <label
                htmlFor="hire-service"
                className="mb-1.5 block text-xs font-semibold text-[#002060]"
              >
                Service Required*
              </label>
              <select
                id="hire-service"
                required
                value={service}
                onChange={(e) => setService(e.target.value)}
                className={inputClassName}
              >
                <option value="" className="bg-white text-[#4C6285]">
                  Select Service Required
                </option>
                {SERVICES.map((s) => (
                  <option
                    key={s.slug}
                    value={s.title}
                    className="bg-white text-[#002060]"
                  >
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="hire-budget"
                className="mb-1.5 block text-xs font-semibold text-[#002060]"
              >
                Project Budget
              </label>
              <select
                id="hire-budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className={inputClassName}
              >
                <option value="" className="bg-white text-[#4C6285]">
                  Discuss After Scope Analysis
                </option>
                {BUDGET_OPTIONS.map((opt) => (
                  <option
                    key={opt}
                    value={opt}
                    className="bg-white text-[#002060]"
                  >
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="hire-preferred-contact"
                className="mb-1.5 block text-xs font-semibold text-[#002060]"
              >
                Preferred Contact Method
              </label>
              <select
                id="hire-preferred-contact"
                value={preferredContact}
                onChange={(e) => setPreferredContact(e.target.value)}
                className={inputClassName}
              >
                {PREFERRED_CONTACT_OPTIONS.map((method) => (
                  <option
                    key={method}
                    value={method}
                    className="bg-white text-[#002060]"
                  >
                    {method}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="hire-description"
              className="mb-1.5 block text-xs font-semibold text-[#002060]"
            >
              Project Description*
            </label>
            <textarea
              id="hire-description"
              rows={4}
              required
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="Outline your project goals, features, platform expectations, or engagement type..."
              className={inputClassName}
            />
          </div>

          <div>
            <label
              htmlFor="hire-captcha"
              className="mb-1.5 block text-xs font-semibold text-[#002060]"
            >
              Security Verification*
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
              <div className="relative flex-1">
                <input
                  id="hire-captcha"
                  type="text"
                  required
                  autoComplete="off"
                  maxLength={5}
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                  placeholder="Enter Captcha code*"
                  className="h-full w-full rounded-lg border border-[#D4E2F4] bg-[#F7FAFF] px-4 py-3 text-sm uppercase tracking-widest text-[#002060] placeholder:normal-case placeholder:tracking-normal placeholder:text-[#6E84A3] transition-colors focus:border-[#1274C0] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1274C0]"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="flex h-[46px] w-[134px] items-center justify-center overflow-hidden rounded-lg border border-[#1274C0]/40 bg-[#1274C0]">
                  {captchaLoading || !captchaImageUrl ? (
                    <Loader2 className="h-5 w-5 animate-spin text-white" />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={captchaImageUrl}
                      alt="Security verification code"
                      className="h-full w-full object-cover select-none"
                    />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void loadCaptcha()}
                  aria-label="Refresh verification code"
                  className="flex h-[46px] w-[46px] items-center justify-center rounded-lg border border-[#D4E2F4] bg-[#F7FAFF] text-[#4C6285] transition-colors hover:border-[#1274C0] hover:text-[#002060]"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#4C6285]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#1274C0]" />
            <span>
              Protected by server-side validation and single-use cryptographic
              anti-spam verification.
            </span>
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700"
            >
              {errorMsg}
            </p>
          )}

          <div className="flex justify-center pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-w-[220px] items-center justify-center gap-2 rounded-lg btn-orange-primary px-8 py-3.5 text-sm font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Submitting Request...</span>
                </>
              ) : (
                <span>Submit Consultation Request</span>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

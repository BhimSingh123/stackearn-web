'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  BUDGET_OPTIONS,
  COUNTRY_OPTIONS,
  SERVICES,
} from '@/lib/stackearn-data';

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXT_REGEX = /\.(pdf|doc|docx|zip|png|jpe?g)$/i;

interface QuoteFormProps {
  headingPrefix?: string;
  headingHighlight?: string;
  subtitle?: string;
  defaultService?: string;
  compact?: boolean;
}

export default function QuoteForm({
  headingPrefix = 'Request A',
  headingHighlight = 'Quote',
  subtitle = "Ready to bring your project to life? Tell us what you need and we'll get back with a tailored proposal.",
  defaultService = '',
  compact = false,
}: QuoteFormProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(defaultService);
  const [budget, setBudget] = useState('');
  const [country, setCountry] = useState('');
  const [requirements, setRequirements] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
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

  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    if (!ALLOWED_EXT_REGEX.test(file.name)) {
      setErrorMsg(
        'Unsupported file type. Please attach PDF, DOC, DOCX, ZIP, PNG, or JPG.'
      );
      e.target.value = '';
      setSelectedFile(null);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg('File exceeds the 10MB limit. Please choose a smaller file.');
      e.target.value = '';
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (phone.replace(/[^0-9]/g, '').length < 7) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid business email address.');
      return;
    }
    if (requirements.trim().length < 10) {
      setErrorMsg(
        'Please describe your project details (at least 10 characters).'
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
      formData.append('fullName', fullName.trim());
      formData.append('phone', phone.trim());
      formData.append('email', email.trim());
      formData.append('service', service);
      formData.append('budget', budget);
      formData.append('country', country);
      formData.append('requirements', requirements.trim());
      formData.append('captchaToken', captchaToken);
      formData.append('captchaInput', captchaInput.trim());
      if (selectedFile) {
        formData.append('attachment', selectedFile);
      }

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
        setErrorMsg(payload.error ?? 'Submission could not be verified.');
        await loadCaptcha();
        return;
      }

      setReceipt({
        referenceId: payload.referenceId,
        submittedAt: payload.submittedAt ?? new Date().toISOString(),
      });
    } catch {
      setErrorMsg('Network error submitting enquiry. Please try again.');
      await loadCaptcha();
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewEnquiry = () => {
    setReceipt(null);
    setFullName('');
    setPhone('');
    setEmail('');
    setService(defaultService);
    setBudget('');
    setCountry('');
    setRequirements('');
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setErrorMsg(null);
    void loadCaptcha();
  };

  return (
    <div
      className={`glass-card-elevated rounded-xl ${
        compact ? 'p-6 sm:p-8' : 'p-7 sm:p-10 md:p-12'
      }`}
    >
      <div
        className={`${
          compact ? 'mb-7 text-left' : 'mx-auto mb-9 max-w-2xl text-center'
        }`}
      >
        <h2
          className={`font-display font-extrabold tracking-tight text-white ${
            compact
              ? 'text-2xl sm:text-3xl'
              : 'text-[clamp(1.85rem,3vw,2.65rem)]'
          }`}
        >
          {headingPrefix}{' '}
          <span className="text-[#00C8F0]">{headingHighlight}</span>
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#AAB8CC] sm:text-base">
          {subtitle}
        </p>
      </div>

      {receipt ? (
        <div className="rounded-xl border border-[#00C8F0]/35 bg-[#050816]/80 p-8 text-center">
          <div className="glow-tile mx-auto flex h-14 w-14 items-center justify-center rounded-xl text-white">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h3 className="mt-5 font-display text-2xl font-bold text-white">
            Enquiry Confirmed
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#AAB8CC]">
            Thank you, <span className="font-semibold text-white">{fullName}</span>.
            Our team at StackEarn IT Solutions has received your enquiry and will
            follow up at{' '}
            <span className="font-semibold text-[#00C8F0]">{email}</span>.
          </p>
          <div className="mx-auto mt-6 inline-flex flex-wrap items-center justify-center gap-4 rounded-lg border border-[#1B2B43] bg-[#0B1428] px-5 py-3 text-xs">
            <span className="text-[#AAB8CC]">Reference ID:</span>
            <span className="font-mono font-semibold text-white">
              {receipt.referenceId}
            </span>
          </div>
          <div className="mt-7">
            <button
              type="button"
              onClick={handleNewEnquiry}
              className="inline-flex items-center justify-center rounded-lg border border-[#1B2B43] bg-[#0B1428] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#00C8F0]"
            >
              Submit Another Request
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          {/* Row 1: Full Name & Phone Number */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="quote-full-name"
                className="mb-1.5 block text-xs font-semibold text-[#AAB8CC]"
              >
                Full Name*
              </label>
              <input
                id="quote-full-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter Your Full Name"
                className="w-full rounded-lg border border-[#1B2B43] bg-[#050816]/75 px-4 py-3 text-sm text-white placeholder:text-[#AAB8CC]/60 transition-colors focus:border-[#00C8F0] focus:outline-none focus:ring-1 focus:ring-[#00C8F0]"
              />
            </div>

            <div>
              <label
                htmlFor="quote-phone"
                className="mb-1.5 block text-xs font-semibold text-[#AAB8CC]"
              >
                Phone Number*
              </label>
              <input
                id="quote-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter Phone Number*"
                className="w-full rounded-lg border border-[#1B2B43] bg-[#050816]/75 px-4 py-3 text-sm text-white placeholder:text-[#AAB8CC]/60 transition-colors focus:border-[#00C8F0] focus:outline-none focus:ring-1 focus:ring-[#00C8F0]"
              />
            </div>
          </div>

          {/* Row 2: Business Email & Service Required */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="quote-email"
                className="mb-1.5 block text-xs font-semibold text-[#AAB8CC]"
              >
                Business Email*
              </label>
              <input
                id="quote-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter Email Address*"
                className="w-full rounded-lg border border-[#1B2B43] bg-[#050816]/75 px-4 py-3 text-sm text-white placeholder:text-[#AAB8CC]/60 transition-colors focus:border-[#00C8F0] focus:outline-none focus:ring-1 focus:ring-[#00C8F0]"
              />
            </div>

            <div>
              <label
                htmlFor="quote-service"
                className="mb-1.5 block text-xs font-semibold text-[#AAB8CC]"
              >
                Service Required
              </label>
              <select
                id="quote-service"
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full rounded-lg border border-[#1B2B43] bg-[#050816]/75 px-4 py-3 text-sm text-white transition-colors focus:border-[#00C8F0] focus:outline-none focus:ring-1 focus:ring-[#00C8F0]"
              >
                <option value="" className="bg-[#080E20] text-[#AAB8CC]">
                  Select Service Required
                </option>
                {SERVICES.map((s) => (
                  <option
                    key={s.slug}
                    value={s.title}
                    className="bg-[#080E20] text-white"
                  >
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 3: Estimated Budget & Country */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="quote-budget"
                className="mb-1.5 block text-xs font-semibold text-[#AAB8CC]"
              >
                Estimated Budget
              </label>
              <select
                id="quote-budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full rounded-lg border border-[#1B2B43] bg-[#050816]/75 px-4 py-3 text-sm text-white transition-colors focus:border-[#00C8F0] focus:outline-none focus:ring-1 focus:ring-[#00C8F0]"
              >
                <option value="" className="bg-[#080E20] text-[#AAB8CC]">
                  Select Budget (INR / USD)
                </option>
                {BUDGET_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#080E20] text-white">
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="quote-country"
                className="mb-1.5 block text-xs font-semibold text-[#AAB8CC]"
              >
                Country
              </label>
              <select
                id="quote-country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded-lg border border-[#1B2B43] bg-[#050816]/75 px-4 py-3 text-sm text-white transition-colors focus:border-[#00C8F0] focus:outline-none focus:ring-1 focus:ring-[#00C8F0]"
              >
                <option value="" className="bg-[#080E20] text-[#AAB8CC]">
                  Select Country
                </option>
                {COUNTRY_OPTIONS.map((c) => (
                  <option key={c} value={c} className="bg-[#080E20] text-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 4: Attachment */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-[#AAB8CC]">
              Attach Project Brief / Reference File (Optional)
            </span>
            <div className="flex items-center gap-3 rounded-lg border border-[#1B2B43] bg-[#050816]/75 px-3 py-2">
              <label
                htmlFor="quote-attachment"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-gradient-to-r from-[#0866D5] to-[#00C8F0] px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 shrink-0"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Choose file</span>
              </label>
              <input
                ref={fileInputRef}
                id="quote-attachment"
                type="file"
                accept=".pdf,.doc,.docx,.zip,.png,.jpg,.jpeg"
                onChange={handleFileChange}
                className="sr-only"
              />
              <span className="truncate text-xs text-[#AAB8CC]">
                {selectedFile
                  ? `${selectedFile.name} (${Math.max(
                      1,
                      Math.round(selectedFile.size / 1024)
                    )} KB)`
                  : 'No file chosen · PDF, DOCX, ZIP, PNG, JPG (max 10MB)'}
              </span>
            </div>
          </div>

          {/* Row 5: Project Details */}
          <div>
            <label
              htmlFor="quote-requirements"
              className="mb-1.5 block text-xs font-semibold text-[#AAB8CC]"
            >
              Project Details*
            </label>
            <textarea
              id="quote-requirements"
              rows={4}
              required
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="Describe your website, mobile app, software, or marketing requirements"
              className="w-full rounded-lg border border-[#1B2B43] bg-[#050816]/75 px-4 py-3 text-sm text-white placeholder:text-[#AAB8CC]/60 transition-colors focus:border-[#00C8F0] focus:outline-none focus:ring-1 focus:ring-[#00C8F0]"
            />
          </div>

          {/* Row 6: Dynamic Server-Verified CAPTCHA */}
          <div>
            <label
              htmlFor="quote-captcha"
              className="mb-1.5 block text-xs font-semibold text-[#AAB8CC]"
            >
              Security Verification*
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
              <div className="relative flex-1">
                <input
                  id="quote-captcha"
                  type="text"
                  required
                  autoComplete="off"
                  maxLength={5}
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                  placeholder="Enter Captcha code*"
                  className="h-full w-full rounded-lg border border-[#1B2B43] bg-[#050816]/75 px-4 py-3 text-sm uppercase tracking-widest text-white placeholder:normal-case placeholder:tracking-normal placeholder:text-[#AAB8CC]/60 transition-colors focus:border-[#00C8F0] focus:outline-none focus:ring-1 focus:ring-[#00C8F0]"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="flex h-[46px] w-[134px] items-center justify-center overflow-hidden rounded-lg border border-[#0866D5]/60 bg-[#0866D5]">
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
                  title="Refresh verification code"
                  className="flex h-[46px] w-[46px] items-center justify-center rounded-lg border border-[#1B2B43] bg-[#050816]/75 text-[#AAB8CC] transition-colors hover:border-[#00C8F0] hover:text-white"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#AAB8CC]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#00C8F0]" />
            <span>
              Protected by server-side validation, file checks, and cryptographic
              anti-spam verification.
            </span>
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="rounded-lg border border-red-500/45 bg-red-950/50 px-4 py-2.5 text-sm text-red-200"
            >
              {errorMsg}
            </p>
          )}

          <div className="flex justify-center pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-w-[200px] items-center justify-center gap-2 rounded-lg btn-glow-primary px-8 py-3.5 text-sm font-semibold text-white transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C8F0]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Submitting Request...</span>
                </>
              ) : (
                <span>Submit Your Request</span>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

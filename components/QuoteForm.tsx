'use client';

import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  BUDGET_OPTIONS,
  COUNTRY_OPTIONS,
  SERVICES,
} from '@/lib/stackearn-data';
import {
  HumanVerificationField,
  useHumanVerification,
} from './HumanVerificationField';
import { submitPublicLeadRequest } from '@/lib/submit-lead-client';

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXT_REGEX = /\.(pdf|doc|docx|zip|png|jpe?g)$/i;

interface QuoteFormProps {
  headingPrefix?: string;
  headingHighlight?: string;
  subtitle?: string;
  defaultService?: string;
  leadSource?: string;
  compact?: boolean;
}

export default function QuoteForm({
  headingPrefix = 'Request A',
  headingHighlight = 'Quote',
  subtitle = "Ready to bring your project to life? Tell us what you need and we'll get back with a tailored proposal.",
  defaultService = '',
  leadSource,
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

  const [resolvedFormKey] = useState<string>(() => {
    if (leadSource) return leadSource;
    if (typeof window !== 'undefined') {
      const p = window.location.pathname || '';
      if (p.includes('contact')) return 'contact-us';
      if (p.includes('website-development')) return 'website-development';
    }
    return 'get-a-quote';
  });

  const verification = useHumanVerification(resolvedFormKey);
  const serviceOptions = verification.dynamicServices ?? SERVICES.map((s) => s.title);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    referenceId: string;
    submittedAt: string;
    message?: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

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
    const verifyErr = verification.validateBeforeSubmit();
    if (verifyErr) {
      setErrorMsg(verifyErr);
      return;
    }

    setSubmitting(true);
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const pathName = window.location.pathname || '/';
      const resolvedSource =
        leadSource ||
        (pathName.includes('contact')
          ? 'contact-us'
          : pathName.includes('website-development')
            ? 'website-development'
            : 'get-a-quote');

      const payload = await submitPublicLeadRequest(
        {
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          service,
          budget,
          country,
          requirements: requirements.trim(),
          leadSource: resolvedSource,
          landingPageUrl: pathName,
          utmSource: searchParams.get('utm_source') || '',
          utmMedium: searchParams.get('utm_medium') || '',
          utmCampaign: searchParams.get('utm_campaign') || '',
          gclid: searchParams.get('gclid') || '',
          captchaToken: verification.captchaToken,
          captchaInput: verification.captchaInput.trim(),
          turnstileToken: verification.turnstileToken,
        },
        selectedFile
      );

      if (!payload.ok || !payload.referenceId) {
        setErrorMsg(payload.error ?? 'Submission could not be verified.');
        await verification.reset();
        return;
      }

      setReceipt({
        referenceId: payload.referenceId,
        submittedAt: payload.submittedAt ?? new Date().toISOString(),
        message: payload.message,
      });
    } catch {
      setErrorMsg('Unable to submit enquiry right now. Please try again.');
      await verification.reset();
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
    void verification.reset();
  };

  const inputClassName =
    'w-full rounded-lg border border-[#D4E2F4] bg-[#F7FAFF] px-4 py-3 text-sm text-[#002060] placeholder:text-[#6E84A3] transition-colors focus:border-[#1274C0] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1274C0]';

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
          className={`font-display font-extrabold tracking-tight text-[#002060] ${
            compact
              ? 'text-2xl sm:text-3xl'
              : 'text-[clamp(1.85rem,3vw,2.65rem)]'
          }`}
        >
          {headingPrefix}{' '}
          <span className="text-[#1274C0]">{headingHighlight}</span>
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#4C6285] sm:text-base">
          {subtitle}
        </p>
      </div>

      {!verification.formEnabled ? (
        <div className="rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] p-8 text-center">
          <h3 className="font-display text-xl font-bold text-[#002060]">
            Enquiry Form Temporarily Paused
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#4C6285]">
            This online form is currently paused by the administrator. Please
            reach StackEarn IT Solutions directly at{' '}
            <a
              href="mailto:sales@stackearn.com"
              className="font-semibold text-[#1274C0] underline"
            >
              sales@stackearn.com
            </a>{' '}
            or on WhatsApp.
          </p>
        </div>
      ) : receipt ? (
        <div className="rounded-xl border border-[#1274C0]/30 bg-[#F2F7FE] p-8 text-center">
          <div className="glow-tile mx-auto flex h-14 w-14 items-center justify-center rounded-xl text-white">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h3 className="mt-5 font-display text-2xl font-bold text-[#002060]">
            Enquiry Confirmed
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#4C6285]">
            {receipt.message || verification.formSuccessMessage || (
              <>
                Thank you,{' '}
                <span className="font-semibold text-[#002060]">{fullName}</span>.
                Our team at StackEarn IT Solutions has received your enquiry and
                will follow up at{' '}
                <span className="font-semibold text-[#1274C0]">{email}</span>.
              </>
            )}
          </p>
          <div className="mx-auto mt-6 inline-flex flex-wrap items-center justify-center gap-4 rounded-lg border border-[#DCE7F5] bg-white px-5 py-3 text-xs">
            <span className="text-[#4C6285]">Reference ID:</span>
            <span className="font-mono font-semibold text-[#002060]">
              {receipt.referenceId}
            </span>
          </div>
          <div className="mt-7">
            <button
              type="button"
              onClick={handleNewEnquiry}
              className="inline-flex items-center justify-center rounded-lg border border-[#DCE7F5] bg-white px-5 py-2.5 text-sm font-semibold text-[#002060] transition-colors hover:border-[#1274C0] hover:text-[#1274C0]"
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
                className="mb-1.5 block text-xs font-semibold text-[#002060]"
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
                className={inputClassName}
              />
            </div>

            <div>
              <label
                htmlFor="quote-phone"
                className="mb-1.5 block text-xs font-semibold text-[#002060]"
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
                className={inputClassName}
              />
            </div>
          </div>

          {/* Row 2: Business Email & Service Required */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="quote-email"
                className="mb-1.5 block text-xs font-semibold text-[#002060]"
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
                className={inputClassName}
              />
            </div>

            <div>
              <label
                htmlFor="quote-service"
                className="mb-1.5 block text-xs font-semibold text-[#002060]"
              >
                Service Required
              </label>
              <select
                id="quote-service"
                value={service}
                onChange={(e) => setService(e.target.value)}
                className={inputClassName}
              >
                <option value="" className="bg-white text-[#4C6285]">
                  Select Service Required
                </option>
                {serviceOptions.map((title) => (
                  <option
                    key={title}
                    value={title}
                    className="bg-white text-[#002060]"
                  >
                    {title}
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
                className="mb-1.5 block text-xs font-semibold text-[#002060]"
              >
                Estimated Budget
              </label>
              <select
                id="quote-budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className={inputClassName}
              >
                <option value="" className="bg-white text-[#4C6285]">
                  Select Budget (INR / USD)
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
                htmlFor="quote-country"
                className="mb-1.5 block text-xs font-semibold text-[#002060]"
              >
                Country
              </label>
              <select
                id="quote-country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className={inputClassName}
              >
                <option value="" className="bg-white text-[#4C6285]">
                  Select Country
                </option>
                {COUNTRY_OPTIONS.map((c) => (
                  <option
                    key={c}
                    value={c}
                    className="bg-white text-[#002060]"
                  >
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 4: Attachment */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-[#002060]">
              Attach Project Brief / Reference File (Optional)
            </span>
            <div className="flex items-center gap-3 rounded-lg border border-[#D4E2F4] bg-[#F7FAFF] px-3 py-2">
              <label
                htmlFor="quote-attachment"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#1274C0] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0D5FA1] shrink-0"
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
              <span className="truncate text-xs text-[#4C6285]">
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
              className="mb-1.5 block text-xs font-semibold text-[#002060]"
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
              className={inputClassName}
            />
          </div>

          {/* Row 6: Dynamic Server-Verified CAPTCHA or Turnstile */}
          <HumanVerificationField idPrefix="quote" state={verification} />

          <div className="flex items-center gap-2 text-xs text-[#4C6285]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#1274C0]" />
            <span>
              Protected by server-side validation, file checks, and cryptographic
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
              className="inline-flex min-w-[200px] items-center justify-center gap-2 rounded-lg btn-orange-primary px-8 py-3.5 text-sm font-semibold text-white transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6C00]"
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

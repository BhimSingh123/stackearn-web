'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Headphones,
  MessageCircle,
  Rocket,
  ShieldCheck,
  Users,
  X,
  Zap,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { COMPANY_INFO } from '@/lib/stackearn-data';

let dismissedDuringVisit = false;

const OFFER_HIGHLIGHTS = [
  'Professional Design',
  'Mobile Responsive',
  'Basic SEO Setup',
  'Quick Delivery',
];

const TRUST_STRIP = [
  {
    icon: Zap,
    title: 'Quick Setup',
    subtitle: 'Launch in 5–7 Days',
  },
  {
    icon: ShieldCheck,
    title: 'Secure & Reliable',
    subtitle: 'Fast, Safe & Scalable',
  },
  {
    icon: Headphones,
    title: 'Expert Support',
    subtitle: 'Dedicated Assistance',
  },
  {
    icon: Users,
    title: 'Trusted by Businesses',
    subtitle: 'Across Industries',
  },
];

interface DynamicPopupState {
  enabled: boolean;
  badgeText: string;
  headline: string;
  priceHighlight: string;
  description: string;
  highlights: string[];
  primaryCtaText: string;
  primaryCtaUrl: string;
  whatsappCtaText: string;
  whatsappUrl: string;
  delayMs: number;
}

export default function PromoOfferModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [popupCfg, setPopupCfg] = useState<DynamicPopupState | null>(null);

  useEffect(() => {
    if (dismissedDuringVisit) return;
    let cancelled = false;
    let timerId: number | undefined;

    fetch('/api/v1/public-bundle', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (cancelled) return;
        const cfg = res?.data?.popup as DynamicPopupState | undefined;
        if (cfg && cfg.enabled === false) return;
        if (cfg) setPopupCfg(cfg);
        timerId = window.setTimeout(() => {
          if (!cancelled) setIsOpen(true);
        }, cfg?.delayMs ?? 350);
      })
      .catch(() => {
        timerId = window.setTimeout(() => {
          if (!cancelled) setIsOpen(true);
        }, 350);
      });

    return () => {
      cancelled = true;
      if (timerId) window.clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dismissedDuringVisit = true;
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  function closeModal() {
    dismissedDuringVisit = true;
    setIsOpen(false);
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="promo-offer-heading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          onClick={closeModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#002060]/55 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-[920px] overflow-y-auto rounded-[24px] border border-[#DCE7F5] bg-gradient-to-br from-[#FFFFFF] via-[#F9FBFF] to-[#EEF5FE] p-5 shadow-[0_28px_80px_rgba(0,20,60,0.38)] sm:p-8"
          >
            {/* Subtle Background Curves Matching Reference */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-14 top-16 h-64 w-64 rounded-full bg-[#1274C0]/12 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-10 right-6 h-32 w-48 rounded-tl-[100px] bg-[#FF6C00]/14 blur-xl"
            />

            {/* Header Row: Brand Logo + Close */}
            <div className="relative z-10 flex items-center justify-between gap-4">
              <BrandLogo variant="header" surface="light" />
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close promotional offer"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#DCE7F5] bg-white text-[#002060] shadow-xs transition-colors hover:border-[#1274C0] hover:bg-[#EFF5FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1274C0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Main 2-Column Content */}
            <div className="relative z-10 mt-5 grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-7">
              {/* Left Offer Copy & CTA */}
              <div className="flex flex-col gap-4 lg:col-span-7">
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#FAD8BE] bg-[#FFF1E6] px-3.5 py-1.5 text-xs font-extrabold text-[#FF6C00]">
                  <Rocket className="h-3.5 w-3.5 shrink-0" />
                  <span>{popupCfg?.badgeText || 'Special Offer for Businesses'}</span>
                </div>

                <h2
                  id="promo-offer-heading"
                  className="font-display text-[clamp(1.75rem,3.4vw,2.65rem)] font-extrabold leading-[1.12] tracking-tight text-[#002060]"
                >
                  {popupCfg?.headline || 'Create Your Website Today!'}
                </h2>

                <p className="max-w-lg text-sm leading-relaxed text-[#385073] sm:text-base">
                  {popupCfg?.description ||
                    'Get a professional, responsive and SEO-friendly business website for your brand, startup or company.'}
                </p>

                {/* Price + Feature Box */}
                <div className="grid grid-cols-1 items-center gap-4 rounded-2xl border border-[#F5DFCD] bg-gradient-to-r from-[#FFF5EC] via-[#FFF9F4] to-[#FFFFFF] p-4 shadow-xs sm:grid-cols-12 sm:p-5">
                  <div className="sm:col-span-5 sm:border-r sm:border-[#EED7C2] sm:pr-4">
                    <div className="text-xs font-extrabold text-[#002060] sm:text-sm">
                      Starting From
                    </div>
                    <div className="mt-0.5 font-display text-3xl font-extrabold tracking-tight text-[#FF6C00] tabular-nums sm:text-[2.2rem] sm:leading-none">
                      {popupCfg?.priceHighlight || '₹9,950'}
                    </div>
                  </div>

                  <ul className="grid grid-cols-1 gap-2 sm:col-span-7 sm:pl-1">
                    {(popupCfg?.highlights?.length
                      ? popupCfg.highlights
                      : OFFER_HIGHLIGHTS
                    ).map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs font-bold text-[#002060] sm:text-sm"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF6C00]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={
                      popupCfg?.primaryCtaUrl ||
                      '/website-development#quote-section'
                    }
                    onClick={closeModal}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl btn-orange-primary px-6 py-3 text-sm font-bold text-white transition-all whitespace-nowrap shrink-0"
                  >
                    <span>{popupCfg?.primaryCtaText || 'Get Started Now'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <a
                    href={popupCfg?.whatsappUrl || COMPANY_INFO.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#8DAED9] bg-white px-5 py-3 text-sm font-bold text-[#002060] transition-colors hover:border-[#1274C0] hover:bg-[#EFF6FE] whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" />
                    <span>{popupCfg?.whatsappCtaText || 'Chat on WhatsApp'}</span>
                  </a>
                </div>
              </div>

              {/* Right Laptop + Mobile Mockup Showcase */}
              <div className="lg:col-span-5">
                <div className="relative mx-auto max-w-[380px] overflow-hidden rounded-2xl border border-[#DCE7F5] bg-gradient-to-br from-[#1274C0]/12 via-[#FFFFFF] to-[#FF6C00]/12 p-2 shadow-[0_18px_40px_rgba(0,32,96,0.12)]">
                  <div className="relative aspect-[16/13] w-full overflow-hidden rounded-xl bg-white">
                    <Image
                      src="/images/hero-stackearn-laptop-mobile.png"
                      alt="StackEarn IT Solutions Grow Your Business Online responsive website and mobile app mockup"
                      fill
                      sizes="(max-width: 1024px) 100vw, 380px"
                      referrerPolicy="no-referrer"
                      className="object-cover object-center"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom 4-Item Trust Strip */}
            <div className="relative z-10 mt-6 grid grid-cols-2 gap-4 border-t border-[#DCE7F5] pt-5 lg:grid-cols-4">
              {TRUST_STRIP.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FAD8BE] bg-[#FFF4EB] text-[#FF6C00]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-extrabold text-[#002060] sm:text-sm">
                        {item.title}
                      </div>
                      <div className="truncate text-[11px] font-medium text-[#4C6285]">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

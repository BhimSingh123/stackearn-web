import React from 'react';
import Link from 'next/link';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import BrandLogo from './BrandLogo';
import SocialLinks from './SocialLinks';
import { COMPANY_INFO, SERVICES } from '@/lib/stackearn-data';

export default function Footer() {
  return (
    <footer className="atmospheric-bg border-t border-[#1B2B43] pt-16 pb-8 text-white">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-10 border-b border-[#1B2B43] pb-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Company Introduction */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            <Link
              href="/"
              className="self-start"
              aria-label="StackEarn IT Solutions"
            >
              <BrandLogo variant="footer" />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[#AAB8CC]">
              {COMPANY_INFO.positioning}
            </p>
            <div className="pt-1">
              <div className="mb-2.5 text-xs font-semibold text-white">
                Follow @stackearn
              </div>
              <SocialLinks />
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="flex flex-col gap-2.5 lg:col-span-2">
            <h3 className="mb-1 font-display text-base font-bold text-white">
              Quick Links
            </h3>
            <Link
              href="/"
              className="text-sm text-[#AAB8CC] transition-colors hover:text-[#00C8F0]"
            >
              Home
            </Link>
            <Link
              href="/about"
              className="text-sm text-[#AAB8CC] transition-colors hover:text-[#00C8F0]"
            >
              About Us
            </Link>
            <Link
              href="/hire-me"
              className="text-sm text-[#AAB8CC] transition-colors hover:text-[#00C8F0]"
            >
              Hire Me
            </Link>
            <Link
              href="/portfolio"
              className="text-sm text-[#AAB8CC] transition-colors hover:text-[#00C8F0]"
            >
              Portfolio
            </Link>
            <Link
              href="/blog"
              className="text-sm text-[#AAB8CC] transition-colors hover:text-[#00C8F0]"
            >
              Blog &amp; Insights
            </Link>
            <Link
              href="/contact"
              className="text-sm text-[#AAB8CC] transition-colors hover:text-[#00C8F0]"
            >
              Contact
            </Link>
          </div>

          {/* Column 3: Services */}
          <div className="flex flex-col gap-2.5 lg:col-span-3">
            <h3 className="mb-1 font-display text-base font-bold text-white">
              Services
            </h3>
            {SERVICES.slice(0, 6).map((service) => (
              <Link
                key={service.slug}
                href={`/services/${service.slug}`}
                className="text-sm text-[#AAB8CC] transition-colors hover:text-[#00C8F0]"
              >
                {service.title}
              </Link>
            ))}
            <Link
              href="/services"
              className="text-sm font-semibold text-[#00C8F0] transition-colors hover:text-white"
            >
              All {SERVICES.length} Services →
            </Link>
          </div>

          {/* Column 4: Contact Information */}
          <div className="flex flex-col gap-3.5 lg:col-span-3">
            <h3 className="font-display text-base font-bold text-white">
              Contact Information
            </h3>
            <a
              href={`mailto:${COMPANY_INFO.email}`}
              className="flex items-center gap-2.5 text-sm text-[#AAB8CC] transition-colors hover:text-[#00C8F0]"
            >
              <Mail className="h-4 w-4 shrink-0 text-[#00C8F0]" />
              <span>{COMPANY_INFO.email}</span>
            </a>
            <a
              href={COMPANY_INFO.phoneHref}
              className="flex items-center gap-2.5 text-sm text-[#AAB8CC] transition-colors hover:text-[#00C8F0]"
            >
              <Phone className="h-4 w-4 shrink-0 text-[#00C8F0]" />
              <span>{COMPANY_INFO.phoneDisplay}</span>
            </a>
            <a
              href={COMPANY_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 text-sm text-[#AAB8CC] transition-colors hover:text-[#25D366]"
            >
              <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" />
              <span>WhatsApp: {COMPANY_INFO.phoneDisplay}</span>
            </a>
            <p className="flex items-start gap-2.5 text-xs leading-relaxed text-[#AAB8CC]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#00C8F0]" />
              <span>{COMPANY_INFO.address}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-6 text-xs text-[#AAB8CC] sm:flex-row">
          <span>
            © {new Date().getFullYear()} {COMPANY_INFO.name}. All Rights Reserved.
          </span>
          <div className="flex items-center gap-4">
            <Link
              href="/privacy-policy"
              className="text-[#00C8F0] transition-colors hover:text-white"
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true" className="text-[#1B2B43]">
              |
            </span>
            <Link
              href="/terms-and-conditions"
              className="text-[#00C8F0] transition-colors hover:text-white"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

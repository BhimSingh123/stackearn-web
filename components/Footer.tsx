import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  ChevronRight,
  Gift,
  Mail,
  MapPin,
  Phone,
  Play,
  Rocket,
  Users,
  Video,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import SocialLinks from './SocialLinks';
import { COMPANY_INFO } from '@/lib/stackearn-data';

const BEEGO_PLAY_URL =
  'https://play.google.com/store/apps/details?id=com.stackearn.beego.live&hl=en_IN';

const BEEGO_HIGHLIGHTS = [
  { label: 'Live Streaming', icon: Video },
  { label: 'Live Rooms', icon: Users },
  { label: 'Virtual Gifts', icon: Gift },
];

const QUICK_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'Portfolio', href: '/portfolio' },
  { label: 'About Us', href: '/about' },
  { label: 'Hire Me', href: '/hire-me' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
];

const FOOTER_SERVICES = [
  { label: 'Website Development', href: '/website-development' },
  { label: 'Mobile App Development', href: '/services/mobile-app-development' },
  { label: 'CRM & ERP Solutions', href: '/services/crm-erp-development' },
  { label: 'UI/UX Design', href: '/services/ui-ux-design' },
  { label: 'Digital Marketing', href: '/services/seo-digital-marketing' },
  { label: 'E-commerce Solutions', href: '/services/ecommerce-development' },
];

const FOOTER_SOLUTIONS = [
  { label: 'E-commerce Platforms', href: '/industries/ecommerce' },
  { label: 'Healthcare Systems', href: '/industries/healthcare' },
  { label: 'Real Estate Portals', href: '/industries/real-estate' },
  { label: 'Live Streaming Apps', href: '/industries/live-streaming' },
  { label: 'Education & LMS', href: '/industries/education' },
  { label: 'AI & Automation', href: '/services/ai-development-automation' },
];

export default function Footer() {
  return (
    <footer className="relative w-full overflow-hidden border-t border-[#DCE7F5] bg-white text-[#002060]">
      {/* Main Full-Width Footer Links & Contact Section */}
      <div className="relative w-full px-6 py-10 sm:px-10 lg:px-14 lg:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-0 h-56 w-80 rounded-br-[180px] bg-[#EBF3FE]/70 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 right-0 h-56 w-96 rounded-bl-[180px] bg-[#FFF4EB]/65 blur-2xl"
        />

        <div className="relative z-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1: Logo, Intro, Socials & Compact Featured App */}
          <div className="flex flex-col gap-4 lg:col-span-3">
            <Link
              href="/"
              className="inline-block self-start"
              aria-label="StackEarn IT Solutions"
            >
              <BrandLogo variant="footer" surface="light" />
            </Link>
            <p className="text-sm leading-relaxed text-[#4C6285]">
              Innovative IT solutions to help your business grow digitally with
              dependable software, websites, and mobile apps.
            </p>
            <div className="pt-0.5">
              <SocialLinks size="sm" />
            </div>

            {/* Compact Beego Live Featured App Card */}
            <div className="relative mt-1 overflow-hidden rounded-2xl border border-[#DCE7F5] bg-gradient-to-br from-[#FFFFFF] via-[#F7FAFF] to-[#EAF3FE] p-3.5 shadow-[0_10px_24px_rgba(0,32,96,0.06)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-4 -right-4 h-14 w-14 rounded-full bg-[#FF6C00]/12 blur-md"
              />

              <div className="relative z-10">
                <div className="flex items-center gap-3">
                  <Link
                    href="/portfolio/beego-live"
                    aria-label="Beego Live App Case Study"
                    className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[#3B1768]/30 bg-[#1B0938] shadow-sm"
                  >
                    <Image
                      src="/images/beego-live-icon.png"
                      alt="BeeGO Live official app icon"
                      fill
                      sizes="44px"
                      referrerPolicy="no-referrer"
                      className="object-cover object-center"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#FAD8BE] bg-[#FFF4DF] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#FF6C00]">
                      <Award className="h-3 w-3 shrink-0" />
                      <span>Featured App</span>
                    </span>

                    <div className="mt-1 flex items-center gap-1">
                      <Link
                        href="/portfolio/beego-live"
                        className="truncate font-display text-sm font-extrabold text-[#002060] transition-colors hover:text-[#1274C0]"
                      >
                        Beego Live App
                      </Link>
                      <BadgeCheck
                        aria-label="Verified on Google Play"
                        className="h-4 w-4 shrink-0 fill-[#1274C0] text-white"
                      />
                    </div>
                  </div>
                </div>

                <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-[#4C6285]">
                  {BEEGO_HIGHLIGHTS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <span
                        key={item.label}
                        className="inline-flex items-center gap-1"
                      >
                        <Icon className="h-3 w-3 shrink-0 text-[#1274C0]" />
                        <span>{item.label}</span>
                      </span>
                    );
                  })}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE7F5]/80 pt-2.5">
                  <Link
                    href="/portfolio/beego-live"
                    aria-label="Preview Beego Live screens"
                    className="group inline-flex items-center gap-2"
                  >
                    <span className="relative h-7 w-10 shrink-0 overflow-hidden rounded-md border border-[#DCE7F5] bg-[#140A2E]">
                      <Image
                        src="/assets/aistudio/image_93978ed1.png"
                        alt="BeeGO Live preview"
                        fill
                        sizes="40px"
                        referrerPolicy="no-referrer"
                        className="object-cover object-center transition-transform duration-200 group-hover:scale-105"
                      />
                    </span>
                    <span className="text-[11px] font-bold text-[#002060] transition-colors group-hover:text-[#1274C0]">
                      Google Play
                    </span>
                  </Link>

                  <a
                    href={BEEGO_PLAY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg btn-glow-primary px-3 py-1.5 text-xs font-bold text-white transition-all whitespace-nowrap"
                  >
                    <Play className="h-3 w-3 fill-white" />
                    <span>Open App</span>
                    <ArrowRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-base font-extrabold text-[#002060]">
              Quick Links
            </h3>
            <div className="mt-2 h-[3px] w-9 rounded-full bg-[#FF6C00]" />
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#4C6285] transition-colors hover:text-[#1274C0]"
                  >
                    <ChevronRight className="h-3.5 w-3.5 text-[#1274C0] transition-transform group-hover:translate-x-0.5" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Our Services */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-base font-extrabold text-[#002060]">
              Our Services
            </h3>
            <div className="mt-2 h-[3px] w-9 rounded-full bg-[#FF6C00]" />
            <ul className="mt-4 space-y-2.5">
              {FOOTER_SERVICES.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#4C6285] transition-colors hover:text-[#1274C0]"
                  >
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#1274C0] transition-transform group-hover:translate-x-0.5" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Our Solutions */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-base font-extrabold text-[#002060]">
              Our Solutions
            </h3>
            <div className="mt-2 h-[3px] w-9 rounded-full bg-[#FF6C00]" />
            <ul className="mt-4 space-y-2.5">
              {FOOTER_SOLUTIONS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-1.5 text-sm font-medium text-[#4C6285] transition-colors hover:text-[#1274C0]"
                  >
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#1274C0] transition-transform group-hover:translate-x-0.5" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 5: Get in Touch Card */}
          <div className="lg:col-span-3">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-[#DCE7F5] bg-[#EFF5FE] p-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FF6C00]/12 text-[#FF6C00]">
                    <Rocket className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-lg font-extrabold text-[#002060]">
                    Get in Touch
                  </h3>
                </div>

                <div className="mt-5 space-y-3.5 text-sm text-[#385073]">
                  <p className="flex items-start gap-2.5 text-xs leading-relaxed">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6C00]" />
                    <span>{COMPANY_INFO.address}</span>
                  </p>
                  <a
                    href={COMPANY_INFO.phoneHref}
                    className="flex items-center gap-2.5 font-semibold text-[#002060] transition-colors hover:text-[#1274C0]"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-[#1274C0]" />
                    <span>{COMPANY_INFO.phoneDisplay}</span>
                  </a>
                  <a
                    href={`mailto:${COMPANY_INFO.email}`}
                    className="flex items-center gap-2.5 font-semibold text-[#002060] transition-colors hover:text-[#1274C0]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#1274C0]" />
                    <span>{COMPANY_INFO.email}</span>
                  </a>
                </div>
              </div>

              <Link
                href="/contact#quote-section"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl btn-orange-primary px-5 py-3 text-sm font-bold text-white transition-all whitespace-nowrap"
              >
                <span>Get a Quote</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Full-Width Deep Navy Bar */}
      <div className="w-full bg-[#002060] px-6 py-4 text-xs text-white/90 sm:px-10 lg:px-14">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <span className="font-medium">
            © {new Date().getFullYear()} {COMPANY_INFO.name}. All Rights
            Reserved.
          </span>

          <div className="flex flex-wrap items-center justify-center gap-3 font-semibold sm:gap-4">
            <Link
              href="/privacy-policy"
              className="text-white/90 transition-colors hover:text-[#FF8A2E]"
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true" className="text-white/30">
              |
            </span>
            <Link
              href="/terms-and-conditions"
              className="text-white/90 transition-colors hover:text-[#FF8A2E]"
            >
              Terms &amp; Conditions
            </Link>
            <span aria-hidden="true" className="text-white/30">
              |
            </span>
            <Link
              href="/sitemap.xml"
              className="text-white/90 transition-colors hover:text-[#FF8A2E]"
            >
              Sitemap
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-semibold text-white/85">Follow Us :</span>
            <SocialLinks size="sm" />
          </div>
        </div>
      </div>
    </footer>
  );
}

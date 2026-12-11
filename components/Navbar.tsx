'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  GraduationCap,
  HeartPulse,
  Menu,
  Radio,
  ShoppingBag,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import SocialLinks from './SocialLinks';
import { SERVICES } from '@/lib/stackearn-data';
import { INDUSTRIES, type IndustryIconName } from '@/lib/industries-data';

const INDUSTRY_ICONS: Record<
  IndustryIconName,
  React.ComponentType<{ className?: string }>
> = {
  HeartPulse,
  ShoppingBag,
  Building2,
  Radio,
  GraduationCap,
};

export default function Navbar() {
  const pathname = usePathname();
  const [servicesOpen, setServicesOpen] = useState(false);
  const [industriesOpen, setIndustriesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [mobileIndustriesOpen, setMobileIndustriesOpen] = useState(false);

  const servicesRef = useRef<HTMLDivElement>(null);
  const industriesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (servicesRef.current && !servicesRef.current.contains(target)) {
        setServicesOpen(false);
      }
      if (industriesRef.current && !industriesRef.current.contains(target)) {
        setIndustriesOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setServicesOpen(false);
        setIndustriesOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#1B2B43] bg-[#050816]/92 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-6">
        {/* Approved StackEarn Logo */}
        <Link
          href="/"
          className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C8F0] rounded-md"
          aria-label="StackEarn IT Solutions Home"
        >
          <BrandLogo variant="header" />
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-3.5 xl:gap-4.5 text-[13px] xl:text-sm font-semibold text-[#AAB8CC]"
        >
          <Link
            href="/"
            className={`whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#00C8F0] ${
              isActive('/') ? 'text-[#00C8F0]' : ''
            }`}
          >
            Home
          </Link>

          {/* Services Dropdown (11 Services) */}
          <div
            ref={servicesRef}
            className="relative"
            onMouseEnter={() => {
              setServicesOpen(true);
              setIndustriesOpen(false);
            }}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              type="button"
              onClick={() => {
                setServicesOpen((prev) => !prev);
                setIndustriesOpen(false);
              }}
              aria-expanded={servicesOpen}
              aria-haspopup="true"
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-2 transition-colors duration-150 hover:text-[#00C8F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C8F0] rounded ${
                isActive('/services') ? 'text-[#00C8F0]' : ''
              }`}
            >
              <span>Services</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  servicesOpen ? 'rotate-180 text-[#00C8F0]' : ''
                }`}
              />
            </button>

            {servicesOpen && (
              <div className="absolute left-1/2 top-full w-[620px] -translate-x-1/2 pt-2">
                <div className="glass-card-elevated rounded-xl p-4">
                  <div className="grid grid-cols-2 gap-1.5">
                    {SERVICES.map((service) => (
                      <Link
                        key={service.slug}
                        href={`/services/${service.slug}`}
                        onClick={() => setServicesOpen(false)}
                        className="group rounded-lg px-3.5 py-2.5 transition-colors hover:bg-[#080E20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C8F0]"
                      >
                        <div className="text-sm font-semibold text-white group-hover:text-[#00C8F0] transition-colors">
                          {service.title}
                        </div>
                        <div className="mt-0.5 line-clamp-1 text-xs text-[#AAB8CC]">
                          {service.tagline}
                        </div>
                      </Link>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-[#1B2B43] pt-3 px-2">
                    <span className="text-xs text-[#AAB8CC]">
                      Full-cycle web, mobile, software, AI &amp; digital growth
                    </span>
                    <Link
                      href="/services"
                      onClick={() => setServicesOpen(false)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#00C8F0] hover:text-white transition-colors"
                    >
                      <span>View All {SERVICES.length} Services</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Industries Dropdown (5 Focused Industries — Header Only) */}
          <div
            ref={industriesRef}
            className="relative"
            onMouseEnter={() => {
              setIndustriesOpen(true);
              setServicesOpen(false);
            }}
            onMouseLeave={() => setIndustriesOpen(false)}
          >
            <button
              type="button"
              onClick={() => {
                setIndustriesOpen((prev) => !prev);
                setServicesOpen(false);
              }}
              aria-expanded={industriesOpen}
              aria-haspopup="true"
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-2 transition-colors duration-150 hover:text-[#00C8F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C8F0] rounded ${
                isActive('/industries') ? 'text-[#00C8F0]' : ''
              }`}
            >
              <span>Industries</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  industriesOpen ? 'rotate-180 text-[#00C8F0]' : ''
                }`}
              />
            </button>

            {industriesOpen && (
              <div className="absolute left-1/2 top-full w-[580px] -translate-x-1/2 pt-2">
                <div className="glass-card-elevated rounded-xl p-4">
                  <div className="grid grid-cols-1 gap-1.5">
                    {INDUSTRIES.map((industry) => {
                      const Icon = INDUSTRY_ICONS[industry.iconName];
                      return (
                        <Link
                          key={industry.slug}
                          href={`/industries/${industry.slug}`}
                          onClick={() => setIndustriesOpen(false)}
                          className="group flex items-start justify-between gap-4 rounded-lg px-3.5 py-2.5 transition-colors hover:bg-[#080E20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C8F0]"
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white ${
                                industry.accentVariant === 'cyan'
                                  ? 'service-tile-cyan'
                                  : 'service-tile-blue'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            <div>
                              <div className="text-sm font-semibold text-white transition-colors group-hover:text-[#00C8F0]">
                                {industry.name}
                              </div>
                              <div className="mt-0.5 line-clamp-1 text-xs text-[#AAB8CC]">
                                {industry.shortDescription}
                              </div>
                            </div>
                          </div>
                          <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#00C8F0] whitespace-nowrap shrink-0 group-hover:text-white">
                            <span>View Details</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-[#1B2B43] pt-3 px-2">
                    <span className="text-xs text-[#AAB8CC]">
                      Tailored software, web &amp; mobile solutions by sector
                    </span>
                    <Link
                      href="/industries"
                      onClick={() => setIndustriesOpen(false)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#00C8F0] hover:text-white transition-colors"
                    >
                      <span>Explore All Industries</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/portfolio"
            className={`whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#00C8F0] ${
              isActive('/portfolio') ? 'text-[#00C8F0]' : ''
            }`}
          >
            Portfolio
          </Link>

          <Link
            href="/about"
            className={`whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#00C8F0] ${
              isActive('/about') ? 'text-[#00C8F0]' : ''
            }`}
          >
            About Us
          </Link>

          <Link
            href="/hire-me"
            className={`whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#00C8F0] ${
              isActive('/hire-me') ? 'text-[#00C8F0]' : ''
            }`}
          >
            Hire Me
          </Link>

          <Link
            href="/blog"
            className={`whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#00C8F0] ${
              isActive('/blog') ? 'text-[#00C8F0]' : ''
            }`}
          >
            Blog
          </Link>

          <Link
            href="/contact"
            className={`whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#00C8F0] ${
              isActive('/contact') ? 'text-[#00C8F0]' : ''
            }`}
          >
            Contact
          </Link>
        </nav>

        {/* Right Actions: Socials (2xl) + CTA + Mobile Menu */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden 2xl:flex">
            <SocialLinks size="sm" />
          </div>

          <Link
            href="/#quote-section"
            className="hidden sm:inline-flex items-center justify-center rounded-lg btn-glow-primary px-4 xl:px-5 py-2.5 text-sm font-semibold text-white transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C8F0]"
          >
            Get a Quote
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-[#1B2B43] bg-[#0B1428] p-2 text-white hover:border-[#00C8F0] transition-colors min-h-[42px] min-w-[42px]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden max-h-[82vh] overflow-y-auto border-t border-[#1B2B43] bg-[#080E20] px-6 py-5">
          <nav className="flex flex-col gap-2 text-sm font-semibold text-white">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={`rounded-lg px-3 py-2.5 ${
                isActive('/') ? 'bg-[#0B1428] text-[#00C8F0]' : 'hover:bg-[#0B1428]'
              }`}
            >
              Home
            </Link>

            <div>
              <button
                type="button"
                onClick={() => setMobileServicesOpen((prev) => !prev)}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-[#0B1428]"
              >
                <span className={isActive('/services') ? 'text-[#00C8F0]' : ''}>
                  Services
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileServicesOpen ? 'rotate-180 text-[#00C8F0]' : ''
                  }`}
                />
              </button>
              {mobileServicesOpen && (
                <div className="mt-1 ml-3 flex flex-col gap-1 border-l border-[#1B2B43] pl-3">
                  <Link
                    href="/services"
                    onClick={() => setMobileOpen(false)}
                    className="py-1.5 text-xs font-semibold text-[#00C8F0]"
                  >
                    All {SERVICES.length} Services
                  </Link>
                  {SERVICES.map((s) => (
                    <Link
                      key={s.slug}
                      href={`/services/${s.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="py-1.5 text-xs font-medium text-[#AAB8CC] hover:text-white"
                    >
                      {s.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => setMobileIndustriesOpen((prev) => !prev)}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-[#0B1428]"
              >
                <span className={isActive('/industries') ? 'text-[#00C8F0]' : ''}>
                  Industries
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileIndustriesOpen ? 'rotate-180 text-[#00C8F0]' : ''
                  }`}
                />
              </button>
              {mobileIndustriesOpen && (
                <div className="mt-1 ml-3 flex flex-col gap-1 border-l border-[#1B2B43] pl-3">
                  <Link
                    href="/industries"
                    onClick={() => setMobileOpen(false)}
                    className="py-1.5 text-xs font-semibold text-[#00C8F0]"
                  >
                    All {INDUSTRIES.length} Industries
                  </Link>
                  {INDUSTRIES.map((ind) => (
                    <Link
                      key={ind.slug}
                      href={`/industries/${ind.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="py-1.5 text-xs font-medium text-[#AAB8CC] hover:text-white"
                    >
                      {ind.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/portfolio"
              onClick={() => setMobileOpen(false)}
              className={`rounded-lg px-3 py-2.5 ${
                isActive('/portfolio')
                  ? 'bg-[#0B1428] text-[#00C8F0]'
                  : 'hover:bg-[#0B1428]'
              }`}
            >
              Portfolio
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className={`rounded-lg px-3 py-2.5 ${
                isActive('/about')
                  ? 'bg-[#0B1428] text-[#00C8F0]'
                  : 'hover:bg-[#0B1428]'
              }`}
            >
              About Us
            </Link>
            <Link
              href="/hire-me"
              onClick={() => setMobileOpen(false)}
              className={`rounded-lg px-3 py-2.5 ${
                isActive('/hire-me')
                  ? 'bg-[#0B1428] text-[#00C8F0]'
                  : 'hover:bg-[#0B1428]'
              }`}
            >
              Hire Me
            </Link>
            <Link
              href="/blog"
              onClick={() => setMobileOpen(false)}
              className={`rounded-lg px-3 py-2.5 ${
                isActive('/blog')
                  ? 'bg-[#0B1428] text-[#00C8F0]'
                  : 'hover:bg-[#0B1428]'
              }`}
            >
              Blog
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className={`rounded-lg px-3 py-2.5 ${
                isActive('/contact')
                  ? 'bg-[#0B1428] text-[#00C8F0]'
                  : 'hover:bg-[#0B1428]'
              }`}
            >
              Contact
            </Link>

            <div className="pt-3">
              <SocialLinks size="sm" />
            </div>

            <Link
              href="/#quote-section"
              onClick={() => setMobileOpen(false)}
              className="mt-3 inline-flex items-center justify-center rounded-lg btn-glow-primary px-5 py-3 text-sm font-semibold text-white"
            >
              Get a Quote
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

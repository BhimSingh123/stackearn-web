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
  Send,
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
    <header className="sticky top-0 z-50 w-full border-b border-[#DCE7F5] bg-white/95 backdrop-blur-md shadow-[0_2px_18px_rgba(0,32,96,0.04)]">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-6">
        {/* Original StackEarn Logo on Light Surface + Subtle Divider */}
        <div className="flex items-center gap-5 shrink-0">
          <Link
            href="/"
            className="flex items-center shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1274C0]"
            aria-label="StackEarn IT Solutions Home"
          >
            <BrandLogo variant="header" surface="light" />
          </Link>
          <span
            aria-hidden="true"
            className="hidden h-7 w-px bg-[#DCE7F5] xl:block"
          />
        </div>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-5 text-[13px] xl:text-sm font-semibold text-[#002060]"
        >
          <Link
            href="/"
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1274C0] ${
              isActive('/') ? 'text-[#1274C0] font-bold' : ''
            }`}
          >
            <span>Home</span>
            {isActive('/') && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-[#FF6C00]"
              />
            )}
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
              className={`relative inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-2 transition-colors duration-150 hover:text-[#1274C0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1274C0] rounded ${
                isActive('/services') || isActive('/website-development')
                  ? 'text-[#1274C0] font-bold'
                  : ''
              }`}
            >
              <span>Services</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  servicesOpen ? 'rotate-180 text-[#FF6C00]' : ''
                }`}
              />
              {(isActive('/services') || isActive('/website-development')) && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-[#FF6C00]"
                />
              )}
            </button>

            {servicesOpen && (
              <div className="absolute left-1/2 top-full w-[640px] -translate-x-1/2 pt-2">
                <div className="glass-card-elevated rounded-2xl p-4">
                  <div className="grid grid-cols-2 gap-1.5">
                    {SERVICES.map((service) => (
                      <Link
                        key={service.slug}
                        href={`/services/${service.slug}`}
                        onClick={() => setServicesOpen(false)}
                        className="group rounded-xl px-3.5 py-2.5 transition-colors hover:bg-[#EFF6FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1274C0]"
                      >
                        <div className="text-sm font-bold text-[#002060] group-hover:text-[#1274C0] transition-colors">
                          {service.title}
                        </div>
                        <div className="mt-0.5 line-clamp-1 text-xs text-[#4C6285]">
                          {service.tagline}
                        </div>
                      </Link>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-[#E1EBF7] pt-3 px-2">
                    <Link
                      href="/website-development"
                      onClick={() => setServicesOpen(false)}
                      className="text-xs font-bold text-[#FF6C00] hover:underline"
                    >
                      Business Websites Starting at ₹9,950* →
                    </Link>
                    <Link
                      href="/services"
                      onClick={() => setServicesOpen(false)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#1274C0] hover:text-[#002060] transition-colors"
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
              className={`relative inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-2 transition-colors duration-150 hover:text-[#1274C0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1274C0] rounded ${
                isActive('/industries') ? 'text-[#1274C0] font-bold' : ''
              }`}
            >
              <span>Industries</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  industriesOpen ? 'rotate-180 text-[#FF6C00]' : ''
                }`}
              />
              {isActive('/industries') && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-[#FF6C00]"
                />
              )}
            </button>

            {industriesOpen && (
              <div className="absolute left-1/2 top-full w-[580px] -translate-x-1/2 pt-2">
                <div className="glass-card-elevated rounded-2xl p-4">
                  <div className="grid grid-cols-1 gap-1.5">
                    {INDUSTRIES.map((industry) => {
                      const Icon = INDUSTRY_ICONS[industry.iconName];
                      return (
                        <Link
                          key={industry.slug}
                          href={`/industries/${industry.slug}`}
                          onClick={() => setIndustriesOpen(false)}
                          className="group flex items-start justify-between gap-4 rounded-xl px-3.5 py-2.5 transition-colors hover:bg-[#EFF6FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1274C0]"
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                industry.accentVariant === 'cyan'
                                  ? 'bg-[#FFF1E6] text-[#FF6C00]'
                                  : 'bg-[#E9F3FE] text-[#1274C0]'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            <div>
                              <div className="text-sm font-bold text-[#002060] transition-colors group-hover:text-[#1274C0]">
                                {industry.name}
                              </div>
                              <div className="mt-0.5 line-clamp-1 text-xs text-[#4C6285]">
                                {industry.shortDescription}
                              </div>
                            </div>
                          </div>
                          <span className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#1274C0] whitespace-nowrap shrink-0 group-hover:text-[#FF6C00]">
                            <span>View Details</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-[#E1EBF7] pt-3 px-2">
                    <span className="text-xs text-[#4C6285]">
                      Tailored software, web &amp; mobile solutions by sector
                    </span>
                    <Link
                      href="/industries"
                      onClick={() => setIndustriesOpen(false)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#1274C0] hover:text-[#002060] transition-colors"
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
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1274C0] ${
              isActive('/portfolio') ? 'text-[#1274C0] font-bold' : ''
            }`}
          >
            <span>Portfolio</span>
            {isActive('/portfolio') && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-[#FF6C00]"
              />
            )}
          </Link>

          <Link
            href="/about"
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1274C0] ${
              isActive('/about') ? 'text-[#1274C0] font-bold' : ''
            }`}
          >
            <span>About Us</span>
            {isActive('/about') && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-[#FF6C00]"
              />
            )}
          </Link>

          <Link
            href="/hire-me"
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1274C0] ${
              isActive('/hire-me') ? 'text-[#1274C0] font-bold' : ''
            }`}
          >
            <span>Hire Me</span>
            {isActive('/hire-me') && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-[#FF6C00]"
              />
            )}
          </Link>

          <Link
            href="/blog"
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1274C0] ${
              isActive('/blog') ? 'text-[#1274C0] font-bold' : ''
            }`}
          >
            <span>Blog</span>
            {isActive('/blog') && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-[#FF6C00]"
              />
            )}
          </Link>

          <Link
            href="/contact"
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1274C0] ${
              isActive('/contact') ? 'text-[#1274C0] font-bold' : ''
            }`}
          >
            <span>Contact</span>
            {isActive('/contact') && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-[#FF6C00]"
              />
            )}
          </Link>
        </nav>

        {/* Right Actions: Orange Get a Quote CTA + Mobile Menu */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/#quote-section"
            className="hidden sm:inline-flex items-center justify-center gap-2 rounded-lg btn-orange-primary px-4 xl:px-5 py-2.5 text-sm font-bold text-white transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1274C0]"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Get a Quote</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-[#DCE7F5] bg-[#F4F8FE] p-2 text-[#002060] hover:border-[#1274C0] transition-colors min-h-[42px] min-w-[42px]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden max-h-[82vh] overflow-y-auto border-t border-[#DCE7F5] bg-white px-6 py-5 shadow-lg">
          <nav className="flex flex-col gap-1.5 text-sm font-semibold text-[#002060]">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={`rounded-lg px-3 py-2.5 ${
                isActive('/')
                  ? 'bg-[#EAF2FE] text-[#1274C0] font-bold'
                  : 'hover:bg-[#F4F8FE]'
              }`}
            >
              Home
            </Link>

            <div>
              <button
                type="button"
                onClick={() => setMobileServicesOpen((prev) => !prev)}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-[#F4F8FE]"
              >
                <span
                  className={
                    isActive('/services') || isActive('/website-development')
                      ? 'text-[#1274C0] font-bold'
                      : ''
                  }
                >
                  Services
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileServicesOpen ? 'rotate-180 text-[#FF6C00]' : ''
                  }`}
                />
              </button>
              {mobileServicesOpen && (
                <div className="mt-1 ml-3 flex flex-col gap-1 border-l-2 border-[#DCE7F5] pl-3">
                  <Link
                    href="/services"
                    onClick={() => setMobileOpen(false)}
                    className="py-1.5 text-xs font-bold text-[#1274C0]"
                  >
                    All {SERVICES.length} Services
                  </Link>
                  <Link
                    href="/website-development"
                    onClick={() => setMobileOpen(false)}
                    className="py-1.5 text-xs font-bold text-[#FF6C00]"
                  >
                    Business Website Package (₹9,950*)
                  </Link>
                  {SERVICES.map((s) => (
                    <Link
                      key={s.slug}
                      href={`/services/${s.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="py-1.5 text-xs font-medium text-[#4C6285] hover:text-[#1274C0]"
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
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-[#F4F8FE]"
              >
                <span
                  className={
                    isActive('/industries') ? 'text-[#1274C0] font-bold' : ''
                  }
                >
                  Industries
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    mobileIndustriesOpen ? 'rotate-180 text-[#FF6C00]' : ''
                  }`}
                />
              </button>
              {mobileIndustriesOpen && (
                <div className="mt-1 ml-3 flex flex-col gap-1 border-l-2 border-[#DCE7F5] pl-3">
                  <Link
                    href="/industries"
                    onClick={() => setMobileOpen(false)}
                    className="py-1.5 text-xs font-bold text-[#1274C0]"
                  >
                    All {INDUSTRIES.length} Industries
                  </Link>
                  {INDUSTRIES.map((ind) => (
                    <Link
                      key={ind.slug}
                      href={`/industries/${ind.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="py-1.5 text-xs font-medium text-[#4C6285] hover:text-[#1274C0]"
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
                  ? 'bg-[#EAF2FE] text-[#1274C0] font-bold'
                  : 'hover:bg-[#F4F8FE]'
              }`}
            >
              Portfolio
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className={`rounded-lg px-3 py-2.5 ${
                isActive('/about')
                  ? 'bg-[#EAF2FE] text-[#1274C0] font-bold'
                  : 'hover:bg-[#F4F8FE]'
              }`}
            >
              About Us
            </Link>
            <Link
              href="/hire-me"
              onClick={() => setMobileOpen(false)}
              className={`rounded-lg px-3 py-2.5 ${
                isActive('/hire-me')
                  ? 'bg-[#EAF2FE] text-[#1274C0] font-bold'
                  : 'hover:bg-[#F4F8FE]'
              }`}
            >
              Hire Me
            </Link>
            <Link
              href="/blog"
              onClick={() => setMobileOpen(false)}
              className={`rounded-lg px-3 py-2.5 ${
                isActive('/blog')
                  ? 'bg-[#EAF2FE] text-[#1274C0] font-bold'
                  : 'hover:bg-[#F4F8FE]'
              }`}
            >
              Blog
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className={`rounded-lg px-3 py-2.5 ${
                isActive('/contact')
                  ? 'bg-[#EAF2FE] text-[#1274C0] font-bold'
                  : 'hover:bg-[#F4F8FE]'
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
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-lg btn-orange-primary px-5 py-3 text-sm font-bold text-white"
            >
              <Send className="h-4 w-4" />
              <span>Get a Quote</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

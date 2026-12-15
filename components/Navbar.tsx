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

interface NavLinkState {
  id: string;
  label: string;
  href: string;
  hasDropdown?: 'services' | 'industries';
  enabled: boolean;
  order: number;
}

interface ServiceMenuEntry {
  slug: string;
  title: string;
  tagline: string;
}

interface IndustryMenuEntry {
  slug: string;
  name: string;
  shortDescription: string;
  iconName: string;
  accentVariant?: string;
}

const DEFAULT_HEADER_LINKS: NavLinkState[] = [
  { id: 'nav-home', label: 'Home', href: '/', enabled: true, order: 1 },
  {
    id: 'nav-services',
    label: 'Services',
    href: '/services',
    hasDropdown: 'services',
    enabled: true,
    order: 2,
  },
  {
    id: 'nav-industries',
    label: 'Industries',
    href: '/industries',
    hasDropdown: 'industries',
    enabled: true,
    order: 3,
  },
  { id: 'nav-portfolio', label: 'Portfolio', href: '/portfolio', enabled: true, order: 4 },
  { id: 'nav-about', label: 'About Us', href: '/about', enabled: true, order: 5 },
  { id: 'nav-hire', label: 'Hire Me', href: '/hire-me', enabled: true, order: 6 },
  { id: 'nav-blog', label: 'Blog', href: '/blog', enabled: true, order: 7 },
  { id: 'nav-contact', label: 'Contact', href: '/contact', enabled: true, order: 8 },
];

export default function Navbar() {
  const pathname = usePathname();
  const [servicesOpen, setServicesOpen] = useState(false);
  const [industriesOpen, setIndustriesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [mobileIndustriesOpen, setMobileIndustriesOpen] = useState(false);

  const [navLinks, setNavLinks] = useState<NavLinkState[]>(DEFAULT_HEADER_LINKS);
  const [ctaLabel, setCtaLabel] = useState('Get a Quote');
  const [ctaHref, setCtaHref] = useState('/#quote-section');
  const [servicesList, setServicesList] = useState<ServiceMenuEntry[]>(
    SERVICES.map((s) => ({ slug: s.slug, title: s.title, tagline: s.tagline }))
  );
  const [industriesList, setIndustriesList] = useState<IndustryMenuEntry[]>(
    INDUSTRIES.map((i) => ({
      slug: i.slug,
      name: i.name,
      shortDescription: i.shortDescription,
      iconName: i.iconName,
      accentVariant: i.accentVariant,
    }))
  );

  const servicesRef = useRef<HTMLDivElement>(null);
  const industriesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/v1/public-bundle', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!active || !payload?.data) return;
        const d = payload.data;
        if (d.navigation?.headerLinks?.length) {
          const sorted = [...(d.navigation.headerLinks as NavLinkState[])]
            .filter((l) => l.enabled)
            .sort((a, b) => a.order - b.order);
          if (sorted.length) setNavLinks(sorted);
        }
        if (d.navigation?.primaryCtaLabel) {
          setCtaLabel(d.navigation.primaryCtaLabel);
        }
        if (d.navigation?.primaryCtaHref) {
          setCtaHref(d.navigation.primaryCtaHref);
        }
        if (Array.isArray(d.services) && d.services.length) {
          setServicesList(d.services);
        }
        if (Array.isArray(d.industries) && d.industries.length) {
          setIndustriesList(d.industries);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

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
          {navLinks.map((item) => {
            if (item.hasDropdown === 'services') {
              return (
                <div
                  key={item.id}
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
                    <span>{item.label}</span>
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
                          {servicesList.map((service) => (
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
                            <span>View All {servicesList.length} Services</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            if (item.hasDropdown === 'industries') {
              return (
                <div
                  key={item.id}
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
                    <span>{item.label}</span>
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
                          {industriesList.map((industry) => {
                            const Icon =
                              INDUSTRY_ICONS[industry.iconName as IndustryIconName] ||
                              Building2;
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
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1274C0] ${
                  isActive(item.href) ? 'text-[#1274C0] font-bold' : ''
                }`}
              >
                <span>{item.label}</span>
                {isActive(item.href) && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-[#FF6C00]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions: Orange Get a Quote CTA + Mobile Menu */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href={ctaHref}
            className="hidden sm:inline-flex items-center justify-center gap-2 rounded-lg btn-orange-primary px-4 xl:px-5 py-2.5 text-sm font-bold text-white transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1274C0]"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{ctaLabel}</span>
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
            {navLinks.map((item) => {
              if (item.hasDropdown === 'services') {
                return (
                  <div key={item.id}>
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
                        {item.label}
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
                          All {servicesList.length} Services
                        </Link>
                        <Link
                          href="/website-development"
                          onClick={() => setMobileOpen(false)}
                          className="py-1.5 text-xs font-bold text-[#FF6C00]"
                        >
                          Business Website Package (₹9,950*)
                        </Link>
                        {servicesList.map((s) => (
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
                );
              }

              if (item.hasDropdown === 'industries') {
                return (
                  <div key={item.id}>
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
                        {item.label}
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
                          All {industriesList.length} Industries
                        </Link>
                        {industriesList.map((ind) => (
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
                );
              }

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 ${
                    isActive(item.href)
                      ? 'bg-[#EAF2FE] text-[#1274C0] font-bold'
                      : 'hover:bg-[#F4F8FE]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-3">
              <SocialLinks size="sm" />
            </div>

            <Link
              href={ctaHref}
              onClick={() => setMobileOpen(false)}
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-lg btn-orange-primary px-5 py-3 text-sm font-bold text-white"
            >
              <Send className="h-4 w-4" />
              <span>{ctaLabel}</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

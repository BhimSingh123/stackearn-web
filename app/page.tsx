import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Compass,
  ExternalLink,
  Handshake,
  Headphones,
  Laptop,
  Layers,
  LayoutGrid,
  MapPin,
  Megaphone,
  Play,
  ShoppingBag,
  Smartphone,
  Users,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import QuoteForm from '@/components/QuoteForm';
import ServiceCard from '@/components/ServiceCard';
import PortfolioCard from '@/components/PortfolioCard';
import TechStackExplorer from '@/components/TechStackExplorer';
import PromoOfferModal from '@/components/PromoOfferModal';
import { BlogArticleVisual } from '@/components/ProjectVisual';
import {
  CLIENT_PARTNERS,
  COMPANY_INFO,
  DEVELOPMENT_PROCESS,
  WHY_CHOOSE_PILLARS,
} from '@/lib/stackearn-data';
import {
  getPublicNavigationAndFooter,
  getPublishedBlogs,
  getPublishedIndustries,
  getPublishedPageBySlug,
  getPublishedProjects,
  getPublishedServices,
  getPublishedTestimonials,
} from '@/lib/server/cms-public';
import {
  mapBlogRecordToArticle,
  mapProjectRecordToPortfolio,
  mapServiceRecordToItem,
} from '@/lib/server/public-mappers';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const homePage = await getPublishedPageBySlug('home');
  return {
    title:
      homePage?.seoTitle ||
      'StackEarn IT Solutions | Software, Mobile Apps & Digital Growth',
    description:
      homePage?.metaDescription ||
      'StackEarn IT Solutions builds scalable digital products, mobile applications, websites starting at ₹9,950, CRM/ERP platforms, and e-commerce solutions.',
    alternates: {
      canonical: homePage?.canonicalUrl || '/',
    },
  };
}

const WHY_ICONS = {
  Users,
  Layers,
  Compass,
  Handshake,
};

const HERO_SERVICE_STRIP = [
  {
    title: 'Website Development',
    description: 'Professional, responsive and SEO-friendly websites.',
    href: '/website-development',
    icon: Laptop,
    accent: 'blue' as const,
  },
  {
    title: 'Mobile App Development',
    description: 'Scalable Android & iOS mobile applications.',
    href: '/services/mobile-app-development',
    icon: Smartphone,
    accent: 'orange' as const,
  },
  {
    title: 'CRM & SaaS Solutions',
    description: 'Custom software to manage your business efficiently.',
    href: '/services/crm-erp-development',
    icon: Layers,
    accent: 'blue' as const,
  },
  {
    title: 'E-commerce Development',
    description: 'Online stores with secure payment and order management.',
    href: '/services/ecommerce-development',
    icon: ShoppingBag,
    accent: 'orange' as const,
  },
  {
    title: 'Digital Marketing',
    description: 'SEO, Meta Ads, Google Ads and online growth solutions.',
    href: '/services/seo-digital-marketing',
    icon: Megaphone,
    accent: 'blue' as const,
  },
];

export default async function HomePage() {
  const [
    homePage,
    serviceRecords,
    projectRecords,
    blogRecords,
    industryRecords,
    testimonialRecords,
    publicBundle,
  ] = await Promise.all([
    getPublishedPageBySlug('home'),
    getPublishedServices(),
    getPublishedProjects(),
    getPublishedBlogs(),
    getPublishedIndustries(),
    getPublishedTestimonials(),
    getPublicNavigationAndFooter(),
  ]);

  const services = serviceRecords.map(mapServiceRecordToItem);
  const projects = projectRecords.map(mapProjectRecordToPortfolio);
  const latestBlogs = blogRecords.slice(0, 3).map(mapBlogRecordToArticle);
  const hero = homePage?.homeHero;

  const isSectionEnabled = (key: string) => {
    const found = homePage?.sections?.find((s) => s.key === key);
    return found ? found.enabled : true;
  };

  const heroImageUrl =
    hero?.heroImageUrl && hero.heroImageUrl !== '/assets/aistudio/image_9bbb4f97.png'
      ? hero.heroImageUrl
      : '/images/hero-stackearn-light-showcase.png';

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFF] text-[#002060]">
      <Navbar />
      <PromoOfferModal />

      <main className="flex-1">
        {/* 1. Hero Section */}
        {isSectionEnabled('hero') && (
          <section className="relative overflow-hidden border-b border-[#DCE7F5] bg-gradient-to-br from-[#FFFFFF] via-[#F2F7FE] to-[#DCE8FA] pb-12 pt-8 lg:pb-16 lg:pt-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 right-1/3 h-80 w-80 rounded-full bg-[#1274C0]/8 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-56 w-56 rounded-full bg-[#DCE9FA]/80 blur-2xl"
            />

            <div className="relative z-10 mx-auto max-w-7xl px-6">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-8">
                <div className="flex flex-col gap-5 lg:col-span-6">
                  <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#D4E3F6] bg-[#EBF3FE] px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-[#1274C0]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FF6C00]" />
                    <span>
                      {hero?.badgeText ||
                        `${publicBundle.siteSettings.siteName} · Jaipur, India`}
                    </span>
                  </div>

                  <h1 className="font-display text-[clamp(2.1rem,3.9vw,3.35rem)] font-extrabold leading-[1.1] tracking-tight text-[#002060] [text-wrap:balance]">
                    {hero?.headlineLine1 || 'Build Digital'}
                    <br />
                    {hero?.headlineLine2 || 'Experiences That'}
                    <br />
                    <span className="text-[#1274C0]">
                      {hero?.headlineHighlight || 'Grow Your'}{' '}
                    </span>
                    <span className="relative inline-block text-[#FF6C00]">
                      {hero?.headlineEnd || 'Business'}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-1.5 left-0 right-0 h-2.5 rounded-[50%] border-t-[4px] border-[#FF6C00] -rotate-[1.2deg]"
                      />
                    </span>
                  </h1>

                  <p className="max-w-[50ch] text-base leading-relaxed text-[#385073] sm:text-[1.06rem]">
                    {hero?.subheadline ||
                      'We design and develop websites, mobile apps, CRM & SaaS solutions, e-commerce platforms, and provide digital marketing services to help businesses grow online.'}
                  </p>

                  {/* Primary & Secondary CTAs */}
                  <div className="flex flex-wrap items-center gap-3.5 pt-1">
                    <Link
                      href={hero?.primaryCtaUrl || '#quote-section'}
                      className="inline-flex items-center justify-center gap-2 rounded-xl btn-glow-primary px-6 py-3.5 text-sm font-bold text-white transition-all duration-150 whitespace-nowrap shrink-0"
                    >
                      <span>{hero?.primaryCtaText || 'Start Your Project'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href={hero?.secondaryCtaUrl || '/portfolio'}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#9BB6D9] bg-white px-6 py-3.5 text-sm font-bold text-[#002060] shadow-xs transition-colors duration-150 hover:border-[#1274C0] hover:bg-[#EFF6FE] whitespace-nowrap shrink-0"
                    >
                      <Play className="h-3.5 w-3.5 fill-[#1274C0] text-[#1274C0]" />
                      <span>{hero?.secondaryCtaText || 'Explore Our Work'}</span>
                    </Link>
                  </div>

                  {/* 3 Trust Pillars */}
                  <div className="grid max-w-xl grid-cols-1 gap-3 pt-2 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-[#D0DEEF]">
                    <div className="flex items-center gap-2.5 sm:pr-4">
                      <Users className="h-5 w-5 shrink-0 text-[#FF6C00]" />
                      <span className="text-xs font-bold leading-snug text-[#002060]">
                        Business Focused Solutions
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 sm:px-4">
                      <Layers className="h-5 w-5 shrink-0 text-[#1274C0]" />
                      <span className="text-xs font-bold leading-snug text-[#002060]">
                        Modern Technologies
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 sm:pl-4">
                      <Headphones className="h-5 w-5 shrink-0 text-[#FF6C00]" />
                      <span className="text-xs font-bold leading-snug text-[#002060]">
                        Dedicated Project Support
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column Studio Showcase */}
                <div className="lg:col-span-6">
                  <div className="relative overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white/75 p-2 shadow-[0_22px_52px_rgba(0,32,96,0.09)] backdrop-blur-sm">
                    <div className="relative aspect-[948/625] w-full overflow-hidden rounded-xl">
                      <Image
                        src={heroImageUrl}
                        alt="StackEarn IT Solutions web development, mobile app development, CRM and SaaS dashboards, e-commerce, and digital marketing showcase"
                        width={948}
                        height={625}
                        priority
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom 5 Service Highlights Strip */}
              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {HERO_SERVICE_STRIP.map((card) => {
                  const Icon = card.icon;
                  const isOrange = card.accent === 'orange';
                  return (
                    <Link
                      key={card.title}
                      href={card.href}
                      className="group flex flex-col justify-between gap-3 rounded-2xl border border-[#DCE7F5] bg-white p-4 shadow-[0_12px_30px_rgba(0,32,96,0.06)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1274C0]/55 hover:shadow-[0_18px_36px_rgba(18,116,192,0.12)]"
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            isOrange
                              ? 'bg-[#FFF1E6] text-[#FF6C00]'
                              : 'bg-[#EAF3FE] text-[#1274C0]'
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <h2 className="font-display text-sm font-extrabold leading-snug text-[#002060] group-hover:text-[#1274C0]">
                          {card.title}
                        </h2>
                      </div>

                      <div className="flex items-end justify-between gap-2">
                        <p className="text-xs leading-relaxed text-[#4C6285]">
                          {card.description}
                        </p>
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EAF3FE] text-[#1274C0] transition-colors group-hover:bg-[#1274C0] group-hover:text-white">
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 2. Services Overview */}
        {isSectionEnabled('featured_services') && (
          <section className="relative overflow-hidden border-b border-[#DCE7F5] bg-gradient-to-b from-[#FFFFFF] via-[#F7FAFF] to-[#EEF5FE] py-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 right-0 h-64 w-1/2 rounded-bl-[160px] bg-[#EBF3FE]/70 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -right-10 h-44 w-96 rounded-tl-[140px] bg-gradient-to-tr from-[#FF6C00]/18 to-[#FF6C00]/5 blur-xl"
            />

            <div className="relative z-10 mx-auto max-w-7xl px-6">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#D4E3F6] bg-[#EAF2FE] px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#1274C0]">
                    <LayoutGrid className="h-3.5 w-3.5 text-[#FF6C00]" />
                    <span>Our Services</span>
                  </div>
                  <h2 className="mt-3 font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-extrabold leading-[1.15] tracking-tight text-[#002060]">
                    End-to-End{' '}
                    <span className="text-[#1274C0]">Engineering &amp;</span>
                    <br />
                    <span className="text-[#FF6C00]">Digital </span>
                    <span className="relative inline-block text-[#002060]">
                      Services
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-1.5 left-0 right-0 h-2.5 rounded-[50%] border-t-[4px] border-[#FF6C00] -rotate-[1.2deg]"
                      />
                    </span>
                  </h2>
                </div>

                <div className="flex flex-col items-start gap-4 lg:max-w-md lg:items-end lg:text-right">
                  <p className="text-sm leading-relaxed text-[#4C6285]">
                    We offer a complete range of technology and digital services
                    to help businesses build, scale and grow online.
                  </p>
                  <Link
                    href="/services"
                    className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-[#FF6C00] bg-white px-5 py-2.5 text-sm font-bold text-[#FF6C00] transition-colors hover:bg-[#FF6C00] hover:text-white shrink-0"
                  >
                    <span>Explore All {services.length} Services</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {services.map((service) => (
                  <ServiceCard key={service.slug} service={service} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 3. Why Choose StackEarn */}
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF6C00]">
                Why Partner With Us
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.6rem)] font-extrabold tracking-tight text-[#002060] [text-wrap:balance]">
                Why Choose{' '}
                <span className="text-[#1274C0]">
                  {publicBundle.siteSettings.siteName}
                </span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#4C6285] sm:text-base">
                We combine practical product design, reliable software
                architecture, and responsive client communication from initial
                scoping through production deployment.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_CHOOSE_PILLARS.map((pillar, idx) => {
                const Icon = WHY_ICONS[pillar.iconName];
                const isOrange = idx % 2 === 1;
                return (
                  <article
                    key={pillar.title}
                    className="glass-card flex flex-col gap-4 rounded-2xl p-6 transition-all hover:-translate-y-0.5 hover:border-[#1274C0]/45"
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white ${
                          isOrange ? 'service-tile-cyan' : 'service-tile-blue'
                        }`}
                      >
                        <Icon className="h-6 w-6" />
                      </span>
                      <h3 className="font-display text-base font-extrabold leading-snug text-[#002060]">
                        {pillar.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-[#4C6285]">
                      {pillar.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Technology Expertise */}
        {isSectionEnabled('tech_stack') && (
          <section className="border-b border-[#DCE7F5] bg-white py-20">
            <div className="mx-auto max-w-7xl px-6">
              <div className="mb-10 max-w-2xl">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF6C00]">
                  Technology Expertise
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold tracking-tight text-[#002060]">
                  Modern Proven{' '}
                  <span className="text-[#1274C0]">Technologies</span>
                </h2>
              </div>

              <TechStackExplorer />
            </div>
          </section>
        )}

        {/* 5. Featured Portfolio */}
        {isSectionEnabled('portfolio') && (
          <section className="atmospheric-bg border-b border-[#DCE7F5] py-20">
            <div className="mx-auto max-w-7xl px-6">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF6C00]">
                    Featured Portfolio
                  </p>
                  <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.6rem)] font-extrabold tracking-tight text-[#002060] [text-wrap:balance]">
                    Real Websites &amp;{' '}
                    <span className="text-[#1274C0]">Mobile Applications</span>
                  </h2>
                </div>
                <Link
                  href="/portfolio"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#1274C0] transition-colors hover:text-[#FF6C00] shrink-0"
                >
                  <span>Open Full Portfolio</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {projects.slice(0, 6).map((project) => (
                  <PortfolioCard key={project.slug} project={project} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 6. Industries We Serve */}
        {isSectionEnabled('industries') && (
          <section className="border-b border-[#DCE7F5] bg-white py-20">
            <div className="mx-auto max-w-7xl px-6">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF6C00]">
                    Industries We Serve
                  </p>
                  <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold tracking-tight text-[#002060]">
                    Focused{' '}
                    <span className="text-[#1274C0]">Industry Solutions</span>
                  </h2>
                </div>
                <Link
                  href="/industries"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#1274C0] transition-colors hover:text-[#FF6C00] shrink-0"
                >
                  <span>Explore Dedicated Industry Pages</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {industryRecords.map((industry, idx) => {
                  const isOrange = idx % 2 === 1;
                  return (
                    <Link
                      key={industry.slug}
                      href={`/industries/${industry.slug}`}
                      className="glass-card flex flex-col gap-3 rounded-2xl p-6 transition-all hover:-translate-y-0.5 hover:border-[#1274C0]/45"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                            isOrange
                              ? 'bg-[#FFF1E6] text-[#FF6C00]'
                              : 'bg-[#EAF3FE] text-[#1274C0]'
                          }`}
                        >
                          <Building2 className="h-4 w-4" />
                        </span>
                        <h3 className="font-display text-base font-extrabold text-[#002060]">
                          {industry.name}
                        </h3>
                      </div>
                      <p className="text-sm leading-relaxed text-[#4C6285]">
                        {industry.shortDescription}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 7. Development Process */}
        {isSectionEnabled('process') && (
          <section className="atmospheric-bg border-b border-[#DCE7F5] py-20">
            <div className="mx-auto max-w-7xl px-6">
              <div className="max-w-2xl">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF6C00]">
                  Development Process
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold tracking-tight text-[#002060] [text-wrap:balance]">
                  Structured Delivery From{' '}
                  <span className="text-[#1274C0]">Discovery to Launch</span>
                </h2>
              </div>

              <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {DEVELOPMENT_PROCESS.map((phase, idx) => (
                  <div
                    key={phase.step}
                    className="glass-card rounded-2xl p-6 transition-all hover:-translate-y-0.5 hover:border-[#1274C0]/45"
                  >
                    <div
                      className={`font-mono text-sm font-bold tabular-nums ${
                        idx % 2 === 1 ? 'text-[#FF6C00]' : 'text-[#1274C0]'
                      }`}
                    >
                      {phase.step}.
                    </div>
                    <h3 className="mt-2 font-display text-lg font-extrabold text-[#002060]">
                      {phase.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4C6285]">
                      {phase.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 8. Client Feedback / Testimonials */}
        {isSectionEnabled('testimonials') && (
          <section className="border-b border-[#DCE7F5] bg-white py-20">
            <div className="mx-auto max-w-7xl px-6">
              <div className="max-w-3xl">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF6C00]">
                  Client Feedback &amp; Partnerships
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold tracking-tight text-[#002060]">
                  Project Perspectives From{' '}
                  <span className="text-[#1274C0]">Our Client Partners</span>
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4C6285]">
                  Client perspectives and partner feedback across e-commerce,
                  real estate, voice rooms, and live streaming solutions.
                </p>
              </div>

              {testimonialRecords.length > 0 ? (
                <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {testimonialRecords.map((item, idx) => {
                    const initials = item.clientName
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((w) => w[0]?.toUpperCase() || '')
                      .join('');
                    return (
                      <article
                        key={item.id}
                        className="glass-card flex h-full flex-col justify-between rounded-2xl p-6 transition-all hover:-translate-y-0.5 hover:border-[#1274C0]/45"
                      >
                        <div>
                          <div className="flex items-center gap-3.5">
                            <span
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold text-white ${
                                idx % 2 === 1 ? 'service-tile-cyan' : 'service-tile-blue'
                              }`}
                            >
                              {initials}
                            </span>
                            <div>
                              <h3 className="font-display text-base font-extrabold text-[#002060]">
                                {item.clientName}
                              </h3>
                              <p className="text-xs font-semibold text-[#1274C0]">
                                {item.role} · {item.company}
                              </p>
                            </div>
                          </div>

                          {item.projectTitle && (
                            <div className="mt-4 text-xs font-bold text-[#002060]">
                              {item.projectTitle}
                            </div>
                          )}

                          <p className="mt-3 text-sm leading-relaxed text-[#4C6285]">
                            {item.quote}
                          </p>
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t border-[#E1EBF7] pt-4">
                          <Link
                            href="/portfolio"
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#1274C0] hover:text-[#FF6C00]"
                          >
                            <span>View Portfolio</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                  {CLIENT_PARTNERS.map((partner, idx) => (
                    <article
                      key={partner.name}
                      className="glass-card flex h-full flex-col justify-between rounded-2xl p-6 transition-all hover:-translate-y-0.5 hover:border-[#1274C0]/45"
                    >
                      <div>
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold text-white ${
                              idx % 2 === 1 ? 'service-tile-cyan' : 'service-tile-blue'
                            }`}
                          >
                            {partner.initials}
                          </span>
                          <div>
                            <h3 className="font-display text-base font-extrabold text-[#002060]">
                              {partner.name}
                            </h3>
                            <p className="text-xs font-semibold text-[#1274C0]">
                              {partner.designation}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 text-xs font-bold text-[#002060]">
                          {partner.industryOrProject}
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-[#4C6285]">
                          {partner.testimonialDraft}
                        </p>
                      </div>

                      <div className="mt-6 space-y-3 border-t border-[#E1EBF7] pt-4">
                        <div className="text-[11px] font-semibold text-[#5E7497]">
                          {partner.draftBadge}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            href={`/portfolio/${partner.projectSlug}`}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#1274C0] hover:text-[#FF6C00]"
                          >
                            <span>View Project</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                          {partner.externalUrl && (
                            <a
                              href={partner.externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open external link for ${partner.name}`}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4C6285] hover:text-[#1274C0]"
                            >
                              <span>Live</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* 9. Latest Blog Articles */}
        {isSectionEnabled('blogs') && (
          <section className="atmospheric-bg border-b border-[#DCE7F5] py-20">
            <div className="mx-auto max-w-7xl px-6">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF6C00]">
                    Latest Articles
                  </p>
                  <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold tracking-tight text-[#002060]">
                    Insights &amp;{' '}
                    <span className="text-[#1274C0]">Project Spotlights</span>
                  </h2>
                </div>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#1274C0] transition-colors hover:text-[#FF6C00] shrink-0"
                >
                  <span>Read All Articles</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                {latestBlogs.map((post) => (
                  <article
                    key={post.slug}
                    className="glass-card group flex flex-col overflow-hidden rounded-2xl transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1274C0]/45"
                  >
                    <Link
                      href={`/blog/${post.slug}`}
                      className="block border-b border-[#DCE7F5]"
                    >
                      <BlogArticleVisual article={post} />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#4C6285]">
                          <span className="font-bold text-[#1274C0]">
                            {post.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{post.publishedAt}</span>
                          <span aria-hidden="true">·</span>
                          <span>{post.readingTime}</span>
                        </div>
                        <h3 className="mt-3 font-display text-lg font-extrabold leading-snug text-[#002060] transition-colors group-hover:text-[#1274C0]">
                          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#4C6285]">
                          {post.excerpt}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-[#E1EBF7] pt-4 text-xs text-[#4C6285]">
                        <span className="font-medium">{post.author}</span>
                        <Link
                          href={`/blog/${post.slug}`}
                          className="font-bold text-[#1274C0] hover:text-[#FF6C00]"
                        >
                          Read More →
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 10. Request A Quote CTA */}
        {isSectionEnabled('quote') && (
          <section
            id="quote-section"
            className="atmospheric-quote-bg border-b border-[#DCE7F5] py-20 lg:py-24"
          >
            <div className="mx-auto max-w-4xl px-6">
              <QuoteForm />
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}

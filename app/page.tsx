import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Compass,
  ExternalLink,
  Handshake,
  Laptop,
  Layers,
  MessageCircle,
  Smartphone,
  TrendingUp,
  Users,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BrandLogo from '@/components/BrandLogo';
import QuoteForm from '@/components/QuoteForm';
import ServiceCard from '@/components/ServiceCard';
import PortfolioCard from '@/components/PortfolioCard';
import TechStackExplorer from '@/components/TechStackExplorer';
import { BlogArticleVisual } from '@/components/ProjectVisual';
import {
  BLOG_ARTICLES,
  CLIENT_PARTNERS,
  COMPANY_INFO,
  DEVELOPMENT_PROCESS,
  INDUSTRIES_SERVED,
  PORTFOLIO_PROJECTS,
  SERVICES,
  WHY_CHOOSE_PILLARS,
} from '@/lib/stackearn-data';

const WHY_ICONS = {
  Users,
  Layers,
  Compass,
  Handshake,
};

const HERO_FEATURES = [
  {
    icon: Laptop,
    label: 'Professional Website Design',
    iconColor: 'text-[#0B6EFD]',
  },
  {
    icon: Smartphone,
    label: 'Mobile Responsive',
    iconColor: 'text-[#0B6EFD]',
  },
  {
    icon: TrendingUp,
    label: 'SEO Ready',
    iconColor: 'text-[#0B6EFD]',
  },
  {
    icon: MessageCircle,
    label: 'WhatsApp Integration',
    iconColor: 'text-[#25D366]',
  },
];

export default function HomePage() {
  const latestBlogs = BLOG_ARTICLES.slice(0, 3);

  return (
    <div className="flex min-h-screen flex-col bg-[#050816] text-white">
      <Navbar />

      <main className="flex-1">
        {/* 1. Hero Section — Exact Reference Corporate Studio Layout */}
        <section className="relative overflow-hidden border-b border-[#1B2B43] bg-gradient-to-r from-[#F6F9FE] via-[#F1F6FD] to-[#16366B] text-[#07183B]">
          <div className="relative mx-auto max-w-[1560px] bg-gradient-to-r from-[#F6F9FE] via-[#F2F6FD] to-[#DDE8F8]">
            {/* Subtle Bottom-Left Corner Accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-[#D9E8FF]/70 blur-xl"
            />

            {/* Top-Left Curved Dark-Navy Crest with Original StackEarn Logo */}
            <div className="relative z-20 inline-flex items-center rounded-br-[88px] bg-[#06183A] px-6 py-3.5 shadow-[0_10px_30px_rgba(6,24,58,0.18)] sm:rounded-br-[110px] sm:px-9 sm:py-4 lg:absolute lg:left-0 lg:top-0">
              <Link
                href="/"
                aria-label="StackEarn IT Solutions"
                className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C8F0]"
              >
                <BrandLogo variant="footer" />
              </Link>
            </div>

            {/* Desktop Right-Side Laptop, Mobile & Blurred Office Studio Visual */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-[56%] xl:w-[55%] overflow-hidden"
            >
              <Image
                src="/images/hero-stackearn-laptop-mobile.png"
                alt="StackEarn IT Solutions business website displayed on laptop and smartphone"
                fill
                priority
                sizes="58vw"
                referrerPolicy="no-referrer"
                className="object-cover object-[72%_46%] xl:object-[right_46%]"
              />
              {/* Seamless Left Frost Blend into Content Column */}
              <div className="absolute inset-y-0 left-0 w-32 xl:w-44 bg-gradient-to-r from-[#F4F8FD] via-[#F4F8FD]/75 to-transparent" />
              {/* Ultrawide Right Edge Feather */}
              <div className="hidden 2xl:block absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#16366B] to-transparent" />
            </div>

            {/* Main Foreground Content Container */}
            <div className="relative z-10 mx-auto max-w-7xl px-6 pb-12 pt-6 sm:pb-14 sm:pt-8 lg:min-h-[600px] lg:pb-16 lg:pt-24 xl:min-h-[640px] xl:pt-26">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="flex flex-col gap-5 sm:gap-6 lg:col-span-6">
                <h1 className="font-display text-[clamp(2.25rem,4.3vw,3.85rem)] font-extrabold leading-[1.06] tracking-tight text-[#07183B]">
                  Grow Your
                  <br />
                  Business{' '}
                  <span className="relative inline-block text-[#0B6EFD]">
                    Online
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-1.5 left-0 right-0 h-2.5 rounded-[50%] border-t-[4px] border-[#FF7A00] -rotate-[1.2deg]"
                    />
                  </span>
                </h1>

                <p className="max-w-[44ch] text-base font-medium leading-relaxed text-[#14274E] sm:text-[1.15rem]">
                  Get a professional website for your business and reach more
                  customers, build trust, and generate real enquiries.
                </p>

                {/* 4 Feature Highlights with Hairline Dividers */}
                <div className="grid max-w-xl grid-cols-2 gap-4 py-1 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-[#C8D6EA]">
                  {HERO_FEATURES.map((feat, idx) => {
                    const Icon = feat.icon;
                    return (
                      <div
                        key={feat.label}
                        className={`flex flex-col items-center text-center gap-1.5 ${
                          idx === 0
                            ? 'sm:pr-3'
                            : idx === HERO_FEATURES.length - 1
                              ? 'sm:pl-3'
                              : 'sm:px-3'
                        }`}
                      >
                        <Icon
                          className={`h-7 w-7 stroke-[2] ${feat.iconColor}`}
                        />
                        <span className="text-xs font-bold leading-snug text-[#07183B] sm:text-[13px]">
                          {feat.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Functional CTA Buttons */}
                <div className="flex flex-wrap items-center gap-3.5 pt-1 sm:gap-4">
                  <Link
                    href="#quote-section"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF7300] px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_28px_-8px_rgba(255,115,0,0.52)] transition-all duration-150 hover:bg-[#EA6500] sm:text-[15px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6EFD]"
                  >
                    <span>Get Your Website Today</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <a
                    href={COMPANY_INFO.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 rounded-xl border-2 border-[#07183B] bg-white px-6 py-3 text-sm font-bold text-[#07183B] transition-colors duration-150 hover:bg-[#ECF3FC] sm:text-[15px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6EFD]"
                  >
                    <MessageCircle className="h-5 w-5 text-[#25D366]" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>

                {/* Starting Price Callout */}
                <div className="flex flex-wrap items-baseline gap-2.5 pt-1">
                  <span className="font-display text-lg font-extrabold text-[#07183B] sm:text-xl">
                    Starting at Just
                  </span>
                  <span className="relative inline-block font-display text-3xl font-extrabold leading-none text-[#FF7A00] tabular-nums sm:text-[2.4rem]">
                    ₹9,950
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-2 left-0 right-0 h-2.5 rounded-[50%] border-t-[4px] border-[#FF7A00] -rotate-[1.5deg]"
                    />
                  </span>
                </div>
              </div>

              {/* Tablet & Mobile Right-Side Laptop/Mobile Visual */}
              <div className="lg:hidden">
                <div className="relative overflow-hidden rounded-2xl border border-[#CBD8EC] bg-white shadow-[0_18px_46px_rgba(7,24,59,0.14)]">
                  <Image
                    src="/images/hero-stackearn-laptop-mobile.png"
                    alt="StackEarn IT Solutions business website displayed on laptop and smartphone"
                    width={974}
                    height={887}
                    priority
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    referrerPolicy="no-referrer"
                    className="h-auto w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
          </div>
        </section>

        {/* 2. Services Overview (All 11 Services) */}
        <section className="border-b border-[#1B2B43] bg-[#080E20] py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00C8F0]">
                  Our Services
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.6rem)] font-extrabold tracking-tight text-white [text-wrap:balance]">
                  End-to-End{' '}
                  <span className="text-[#00C8F0]">Engineering &amp; Digital</span>{' '}
                  Services
                </h2>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#00C8F0] transition-colors hover:text-white shrink-0"
              >
                <span>Explore All {SERVICES.length} Services</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((service) => (
                <ServiceCard key={service.slug} service={service} />
              ))}
            </div>
          </div>
        </section>

        {/* 3. Why Choose StackEarn */}
        <section className="atmospheric-bg border-b border-[#1B2B43] py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="font-display text-[clamp(1.75rem,3vw,2.6rem)] font-extrabold tracking-tight text-white [text-wrap:balance]">
                Why Choose{' '}
                <span className="text-[#00C8F0]">{COMPANY_INFO.name}</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#AAB8CC] sm:text-base">
                We combine practical product design, reliable software
                architecture, and responsive client communication from initial
                scoping through production deployment.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_CHOOSE_PILLARS.map((pillar) => {
                const Icon = WHY_ICONS[pillar.iconName];
                return (
                  <article
                    key={pillar.title}
                    className="glass-card flex flex-col gap-4 rounded-xl p-6 transition-colors hover:border-[#00C8F0]/55"
                  >
                    <div className="flex items-center gap-4">
                      <span className="glow-tile flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white">
                        <Icon className="h-6 w-6" />
                      </span>
                      <h3 className="font-display text-base font-bold leading-snug text-white">
                        {pillar.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-[#AAB8CC]">
                      {pillar.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Technology Expertise */}
        <section className="border-b border-[#1B2B43] bg-[#080E20] py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-10 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00C8F0]">
                Technology Expertise
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold tracking-tight text-white">
                Modern Proven{' '}
                <span className="text-[#00C8F0]">Technologies</span>
              </h2>
            </div>

            <TechStackExplorer />
          </div>
        </section>

        {/* 5. Featured Portfolio (All 6 Real Projects with Project-Specific Visuals) */}
        <section className="atmospheric-bg border-b border-[#1B2B43] py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00C8F0]">
                  Featured Portfolio
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.6rem)] font-extrabold tracking-tight text-white [text-wrap:balance]">
                  Real Websites &amp;{' '}
                  <span className="text-[#00C8F0]">Mobile Applications</span>
                </h2>
              </div>
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#00C8F0] transition-colors hover:text-white shrink-0"
              >
                <span>Open Full Portfolio</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {PORTFOLIO_PROJECTS.map((project) => (
                <PortfolioCard key={project.slug} project={project} />
              ))}
            </div>
          </div>
        </section>

        {/* 6. Industries We Serve */}
        <section className="border-b border-[#1B2B43] bg-[#080E20] py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00C8F0]">
                  Industries We Serve
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold tracking-tight text-white">
                  Focused{' '}
                  <span className="text-[#00C8F0]">Industry Solutions</span>
                </h2>
              </div>
              <Link
                href="/industries"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#00C8F0] transition-colors hover:text-white shrink-0"
              >
                <span>Explore Dedicated Industry Pages</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {INDUSTRIES_SERVED.map((industry) => (
                <div
                  key={industry.name}
                  className="glass-card flex flex-col gap-3 rounded-xl p-6 transition-colors hover:border-[#00C8F0]/50"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#1B2B43] bg-[#050816] text-[#00C8F0]">
                      <Building2 className="h-4 w-4" />
                    </span>
                    <h3 className="font-display text-base font-bold text-white">
                      {industry.name}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-[#AAB8CC]">
                    {industry.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Development Process */}
        <section className="atmospheric-bg border-b border-[#1B2B43] py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00C8F0]">
                Development Process
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold tracking-tight text-white [text-wrap:balance]">
                Structured Delivery From{' '}
                <span className="text-[#00C8F0]">Discovery to Launch</span>
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {DEVELOPMENT_PROCESS.map((phase) => (
                <div
                  key={phase.step}
                  className="glass-card rounded-xl p-6 transition-colors hover:border-[#00C8F0]/50"
                >
                  <div className="font-mono text-sm font-semibold text-[#00C8F0]">
                    {phase.step}.
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-white">
                    {phase.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#AAB8CC]">
                    {phase.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Client Testimonial Drafts (Industry-Specific, Pending Client Approval, Zero Fake Stars) */}
        <section className="border-b border-[#1B2B43] bg-[#080E20] py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00C8F0]">
                Client Feedback &amp; Partnerships
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold tracking-tight text-white">
                Project Perspectives From{' '}
                <span className="text-[#00C8F0]">Our Client Partners</span>
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#AAB8CC]">
                Below are project-specific testimonial drafts prepared for our
                clients across real estate, e-commerce, voice chat, and live
                streaming platforms. Each entry remains clearly marked as a
                draft until formally approved for publication by the client.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {CLIENT_PARTNERS.map((partner) => (
                <article
                  key={partner.name}
                  className="glass-card flex h-full flex-col justify-between rounded-xl p-6 transition-colors hover:border-[#00C8F0]/50"
                >
                  <div>
                    <div className="flex items-center gap-3.5">
                      <span className="glow-tile flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold text-white">
                        {partner.initials}
                      </span>
                      <div>
                        <h3 className="font-display text-base font-bold text-white">
                          {partner.name}
                        </h3>
                        <p className="text-xs text-[#00C8F0]">
                          {partner.designation}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 text-xs font-semibold text-white/95">
                      {partner.industryOrProject}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#AAB8CC]">
                      {partner.testimonialDraft}
                    </p>
                  </div>

                  <div className="mt-6 space-y-3 border-t border-[#1B2B43] pt-4">
                    <div className="text-[11px] font-medium text-[#AAB8CC]/85">
                      {partner.draftBadge}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={`/portfolio/${partner.projectSlug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#00C8F0] hover:text-white"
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
                          className="inline-flex items-center gap-1 text-[11px] text-[#AAB8CC] hover:text-white"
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
          </div>
        </section>

        {/* 9. Latest Blog Articles (With Unique Article Visuals) */}
        <section className="atmospheric-bg border-b border-[#1B2B43] py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00C8F0]">
                  Latest Articles
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold tracking-tight text-white">
                  Insights &amp;{' '}
                  <span className="text-[#00C8F0]">Project Spotlights</span>
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#00C8F0] transition-colors hover:text-white shrink-0"
              >
                <span>Read All Articles</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {latestBlogs.map((post) => (
                <article
                  key={post.slug}
                  className="glass-card group flex flex-col overflow-hidden rounded-xl transition-all duration-150 hover:-translate-y-0.5 hover:border-[#00C8F0]/55"
                >
                  <Link
                    href={`/blog/${post.slug}`}
                    className="block border-b border-[#1B2B43]"
                  >
                    <BlogArticleVisual article={post} />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#AAB8CC]">
                        <span className="font-semibold text-[#00C8F0]">
                          {post.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{post.publishedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.readingTime}</span>
                      </div>
                      <h3 className="mt-3 font-display text-lg font-bold leading-snug text-white transition-colors group-hover:text-[#00C8F0]">
                        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#AAB8CC]">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#1B2B43] pt-4 text-xs text-[#AAB8CC]">
                      <span>{post.author}</span>
                      <Link
                        href={`/blog/${post.slug}`}
                        className="font-semibold text-[#00C8F0] hover:text-white"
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

        {/* 10. Request A Quote CTA */}
        <section
          id="quote-section"
          className="atmospheric-quote-bg border-b border-[#1B2B43] py-20 lg:py-24"
        >
          <div className="mx-auto max-w-4xl px-6">
            <QuoteForm />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  Compass,
  ExternalLink,
  Handshake,
  Layers,
  Users,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import QuoteForm from '@/components/QuoteForm';
import ServiceCard from '@/components/ServiceCard';
import PortfolioCard from '@/components/PortfolioCard';
import TechStackExplorer from '@/components/TechStackExplorer';
import {
  BlogArticleVisual,
  HeroPlatformShowcase,
} from '@/components/ProjectVisual';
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

export default function HomePage() {
  const latestBlogs = BLOG_ARTICLES.slice(0, 3);

  return (
    <div className="flex min-h-screen flex-col bg-[#050816] text-white">
      <Navbar />

      <main className="flex-1">
        {/* 1. Hero Section (Expanded Right-Side Visual ~48% / 52% Split) */}
        <section className="atmospheric-bg relative overflow-hidden border-b border-[#1B2B43] py-14 lg:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 lg:grid-cols-[48fr_52fr] lg:gap-12">
            <div className="flex flex-col gap-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00C8F0]">
                {COMPANY_INFO.name} · Jaipur, India
              </p>

              <h1 className="font-display text-[clamp(2.15rem,4vw,3.35rem)] font-extrabold leading-[1.12] tracking-tight text-white [text-wrap:balance]">
                Building Digital Solutions That{' '}
                <span className="text-[#00C8F0]">Move Businesses Forward.</span>
              </h1>

              <p className="max-w-[56ch] text-base leading-relaxed text-[#AAB8CC] sm:text-lg">
                {COMPANY_INFO.name} delivers scalable websites, Android &amp;
                cross-platform mobile applications, custom CRM/ERP software,
                e-commerce platforms, and digital growth services tailored to
                modern businesses.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="#quote-section"
                  className="inline-flex items-center justify-center gap-2 rounded-lg btn-glow-primary px-6 py-3.5 text-sm font-semibold text-white transition-all duration-150 whitespace-nowrap shrink-0"
                >
                  <span>Start Your Project</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/portfolio"
                  className="inline-flex items-center justify-center rounded-lg border border-[#1B2B43] bg-[#0B1428] px-6 py-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:border-[#00C8F0] hover:bg-[#080E20] whitespace-nowrap shrink-0"
                >
                  Explore Our Portfolio
                </Link>
              </div>
            </div>

            <div className="w-full">
              <HeroPlatformShowcase />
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

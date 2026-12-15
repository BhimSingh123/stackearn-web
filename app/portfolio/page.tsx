import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Code2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PortfolioGridClient from '@/components/PortfolioGridClient';
import QuoteForm from '@/components/QuoteForm';
import { COMPANY_INFO } from '@/lib/stackearn-data';
import {
  getPublishedPageBySlug,
  getPublishedProjects,
} from '@/lib/server/cms-public';
import { mapProjectRecordToPortfolio } from '@/lib/server/public-mappers';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug('portfolio');
  return {
    title: page?.seoTitle || 'Portfolio',
    description:
      page?.metaDescription ||
      'Explore real StackEarn IT Solutions projects: Tirthankara e-commerce, Beego Live, Bindash Voice / Bindas Family Agency, Rihanta Estates, Jeeva Estates, and Property & Visitor Management.',
    alternates: {
      canonical: page?.canonicalUrl || '/portfolio',
    },
    openGraph: {
      title: page?.seoTitle || `Portfolio | ${COMPANY_INFO.name}`,
      description:
        page?.metaDescription ||
        'Real websites and mobile applications delivered by StackEarn IT Solutions across e-commerce, live streaming, voice rooms, and real estate.',
    },
  };
}

export default async function PortfolioPage() {
  const [page, projectRecords] = await Promise.all([
    getPublishedPageBySlug('portfolio'),
    getPublishedProjects(),
  ]);
  const projects = projectRecords.map(mapProjectRecordToPortfolio);

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://stackearn.com/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Portfolio',
        item: 'https://stackearn.com/portfolio',
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFF] text-[#002060]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Navbar />

      <main className="flex-1">
        {/* 1. Portfolio Hero Section */}
        <section className="relative overflow-hidden border-b border-[#DCE7F5] bg-gradient-to-br from-[#FFFFFF] via-[#F2F7FE] to-[#DCE8FA] py-12 lg:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-[#1274C0]/10 blur-3xl"
          />

          <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-6 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-3">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF6C00]">
                  {page?.heroBadge || 'Portfolio & Case Studies'}
                </p>
                <span
                  aria-hidden="true"
                  className="h-[2px] w-10 rounded-full bg-[#FF6C00]"
                />
              </div>

              <h1 className="mt-3 font-display text-[clamp(2.1rem,3.8vw,3.25rem)] font-extrabold leading-[1.12] tracking-tight text-[#002060] [text-wrap:balance]">
                {page?.heroHeadline || (
                  <>
                    Real Websites &amp;
                    <br />
                    <span className="text-[#1274C0]">Mobile Applications</span>
                  </>
                )}
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#385073]">
                {page?.heroDescription ||
                  `Explore verified websites and Google Play mobile applications associated with ${COMPANY_INFO.name} across e-commerce, live streaming, voice party rooms, and real estate.`}
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white/80 p-2 shadow-[0_22px_50px_rgba(0,32,96,0.09)]">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl">
                  <Image
                    src="/images/hero-stackearn-light-showcase.png"
                    alt="StackEarn IT Solutions web applications, mobile apps, CRM portals, and e-commerce projects showcase"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    referrerPolicy="no-referrer"
                    className="object-cover object-center"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Category Filters & 3-Column Portfolio Grid */}
        <section className="border-b border-[#DCE7F5] bg-white py-12 lg:py-16">
          <div className="mx-auto max-w-7xl px-6">
            <PortfolioGridClient projects={projects} />

            {/* Dark Navy-to-Blue Bottom CTA Banner */}
            <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl bg-gradient-to-r from-[#002060] via-[#0B3C8D] to-[#1274C0] p-6 text-white shadow-[0_20px_48px_rgba(0,32,96,0.2)] sm:p-8 lg:flex-row lg:items-center">
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white">
                  <Code2 className="h-7 w-7 text-[#FF8A2E]" />
                </span>
                <div className="border-white/20 sm:border-l sm:pl-5">
                  <h2 className="font-display text-xl font-extrabold sm:text-2xl">
                    Have a Project in Mind?
                  </h2>
                  <p className="mt-1 text-sm text-white/85">
                    Let&rsquo;s build a powerful and result-driven digital
                    solution for your business.
                  </p>
                </div>
              </div>

              <Link
                href="#quote-section"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl btn-orange-primary px-6 py-3 text-sm font-bold text-white transition-all whitespace-nowrap shrink-0 lg:w-auto"
              >
                <span>Start Your Project</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* 3. Quote Form */}
        <section
          id="quote-section"
          className="atmospheric-quote-bg border-b border-[#DCE7F5] py-16 lg:py-20"
        >
          <div className="mx-auto max-w-4xl px-6">
            <QuoteForm
              headingPrefix="Start Your Next"
              headingHighlight="Digital Project"
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

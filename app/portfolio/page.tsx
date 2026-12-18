import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Code2, Layers } from 'lucide-react';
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
      'Explore real StackEarn IT Solutions projects: TennisKhelo, ZIGO Live, Bindash Voice, GHP Society Management, Taximo, TradeZeeni, Shorts Downloader, Tirthankara, Ethno Shop, and enterprise software.',
    alternates: {
      canonical: page?.canonicalUrl || '/portfolio',
    },
    openGraph: {
      title: page?.seoTitle || `Portfolio | ${COMPANY_INFO.name}`,
      description:
        page?.metaDescription ||
        'A showcase of real-world mobile applications, web platforms, enterprise software, and digital solutions built by StackEarn IT Solutions.',
    },
  };
}

function renderStyledPortfolioHeadline(raw?: string) {
  if (!raw || raw === 'Real Websites & Mobile Applications') {
    return (
      <>
        Our Mobile Apps &amp; Websites{' '}
        <span className="text-[#1274C0]">Portfolio</span>
      </>
    );
  }
  const words = raw.trim().split(/\s+/);
  if (words.length > 1) {
    const last = words.pop();
    return (
      <>
        {words.join(' ')}{' '}
        <span className="text-[#1274C0]">{last}</span>
      </>
    );
  }
  return raw;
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
        {/* 1. Centered Portfolio Hero Section matching reference layout */}
        <section className="relative overflow-hidden border-b border-[#DCE7F5] bg-gradient-to-b from-[#FFFFFF] via-[#F2F7FE] to-[#FFFFFF] py-12 lg:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-[#1274C0]/10 blur-3xl"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 left-0 h-16 w-full text-[#EAF3FE]/85"
          >
            <path
              fill="currentColor"
              d="M0,64 C320,120 580,12 960,72 C1200,110 1350,48 1440,36 L1440,120 L0,120 Z"
            />
          </svg>

          <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FED7AA] bg-[#FFF6EE] px-4 py-1.5 text-xs font-extrabold text-[#D95800] shadow-xs">
              <Layers className="h-3.5 w-3.5 text-[#FF6C00]" />
              <span>{page?.heroBadge || 'Our Portfolio'}</span>
            </span>

            <h1 className="mt-4 font-display text-[clamp(2.15rem,4vw,3.3rem)] font-extrabold leading-[1.13] tracking-tight text-[#002060] [text-wrap:balance]">
              {renderStyledPortfolioHeadline(page?.heroHeadline)}
            </h1>

            <p className="mx-auto mt-3.5 max-w-2xl text-base leading-relaxed text-[#4C6285] sm:text-lg">
              {page?.heroDescription ||
                `A showcase of real-world mobile applications, web platforms, enterprise software, and digital solutions built by ${COMPANY_INFO.name}.`}
            </p>
          </div>
        </section>

        {/* 2. Category Filters & 2-Column Showcase Grid */}
        <section className="border-b border-[#DCE7F5] bg-white py-10 lg:py-14">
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

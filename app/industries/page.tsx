import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  GraduationCap,
  HeartPulse,
  Radio,
  ShoppingBag,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import QuoteForm from '@/components/QuoteForm';
import { COMPANY_INFO } from '@/lib/stackearn-data';
import type { IndustryIconName } from '@/lib/industries-data';
import {
  getPublishedIndustries,
  getPublishedPageBySlug,
} from '@/lib/server/cms-public';
import { mapIndustryRecordToItem } from '@/lib/server/public-mappers';

export const dynamic = 'force-dynamic';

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

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug('industries');
  return {
    title: page?.seoTitle || 'Industries We Serve',
    description:
      page?.metaDescription ||
      'Explore tailored software, web platform, and mobile app solutions by StackEarn IT Solutions across Healthcare, E-commerce, Real Estate, Live Streaming, and Education.',
    alternates: {
      canonical: page?.canonicalUrl || '/industries',
    },
    openGraph: {
      title: page?.seoTitle || `Industries We Serve | ${COMPANY_INFO.name}`,
      description:
        page?.metaDescription ||
        'Industry-focused engineering across Healthcare, E-commerce, Real Estate, Live Streaming, and Education.',
      url: '/industries',
      type: 'website',
    },
  };
}

export default async function IndustriesPage() {
  const [page, industryRecords] = await Promise.all([
    getPublishedPageBySlug('industries'),
    getPublishedIndustries(),
  ]);
  const industries = industryRecords.map(mapIndustryRecordToItem);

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
        name: 'Industries',
        item: 'https://stackearn.com/industries',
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
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <nav
              aria-label="Breadcrumb"
              className="mb-5 flex items-center gap-2 text-xs text-[#4C6285]"
            >
              <Link href="/" className="hover:text-[#1274C0]">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#1274C0]">Industries</span>
            </nav>

            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
              {page?.heroBadge || `${COMPANY_INFO.name} · Sector Expertise`}
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-[clamp(2rem,3.8vw,3.2rem)] font-extrabold leading-[1.15] tracking-tight text-[#002060] [text-wrap:balance]">
              {page?.heroHeadline || (
                <>
                  Digital Products Built Around Real{' '}
                  <span className="text-[#1274C0]">Industry Workflows</span>
                </>
              )}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#4C6285]">
              {page?.heroDescription ||
                `${COMPANY_INFO.positioning} Explore how StackEarn IT Solutions adapts web platforms, mobile apps, CRM workflows, and automation across focused industries.`}
            </p>
          </div>
        </section>

        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              {industries.map((industry) => {
                const Icon = INDUSTRY_ICONS[industry.iconName] || Building2;
                return (
                  <article
                    key={industry.slug}
                    className="glass-card group flex flex-col overflow-hidden rounded-xl transition-all duration-150 hover:border-[#1274C0]/55 hover:shadow-[0_16px_36px_rgba(18,116,192,0.12)]"
                  >
                    <Link
                      href={`/industries/${industry.slug}`}
                      className="relative block aspect-video w-full overflow-hidden border-b border-[#DCE7F5] bg-[#EEF4FC]"
                    >
                      <Image
                        src={industry.heroImage.src}
                        alt={industry.heroImage.alt}
                        width={industry.heroImage.width}
                        height={industry.heroImage.height}
                        loading="lazy"
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col gap-4 p-6 sm:p-7">
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white ${
                            industry.accentVariant === 'cyan'
                              ? 'service-tile-cyan'
                              : 'service-tile-blue'
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <h2 className="font-display text-xl font-extrabold text-[#002060] transition-colors group-hover:text-[#1274C0]">
                            <Link href={`/industries/${industry.slug}`}>
                              {industry.name}
                            </Link>
                          </h2>
                          <p className="text-xs text-[#4C6285]">
                            {industry.shortDescription}
                          </p>
                        </div>
                      </div>

                      <p className="text-sm leading-relaxed text-[#385073]">
                        {industry.overview[0]}
                      </p>

                      <div className="grid grid-cols-1 gap-3 border-t border-[#DCE7F5] pt-4 sm:grid-cols-2">
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FF6C00]">
                            Key Challenge
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#4C6285]">
                            {industry.businessChallenges[0]}
                          </p>
                        </div>
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#1274C0]">
                            StackEarn Solution
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#4C6285]">
                            {industry.solutionSummary}
                          </p>
                        </div>
                      </div>

                      <div className="mt-auto pt-2">
                        <Link
                          href={`/industries/${industry.slug}`}
                          className="inline-flex items-center gap-2 text-sm font-semibold text-[#1274C0] transition-colors hover:text-[#FF6C00]"
                        >
                          <span>View Industry Details</span>
                          <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="quote-section"
          className="atmospheric-quote-bg border-b border-[#DCE7F5] py-20"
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

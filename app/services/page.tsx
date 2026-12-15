import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ServiceCard from '@/components/ServiceCard';
import QuoteForm from '@/components/QuoteForm';
import { COMPANY_INFO } from '@/lib/stackearn-data';
import {
  getPublishedPageBySlug,
  getPublishedServices,
} from '@/lib/server/cms-public';
import { mapServiceRecordToItem } from '@/lib/server/public-mappers';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug('services');
  return {
    title: page?.seoTitle || 'Services',
    description:
      page?.metaDescription ||
      'Explore all StackEarn IT Solutions services: Website Development, Mobile Apps, Custom Software, CRM & ERP, E-commerce, UI/UX Design, SEO & Digital Marketing, Meta Ads Management, IT Consulting, Cloud & Backend Solutions, and AI Development & Automation.',
    alternates: {
      canonical: page?.canonicalUrl || '/services',
    },
    openGraph: {
      title: page?.seoTitle || 'Services | StackEarn IT Solutions',
      description:
        page?.metaDescription ||
        'End-to-end software development, mobile applications, CRM/ERP systems, e-commerce platforms, SEO, Meta Ads, cloud consulting, and AI automation from StackEarn IT Solutions.',
    },
  };
}

const ENGAGEMENT_MODELS = [
  {
    name: 'Scoped Milestone Delivery',
    idealFor:
      'Corporate websites, e-commerce stores, and well-defined product launches',
    details: [
      'Upfront scope definition, UI/UX layout review, and milestone schedule',
      'Clear deliverables across design, engineering, and cross-device QA',
      'Clean source code handoff and production deployment support',
    ],
  },
  {
    name: 'Dedicated Engineering Partnership',
    idealFor:
      'Custom CRM/ERP platforms, mobile apps, and evolving digital products',
    details: [
      'Direct collaboration with StackEarn web, mobile, and backend engineers',
      'Iterative sprint reviews and structured requirements refinement',
      'Modular codebase architecture built for long-term maintainability',
    ],
  },
  {
    name: 'Growth, SEO & Campaign Retainer',
    idealFor:
      'Ongoing technical SEO, Meta Ads alignment, and post-launch platform care',
    details: [
      'Technical SEO audits, Schema.org hygiene, and metadata updates',
      'Facebook & Instagram Meta Ads setup paired with enquiry landing pages',
      'Regular platform maintenance, bug resolution, and feature updates',
    ],
  },
];

export default async function ServicesPage() {
  const [page, serviceRecords] = await Promise.all([
    getPublishedPageBySlug('services'),
    getPublishedServices(),
  ]);
  const services = serviceRecords.map(mapServiceRecordToItem);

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
        name: 'Services',
        item: 'https://stackearn.com/services',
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
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
              {page?.heroBadge || `${COMPANY_INFO.name} · Capabilities`}
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-[clamp(2rem,3.6vw,3.1rem)] font-extrabold leading-[1.15] tracking-tight text-[#002060] [text-wrap:balance]">
              {page?.heroHeadline || (
                <>
                  Full-Cycle{' '}
                  <span className="text-[#1274C0]">IT &amp; Software</span>{' '}
                  Services Built for Modern Businesses
                </>
              )}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#4C6285]">
              {page?.heroDescription ||
                `${COMPANY_INFO.positioning} Explore our ${services.length} core service disciplines across web, mobile, custom software, AI automation, digital growth, and cloud infrastructure.`}
            </p>
          </div>
        </section>

        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <ServiceCard key={service.slug} service={service} />
              ))}
            </div>
          </div>
        </section>

        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                Engagement Models
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#002060]">
                Structured Delivery Around Your Business Goals
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {ENGAGEMENT_MODELS.map((model, idx) => (
                <div
                  key={model.name}
                  className={`glass-card flex flex-col justify-between rounded-xl border-b-4 p-6 ${
                    idx % 2 === 0 ? 'border-b-[#1274C0]' : 'border-b-[#FF6C00]'
                  }`}
                >
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#002060]">
                      {model.name}
                    </h3>
                    <p className="mt-1.5 text-xs font-semibold text-[#1274C0]">
                      {model.idealFor}
                    </p>
                    <ul className="mt-5 space-y-2.5">
                      {model.details.map((detail) => (
                        <li
                          key={detail}
                          className="flex items-start gap-2.5 text-sm text-[#4C6285]"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1274C0]" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href="#quote-section"
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1274C0] transition-colors hover:text-[#FF6C00]"
                  >
                    <span>Discuss This Model</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ))}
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

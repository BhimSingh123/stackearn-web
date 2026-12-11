import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ServiceCard from '@/components/ServiceCard';
import QuoteForm from '@/components/QuoteForm';
import { COMPANY_INFO, SERVICES } from '@/lib/stackearn-data';

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Explore all 11 StackEarn IT Solutions services: Website Development, Mobile Apps, Custom Software, CRM & ERP, E-commerce, UI/UX Design, SEO & Digital Marketing, Meta Ads Management, IT Consulting, Cloud & Backend Solutions, and AI Development & Automation.',
  alternates: {
    canonical: '/services',
  },
  openGraph: {
    title: 'Services | StackEarn IT Solutions',
    description:
      'End-to-end software development, mobile applications, CRM/ERP systems, e-commerce platforms, SEO, Meta Ads, cloud consulting, and AI automation from StackEarn IT Solutions.',
  },
};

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

export default function ServicesPage() {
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
    <div className="flex min-h-screen flex-col bg-[#050816] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Header */}
        <section className="atmospheric-bg border-b border-[#1B2B43] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00C8F0]">
              {COMPANY_INFO.name} · Capabilities
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-[clamp(2rem,3.6vw,3.1rem)] font-extrabold leading-[1.15] tracking-tight text-white [text-wrap:balance]">
              Full-Cycle <span className="text-[#00C8F0]">IT &amp; Software</span>{' '}
              Services Built for Modern Businesses
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#AAB8CC]">
              {COMPANY_INFO.positioning} Explore our {SERVICES.length} core
              service disciplines across web, mobile, custom software, AI
              automation, digital growth, and cloud infrastructure.
            </p>
          </div>
        </section>

        {/* All Services Grid */}
        <section className="border-b border-[#1B2B43] bg-[#080E20] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((service) => (
                <ServiceCard key={service.slug} service={service} />
              ))}
            </div>
          </div>
        </section>

        {/* Engagement Models */}
        <section className="atmospheric-bg border-b border-[#1B2B43] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00C8F0]">
                Engagement Models
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white">
                Structured Delivery Around Your Business Goals
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {ENGAGEMENT_MODELS.map((model) => (
                <div
                  key={model.name}
                  className="glass-card flex flex-col justify-between rounded-xl p-6"
                >
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">
                      {model.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#00C8F0]">
                      {model.idealFor}
                    </p>
                    <ul className="mt-5 space-y-2.5">
                      {model.details.map((detail) => (
                        <li
                          key={detail}
                          className="flex items-start gap-2.5 text-sm text-[#AAB8CC]"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00C8F0]" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href="#quote-section"
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#00C8F0] hover:text-white"
                  >
                    <span>Discuss This Model</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Quote Section */}
        <section
          id="quote-section"
          className="atmospheric-quote-bg border-b border-[#1B2B43] py-20"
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

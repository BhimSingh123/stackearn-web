import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PortfolioGridClient from '@/components/PortfolioGridClient';
import QuoteForm from '@/components/QuoteForm';
import { COMPANY_INFO, PORTFOLIO_PROJECTS } from '@/lib/stackearn-data';

export const metadata: Metadata = {
  title: 'Portfolio',
  description:
    'Explore real StackEarn IT Solutions projects: Tirthankara e-commerce, Beego Live, Bindash Voice / Bindas Family Agency, Rihanta Estates, Jeeva Estates, and Property & Visitor Management.',
  alternates: {
    canonical: '/portfolio',
  },
  openGraph: {
    title: `Portfolio | ${COMPANY_INFO.name}`,
    description:
      'Real websites and mobile applications delivered by StackEarn IT Solutions across e-commerce, live streaming, voice rooms, and real estate.',
  },
};

export default function PortfolioPage() {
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
    <div className="flex min-h-screen flex-col bg-[#050816] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Navbar />

      <main className="flex-1">
        <section className="atmospheric-bg border-b border-[#1B2B43] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00C8F0]">
              Portfolio &amp; Case Studies
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-[clamp(2rem,3.6vw,3.1rem)] font-extrabold leading-[1.15] tracking-tight text-white [text-wrap:balance]">
              Real Websites &amp;{' '}
              <span className="text-[#00C8F0]">Mobile Applications</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#AAB8CC]">
              Explore verified websites and Google Play mobile applications
              associated with {COMPANY_INFO.name} across e-commerce, live
              streaming, voice party rooms, and real estate.
            </p>
          </div>
        </section>

        <section className="border-b border-[#1B2B43] bg-[#080E20] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <PortfolioGridClient projects={PORTFOLIO_PROJECTS} />
          </div>
        </section>

        <section
          id="quote-section"
          className="atmospheric-quote-bg border-b border-[#1B2B43] py-20"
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

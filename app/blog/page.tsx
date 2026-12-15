import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BlogExplorerClient from '@/components/BlogExplorerClient';
import { BLOG_ARTICLES, COMPANY_INFO } from '@/lib/stackearn-data';

export const metadata: Metadata = {
  title: 'Blog & Insights',
  description:
    'Technical guides, real project spotlights, mobile & Flutter engineering notes, CRM automation insights, SEO, and Meta Ads strategy from StackEarn IT Solutions.',
  alternates: {
    canonical: '/blog',
  },
  openGraph: {
    title: `Blog & Insights | ${COMPANY_INFO.name}`,
    description:
      'Practical engineering guides and project spotlights on website development, mobile apps, CRM automation, e-commerce, and technical SEO.',
  },
};

export default function BlogPage() {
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
        name: 'Blog',
        item: 'https://stackearn.com/blog',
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
              Blog &amp; Project Spotlights
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-[clamp(2rem,3.6vw,3.1rem)] font-extrabold leading-[1.15] tracking-tight text-[#002060] [text-wrap:balance]">
              Practical Guides on{' '}
              <span className="text-[#1274C0]">
                Software, Mobile &amp; Digital Growth
              </span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#4C6285]">
              Notes from {COMPANY_INFO.name} covering website architecture,
              mobile and Flutter builds, CRM/ERP automation, technical SEO,
              Meta Ads alignment, and real client project spotlights.
            </p>
          </div>
        </section>

        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <BlogExplorerClient articles={BLOG_ARTICLES} />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

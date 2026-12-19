import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Code2,
  GraduationCap,
  HeartPulse,
  HelpCircle,
  Info,
  Layers,
  Radio,
  ShoppingBag,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PortfolioCard from '@/components/PortfolioCard';
import ServiceCard from '@/components/ServiceCard';
import QuoteForm from '@/components/QuoteForm';
import { COMPANY_INFO } from '@/lib/stackearn-data';
import type { IndustryIconName } from '@/lib/industries-data';
import { isMongoConfigured } from '@/lib/server/mongo-connection';
import {
  getPublishedIndustries,
  getPublishedIndustryBySlug,
  getPublishedProjects,
  getPublishedServices,
} from '@/lib/server/cms-public';
import {
  mapIndustryRecordToItem,
  mapProjectRecordToPortfolio,
  mapServiceRecordToItem,
} from '@/lib/server/public-mappers';

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  if (!isMongoConfigured()) return [];
  try {
    const industries = await getPublishedIndustries();
    return industries.map((ind) => ({ slug: ind.slug }));
  } catch {
    return [];
  }
}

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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const record = await getPublishedIndustryBySlug(slug);
  if (!record) return { title: 'Industry Not Found' };
  const industry = mapIndustryRecordToItem(record);

  return {
    title: industry.seoTitle,
    description: industry.metaDescription,
    keywords: industry.keywords,
    alternates: {
      canonical: `/industries/${industry.slug}`,
    },
    openGraph: {
      title: industry.seoTitle,
      description: industry.metaDescription,
      url: `/industries/${industry.slug}`,
      type: 'website',
      images: [
        {
          url: industry.heroImage.src,
          width: industry.heroImage.width,
          height: industry.heroImage.height,
          alt: industry.heroImage.alt,
        },
      ],
    },
  };
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [record, allProjects, allServices] = await Promise.all([
    getPublishedIndustryBySlug(slug),
    getPublishedProjects(),
    getPublishedServices(),
  ]);
  if (!record) notFound();

  const industry = mapIndustryRecordToItem(record);
  const Icon = INDUSTRY_ICONS[industry.iconName] || Building2;
  const relatedProjects = allProjects
    .filter((p) => industry.relatedProjectSlugs.includes(p.slug))
    .map(mapProjectRecordToPortfolio);
  const relatedServices = allServices
    .filter((s) => industry.relatedServiceSlugs.includes(s.slug))
    .map(mapServiceRecordToItem);

  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${industry.name} Digital & Software Solutions`,
    description: industry.metaDescription,
    url: `https://stackearn.com/industries/${industry.slug}`,
    provider: {
      '@type': 'Organization',
      name: COMPANY_INFO.name,
      url: 'https://stackearn.com',
      email: COMPANY_INFO.email,
      telephone: COMPANY_INFO.phoneDisplay,
    },
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: industry.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };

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
      {
        '@type': 'ListItem',
        position: 3,
        name: industry.name,
        item: `https://stackearn.com/industries/${industry.slug}`,
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFF] text-[#002060]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([serviceJsonLd, faqJsonLd, breadcrumbJsonLd]),
        }}
      />
      <Navbar />

      <main className="flex-1">
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <nav
              aria-label="Breadcrumb"
              className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#4C6285]"
            >
              <Link href="/" className="hover:text-[#1274C0]">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <Link href="/industries" className="hover:text-[#1274C0]">
                Industries
              </Link>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#1274C0]">
                {industry.name}
              </span>
            </nav>

            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl text-white ${
                      industry.accentVariant === 'cyan'
                        ? 'service-tile-cyan'
                        : 'service-tile-blue'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                    Industry Solutions · {industry.name}
                  </span>
                </div>

                <h1 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-extrabold leading-[1.15] tracking-tight text-[#002060] [text-wrap:balance]">
                  {industry.heroHeadline}
                </h1>

                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#4C6285] sm:text-lg">
                  {industry.heroSummary}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link
                    href="#quote-section"
                    className="inline-flex items-center gap-2 rounded-lg btn-orange-primary px-6 py-3.5 text-sm font-semibold text-white whitespace-nowrap shrink-0"
                  >
                    <span>Get a Quote</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center rounded-lg border border-[#1274C0]/30 bg-white px-6 py-3.5 text-sm font-semibold text-[#002060] transition-colors hover:border-[#1274C0] hover:bg-[#F2F7FE] whitespace-nowrap shrink-0"
                  >
                    Book Industry Consultation
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white p-2 shadow-[0_18px_40px_rgba(0,32,96,0.09)]">
                  <Image
                    src={industry.heroImage.src}
                    alt={industry.heroImage.alt}
                    width={industry.heroImage.width}
                    height={industry.heroImage.height}
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    referrerPolicy="no-referrer"
                    className="h-full w-full rounded-xl object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 lg:grid-cols-12">
            <div className="glass-card rounded-xl p-7 sm:p-9 lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                Industry Overview
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060]">
                Technology Built for {industry.name} Teams
              </h2>
              <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#4C6285] sm:text-base">
                {industry.overview.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-xl p-7 sm:p-9 lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                Business Challenges
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060]">
                Operational Bottlenecks We Solve
              </h2>
              <ul className="mt-5 space-y-3.5">
                {industry.businessChallenges.map((challenge) => (
                  <li
                    key={challenge}
                    className="flex items-start gap-3 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] p-3.5 text-sm text-[#385073]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6C00]" />
                    <span>{challenge}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                Digital Solutions
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                What StackEarn Builds for {industry.name}
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {industry.digitalSolutions.map((solution) => (
                <div
                  key={solution.title}
                  className="glass-card rounded-xl p-6 transition-colors hover:border-[#1274C0]/55"
                >
                  <div className="flex items-center gap-2.5">
                    <Layers className="h-4 w-4 shrink-0 text-[#1274C0]" />
                    <h3 className="font-display text-lg font-bold text-[#002060]">
                      {solution.title}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#4C6285]">
                    {solution.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              <div className="glass-card rounded-xl p-7 sm:p-8 lg:col-span-6">
                <h2 className="font-display text-2xl font-extrabold text-[#002060]">
                  Key Features &amp; Deliverables
                </h2>
                <ul className="mt-5 space-y-3">
                  {industry.keyDeliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-[#385073]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1274C0]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 border-t border-[#DCE7F5] pt-6">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                    <Code2 className="h-4 w-4" />
                    <span>Relevant Technology Stack</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {industry.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] px-3 py-1.5 text-xs font-medium text-[#002060]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="glass-card overflow-hidden rounded-xl p-5 sm:p-6 lg:col-span-6">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                  Platform Showcase
                </div>
                <div className="relative mt-4 aspect-video w-full overflow-hidden rounded-xl border border-[#DCE7F5] bg-[#EEF4FC]">
                  <Image
                    src={industry.secondaryImage.src}
                    alt={industry.secondaryImage.alt}
                    width={industry.secondaryImage.width}
                    height={industry.secondaryImage.height}
                    loading="lazy"
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#4C6285]">
                  {industry.secondaryImage.caption}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                  Portfolio Evidence
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                  Relevant {industry.name} Experience
                </h2>
              </div>
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#1274C0] hover:text-[#FF6C00]"
              >
                <span>Open Full Portfolio</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {relatedProjects.length > 0 ? (
              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {relatedProjects.map((project) => (
                  <PortfolioCard key={project.slug} project={project} />
                ))}
              </div>
            ) : (
              <div className="glass-card mt-8 flex items-start gap-3 rounded-xl p-6 text-sm leading-relaxed text-[#4C6285]">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#1274C0]" />
                <p>{industry.portfolioEmptyNote}</p>
              </div>
            )}
          </div>
        </section>

        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                Delivery Process
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                How We Build {industry.name} Software
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {industry.processSteps.map((step) => (
                <div
                  key={step.step}
                  className="glass-card rounded-xl p-6 transition-colors hover:border-[#1274C0]/50"
                >
                  <div className="font-mono text-sm font-semibold text-[#FF6C00]">
                    {step.step}.
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-[#002060]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4C6285]">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-20">
          <div className="mx-auto max-w-5xl px-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
              <HelpCircle className="h-4 w-4" />
              <span>Frequently Asked Questions</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
              {industry.name} Technology FAQs
            </h2>

            <div className="mt-8 space-y-4">
              {industry.faqs.map((faq) => (
                <div key={faq.q} className="glass-card rounded-xl p-6">
                  <h3 className="font-display text-base font-bold text-[#002060] sm:text-lg">
                    {faq.q}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4C6285]">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                  Related Services
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                  Core Engineering Capabilities for {industry.name}
                </h2>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#1274C0] hover:text-[#FF6C00]"
              >
                <span>All {allServices.length} Services</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {relatedServices.map((service) => (
                <ServiceCard key={service.slug} service={service} />
              ))}
            </div>
          </div>
        </section>

        <section
          id="quote-section"
          className="atmospheric-quote-bg border-b border-[#DCE7F5] py-20"
        >
          <div className="mx-auto max-w-4xl px-6">
            <div className="mb-10 text-center">
              <h2 className="font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                Ready to Build Your {industry.name} Solution?
              </h2>
              <p className="mt-2 text-sm text-[#4C6285] sm:text-base">
                Share your goals and workflow requirements with{' '}
                {COMPANY_INFO.name} for a tailored consultation.
              </p>
            </div>
            <QuoteForm />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

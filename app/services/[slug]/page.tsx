import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Cpu,
  Layers,
  MessageCircle,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PortfolioCard from '@/components/PortfolioCard';
import QuoteForm from '@/components/QuoteForm';
import { ServiceHeroVisual } from '@/components/ProjectVisual';
import { COMPANY_INFO, resolveServiceBySlug } from '@/lib/stackearn-data';
import { isMongoConfigured } from '@/lib/server/mongo-connection';
import {
  getPublishedProjects,
  getPublishedServiceBySlug,
  getPublishedServices,
} from '@/lib/server/cms-public';
import {
  mapProjectRecordToPortfolio,
  mapServiceRecordToItem,
} from '@/lib/server/public-mappers';

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  if (!isMongoConfigured()) return [];
  try {
    const services = await getPublishedServices();
    return services.map((s) => ({ slug: s.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const legacy = resolveServiceBySlug(slug);
  const targetSlug = legacy.canonicalRedirectSlug || slug;
  const record = await getPublishedServiceBySlug(targetSlug);
  if (!record) return { title: 'Service Not Found' };

  return {
    title: record.seoTitle || record.title,
    description: record.metaDescription || record.summary,
    keywords: record.keywords,
    alternates: {
      canonical: `/services/${record.slug}`,
    },
    openGraph: {
      title: record.seoTitle || record.title,
      description: record.metaDescription || record.summary,
      url: `/services/${record.slug}`,
      type: 'website',
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const legacy = resolveServiceBySlug(slug);
  if (legacy.canonicalRedirectSlug) {
    permanentRedirect(`/services/${legacy.canonicalRedirectSlug}`);
  }

  const [record, allServices, allProjects] = await Promise.all([
    getPublishedServiceBySlug(slug),
    getPublishedServices(),
    getPublishedProjects(),
  ]);
  if (!record) notFound();

  const service = mapServiceRecordToItem(record);
  const relatedProjects = allProjects
    .filter((p) => service.relatedProjectSlugs.includes(p.slug))
    .map(mapProjectRecordToPortfolio);
  const relatedServices = allServices
    .filter((s) => s.slug !== service.slug)
    .slice(0, 3)
    .map(mapServiceRecordToItem);

  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.metaDescription,
    url: `https://stackearn.com/services/${service.slug}`,
    serviceType: service.title,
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
    mainEntity: service.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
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
        name: 'Services',
        item: 'https://stackearn.com/services',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: service.title,
        item: `https://stackearn.com/services/${service.slug}`,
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
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-22">
          <div className="mx-auto max-w-7xl px-6">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-xs text-[#4C6285]"
            >
              <Link href="/" className="hover:text-[#1274C0]">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <Link href="/services" className="hover:text-[#1274C0]">
                Services
              </Link>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#1274C0]">
                {service.title}
              </span>
            </nav>

            <div className="mt-6 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                  SERVICE {service.index} · {service.tagline}
                </p>
                <h1 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.15rem)] font-extrabold leading-[1.15] tracking-tight text-[#002060] [text-wrap:balance]">
                  {service.title}
                </h1>
                <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-[#4C6285]">
                  {service.overview}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link
                    href="#quote-section"
                    className="inline-flex items-center gap-2 rounded-lg btn-glow-primary px-6 py-3.5 text-sm font-semibold text-white transition-all"
                  >
                    <span>Discuss Your Project</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={
                      relatedProjects.length > 0
                        ? '#relevant-projects'
                        : '/portfolio'
                    }
                    className="inline-flex items-center rounded-lg border border-[#1274C0]/30 bg-white px-6 py-3.5 text-sm font-semibold text-[#002060] transition-colors hover:border-[#1274C0] hover:bg-[#F2F7FE]"
                  >
                    View Our Work
                  </Link>
                  {service.slug === 'website-development' && (
                    <Link
                      href="/website-development"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#FF6C00]/45 bg-[#FFF7F0] px-5 py-3.5 text-sm font-semibold text-[#FF6C00] transition-colors hover:bg-[#FF6C00] hover:text-white"
                    >
                      <span>Business Package Starting at ₹9,950*</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-6 border-t border-[#DCE7F5] pt-5 text-xs text-[#4C6285]">
                  <span className="inline-flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#1274C0]" />
                    <span>Engagement: {service.engagementModel}</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#FF6C00]" />
                    <span>Tailored Scope &amp; Transparent Delivery</span>
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <ServiceHeroVisual
                  slug={service.slug}
                  title={service.title}
                  shortTitle={service.shortTitle}
                  technologies={service.technologies}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                Service Overview
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                Understanding How {service.shortTitle} Drives Business Value
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="glass-card rounded-xl p-6 sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="service-tile-blue flex h-10 w-10 items-center justify-center rounded-lg text-white">
                    <Layers className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#002060]">
                    What This Service Covers
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#4C6285]">
                  {service.overviewDetails.whatItIs}
                </p>
              </div>

              <div className="glass-card rounded-xl p-6 sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="service-tile-cyan flex h-10 w-10 items-center justify-center rounded-lg text-white">
                    <Target className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#002060]">
                    Why Businesses Need It
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#4C6285]">
                  {service.overviewDetails.whyBusinessesNeedIt}
                </p>
              </div>

              <div className="glass-card rounded-xl p-6 sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="service-tile-cyan flex h-10 w-10 items-center justify-center rounded-lg text-white">
                    <Compass className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#002060]">
                    Business Problems It Solves
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#4C6285]">
                  {service.overviewDetails.problemsSolved}
                </p>
              </div>

              <div className="glass-card rounded-xl p-6 sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="service-tile-blue flex h-10 w-10 items-center justify-center rounded-lg text-white">
                    <Cpu className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#002060]">
                    How StackEarn Delivers
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#4C6285]">
                  {service.overviewDetails.howStackEarnDelivers}
                </p>
              </div>
            </div>

            <div className="glass-card mt-6 rounded-xl p-6 sm:p-7">
              <h3 className="font-display text-lg font-bold text-[#002060]">
                Organizations &amp; Teams That Benefit Most
              </h3>
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {service.overviewDetails.idealClients.map((client) => (
                  <li
                    key={client}
                    className="flex items-start gap-2.5 text-sm text-[#4C6285]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1274C0]" />
                    <span>{client}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                Deliverables
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                What We Deliver
              </h2>
              <ul className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {service.deliverables.map((item) => (
                  <li
                    key={item}
                    className="glass-card flex items-start gap-3 rounded-xl p-4"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1274C0]" />
                    <span className="text-sm leading-relaxed text-[#002060]">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div className="glass-card rounded-xl p-6 sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                  Technology &amp; Tools
                </p>
                <h2 className="mt-2 font-display text-xl font-bold text-[#002060]">
                  Technologies Used for {service.shortTitle}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#4C6285]">
                  Stack selection is finalized per project based on maintainability,
                  performance, and integration needs.
                </p>
                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  {service.technologies.map((tech) => (
                    <div
                      key={tech}
                      className="rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] px-3.5 py-2.5 text-sm font-medium text-[#1274C0]"
                    >
                      {tech}
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card rounded-xl p-6">
                <h3 className="font-display text-lg font-bold text-[#002060]">
                  Need Architecture Guidance First?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4C6285]">
                  Speak directly with {COMPANY_INFO.name} via{' '}
                  <a
                    href={`mailto:${COMPANY_INFO.email}`}
                    className="font-semibold text-[#1274C0] hover:underline"
                  >
                    {COMPANY_INFO.email}
                  </a>
                  , call{' '}
                  <a
                    href={COMPANY_INFO.phoneHref}
                    className="font-semibold text-[#1274C0] hover:underline"
                  >
                    {COMPANY_INFO.phoneDisplay}
                  </a>
                  , or explore our{' '}
                  <Link
                    href="/hire-me"
                    className="font-semibold text-[#FF6C00] hover:underline"
                  >
                    Hire StackEarn
                  </Link>{' '}
                  engagement options.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                Structured Workflow
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                Our {service.processSteps.length}-Step {service.shortTitle} Process
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {service.processSteps.map((phase) => (
                <div
                  key={phase.step}
                  className="glass-card flex flex-col gap-2.5 rounded-xl p-6"
                >
                  <span className="font-mono text-sm font-bold text-[#FF6C00]">
                    {phase.step}.
                  </span>
                  <h3 className="font-display text-base font-bold text-[#002060]">
                    {phase.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#4C6285]">
                    {phase.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {relatedProjects.length > 0 && (
          <section
            id="relevant-projects"
            className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-20"
          >
            <div className="mx-auto max-w-7xl px-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                    Relevant Project Showcase
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                    Selected StackEarn Work Related to {service.shortTitle}
                  </h2>
                </div>
                <Link
                  href="/portfolio"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1274C0] transition-colors hover:text-[#FF6C00] shrink-0"
                >
                  <span>Explore All Projects</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {relatedProjects.map((project) => (
                  <PortfolioCard key={project.slug} project={project} />
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                Common Questions
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                {service.shortTitle} Frequently Asked Questions
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {service.faqs.map((faq) => (
                <div key={faq.q} className="glass-card rounded-xl p-6">
                  <h3 className="font-display text-base font-bold text-[#002060]">
                    {faq.q}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4C6285]">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-14 border-t border-[#DCE7F5] pt-10">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-lg font-bold text-[#002060]">
                  Explore Related Services
                </h3>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1274C0] hover:text-[#FF6C00]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>All {allServices.length} Services</span>
                </Link>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
                {relatedServices.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/services/${rel.slug}`}
                    className="glass-card rounded-xl p-5 transition-colors hover:border-[#1274C0]/55"
                  >
                    <div className="font-mono text-xs font-semibold text-[#FF6C00]">
                      {rel.index}
                    </div>
                    <div className="mt-1.5 font-display text-base font-bold text-[#002060]">
                      {rel.title}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs text-[#4C6285]">
                      {rel.summary}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          id="quote-section"
          className="atmospheric-quote-bg border-b border-[#DCE7F5] py-20"
        >
          <div className="mx-auto max-w-4xl px-6 space-y-10">
            <div className="glass-card rounded-xl p-7 text-center sm:p-9">
              <h2 className="font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                Ready to Build Your Next{' '}
                <span className="text-[#1274C0]">Digital Solution?</span>
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#4C6285]">
                Discuss your {service.title.toLowerCase()} requirements with{' '}
                {COMPANY_INFO.name} for an honest technical scope review and
                tailored milestone proposal.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
                <a
                  href="#quote-form-anchor"
                  className="inline-flex items-center gap-2 rounded-lg btn-orange-primary px-5 py-3 text-sm font-semibold text-white"
                >
                  <span>Get a Quote</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  href="/contact"
                  className="inline-flex items-center rounded-lg border border-[#1274C0]/30 bg-white px-5 py-3 text-sm font-semibold text-[#002060] transition-colors hover:border-[#1274C0] hover:bg-[#F2F7FE]"
                >
                  Contact StackEarn
                </Link>
                <a
                  href={COMPANY_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Consultation</span>
                </a>
              </div>
            </div>

            <div id="quote-form-anchor">
              <QuoteForm
                headingPrefix="Start Your"
                headingHighlight={service.shortTitle}
                defaultService={service.title}
                subtitle={`Tell us about your ${service.title.toLowerCase()} requirements and our team at ${COMPANY_INFO.name} will prepare a tailored proposal.`}
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  Info,
  Layers,
  ShieldCheck,
  Target,
  UserCheck,
  Wrench,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PortfolioCard from '@/components/PortfolioCard';
import {
  PortfolioGalleryPanel,
  PortfolioProjectThumbnail,
} from '@/components/ProjectVisual';
import QuoteForm from '@/components/QuoteForm';
import {
  getPublishedProjectBySlug,
  getPublishedProjects,
} from '@/lib/server/cms-public';
import { mapProjectRecordToPortfolio } from '@/lib/server/public-mappers';
import { COMPANY_INFO } from '@/lib/stackearn-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const record = await getPublishedProjectBySlug(slug);
  if (!record) return { title: 'Case Study Not Found' };
  const project = mapProjectRecordToPortfolio(record);

  return {
    title: record.seoTitle || project.title,
    description: record.metaDescription || project.shortSummary,
    alternates: {
      canonical: `/portfolio/${project.slug}`,
    },
    openGraph: {
      title: record.seoTitle || `${project.title} | ${COMPANY_INFO.name} Portfolio`,
      description: record.metaDescription || project.shortSummary,
      ...(project.heroImage
        ? {
            images: [
              {
                url: project.heroImage.src,
                width: project.heroImage.width,
                height: project.heroImage.height,
                alt: project.heroImage.alt,
              },
            ],
          }
        : {}),
    },
  };
}

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [record, allProjectRecords] = await Promise.all([
    getPublishedProjectBySlug(slug),
    getPublishedProjects(),
  ]);
  if (!record) notFound();

  const project = mapProjectRecordToPortfolio(record);
  const relatedProjects = allProjectRecords
    .filter((p) => p.slug !== project.slug)
    .slice(0, 3)
    .map(mapProjectRecordToPortfolio);

  const isMobileApp =
    project.linkType === 'google-play' ||
    project.slug === 'property-visitor-management';

  const projectJsonLd = isMobileApp
    ? {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: project.title,
        applicationCategory: project.category,
        operatingSystem: 'Android',
        description: project.shortSummary,
        url:
          project.externalUrl ??
          `https://stackearn.com/portfolio/${project.slug}`,
        creator: {
          '@type': 'Organization',
          name: COMPANY_INFO.name,
        },
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        name: project.title,
        genre: project.category,
        description: project.shortSummary,
        url:
          project.externalUrl ??
          `https://stackearn.com/portfolio/${project.slug}`,
        creator: {
          '@type': 'Organization',
          name: COMPANY_INFO.name,
        },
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
        name: 'Portfolio',
        item: 'https://stackearn.com/portfolio',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: project.title,
        item: `https://stackearn.com/portfolio/${project.slug}`,
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFF] text-[#002060]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([projectJsonLd, breadcrumbJsonLd]),
        }}
      />
      <Navbar />

      <main className="flex-1">
        {/* 1 & 2 & 3 & 12: Hero Image, Project Name, Industry, Overview & External Link */}
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <nav aria-label="Breadcrumb" className="mb-4">
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#1274C0] transition-colors hover:text-[#FF6C00]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All Portfolio Projects</span>
              </Link>
            </nav>

            <div className="mt-4 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#FF6C00]">
                  {project.category}
                </div>

                <h1 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] font-extrabold leading-[1.15] tracking-tight text-[#002060]">
                  {project.title}
                </h1>

                <p className="mt-4 text-base leading-relaxed text-[#4C6285]">
                  {project.overview}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#DCE7F5] bg-white p-3.5 shadow-xs">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#1274C0]">
                      <Building2 className="h-3.5 w-3.5" />
                      <span>Industry</span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#002060]">
                      {project.industry}
                    </div>
                  </div>

                  {(project.client || project.association) && (
                    <div className="rounded-lg border border-[#DCE7F5] bg-white p-3.5 shadow-xs">
                      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#FF6C00]">
                        <UserCheck className="h-3.5 w-3.5" />
                        <span>
                          {project.client ? 'Client' : 'Association'}
                        </span>
                      </div>
                      <div className="mt-1 text-sm font-semibold text-[#002060]">
                        {project.client ?? project.association}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  {project.externalUrl && project.externalUrlLabel && (
                    <a
                      href={project.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg btn-glow-primary px-5 py-3 text-sm font-semibold text-white"
                    >
                      <span>{project.externalUrlLabel}</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  <Link
                    href="#quote-section"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#1274C0]/30 bg-white px-5 py-3 text-sm font-semibold text-[#002060] transition-colors hover:border-[#1274C0] hover:bg-[#F2F7FE]"
                  >
                    <span>Start Your Project</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="group relative aspect-video overflow-hidden rounded-xl border border-[#DCE7F5] bg-white shadow-[0_18px_42px_rgba(0,32,96,0.1)]">
                  <PortfolioProjectThumbnail project={project} size="hero" />
                </div>
                <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-[#4C6285]">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1274C0]" />
                  <span>{project.hasVerifiedAssetsNote}</span>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4, 5, 6, 7: Requirements, Objectives, Challenges & Solution Approach */}
        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-7">
              <div className="glass-card rounded-xl p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold text-[#002060]">
                  Business Requirements
                </h2>
                <ul className="mt-4 space-y-3">
                  {project.requirements.map((req) => (
                    <li
                      key={req}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#4C6285]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1274C0]" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="glass-card rounded-xl p-6 sm:p-8">
                <div className="flex items-center gap-2.5">
                  <Target className="h-5 w-5 text-[#FF6C00]" />
                  <h2 className="font-display text-xl font-bold text-[#002060]">
                    Project Objectives
                  </h2>
                </div>
                <ul className="mt-4 space-y-3">
                  {project.objectives.map((obj) => (
                    <li
                      key={obj}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#4C6285]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6C00]" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="glass-card rounded-xl p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold text-[#002060]">
                  Challenges &amp; Requirements Considerations
                </h2>
                <ul className="mt-4 space-y-3">
                  {project.challengesList.map((ch) => (
                    <li
                      key={ch}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#4C6285]"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1274C0]" />
                      <span>{ch}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-[#DCE7F5] pt-3 text-xs text-[#4C6285]">
                  {project.challengesNote}
                </p>
              </div>

              <div className="glass-card rounded-xl p-6 sm:p-8">
                <div className="flex items-center gap-2.5">
                  <Wrench className="h-5 w-5 text-[#1274C0]" />
                  <h2 className="font-display text-xl font-bold text-[#002060]">
                    Solution Approach
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#4C6285]">
                  {project.solutionDelivered}
                </p>
                <ul className="mt-4 space-y-2.5">
                  {project.solutionApproach.map((step) => (
                    <li
                      key={step}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#002060]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1274C0]" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 8 & 10: Key Features + Verified Technologies */}
            <div className="space-y-6 lg:col-span-5">
              <div className="glass-card rounded-xl p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold text-[#002060]">
                  Key Features
                </h2>
                <div className="mt-5 space-y-4">
                  {project.featureDetails.map((feat) => (
                    <div
                      key={feat.title}
                      className="rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] p-4"
                    >
                      <h3 className="font-display text-sm font-bold text-[#002060]">
                        {feat.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#4C6285]">
                        {feat.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card rounded-xl p-6 sm:p-8">
                <div className="flex items-center gap-2.5">
                  <Layers className="h-5 w-5 text-[#1274C0]" />
                  <h2 className="font-display text-xl font-bold text-[#002060]">
                    Verified Technology Stack
                  </h2>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.verifiedTechnologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[#DCE7F5] bg-[#EAF3FE] px-3 py-1.5 text-xs font-semibold text-[#1274C0]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="glass-card rounded-xl p-6 sm:p-8">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-[#FF6C00]" />
                  <h2 className="font-display text-xl font-bold text-[#002060]">
                    Outcome &amp; Metrics Policy
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#4C6285]">
                  {project.outcomesNote}
                </p>

                <Link
                  href="#quote-section"
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg btn-orange-primary px-5 py-3 text-sm font-semibold text-white"
                >
                  <span>Build a Similar Solution</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 9 & 11: Product Previews & Project Gallery */}
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                Visual Showcase &amp; Project Gallery
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060]">
                Interface &amp; Architecture Views for {project.title}
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {project.galleryItems.map((item) => (
                <div
                  key={item.title}
                  className="glass-card flex flex-col gap-3 rounded-xl p-4"
                >
                  <PortfolioGalleryPanel project={project} item={item} />
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#002060]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#4C6285]">
                      {item.caption}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 13: Related Projects */}
        <section className="border-b border-[#DCE7F5] bg-white py-16">
          <div className="mx-auto max-w-7xl px-6">
            <h2 className="font-display text-2xl font-extrabold text-[#002060]">
              Related StackEarn Projects
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {relatedProjects.map((rel) => (
                <PortfolioCard key={rel.slug} project={rel} />
              ))}
            </div>
          </div>
        </section>

        {/* 14: Start Your Project CTA */}
        <section
          id="quote-section"
          className="atmospheric-quote-bg border-b border-[#DCE7F5] py-20"
        >
          <div className="mx-auto max-w-4xl px-6">
            <QuoteForm
              headingPrefix="Start Your"
              headingHighlight="Project"
              subtitle={`Interested in a platform similar to ${project.title}? Share your scope and requirements below.`}
            />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

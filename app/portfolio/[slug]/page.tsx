import type { Metadata } from 'next';
import Image from 'next/image';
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
import PortfolioCard, { GooglePlayBadgeButton } from '@/components/PortfolioCard';
import {
  ProjectFrameVisual,
  ProjectGalleryGrid,
} from '@/components/PortfolioDeviceFrame';
import QuoteForm from '@/components/QuoteForm';
import { COMPANY_INFO } from '@/lib/stackearn-data';
import {
  isVerifiedPlayStoreUrl,
  isVerifiedWebsiteUrl,
} from '@/lib/portfolio-utils';
import { isMongoConfigured } from '@/lib/server/mongo-connection';
import {
  getPublishedProjectBySlug,
  getPublishedProjects,
} from '@/lib/server/cms-public';
import { mapProjectRecordToPortfolio } from '@/lib/server/public-mappers';

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  if (!isMongoConfigured()) return [];
  try {
    const projects = await getPublishedProjects();
    return projects.map((p) => ({ slug: p.slug }));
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
  const [record, allRecords] = await Promise.all([
    getPublishedProjectBySlug(slug),
    getPublishedProjects(),
  ]);
  if (!record) notFound();

  const project = mapProjectRecordToPortfolio(record);
  const relatedProjects = allRecords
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
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full border border-[#FED7AA] bg-[#FFF6EE] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#D95800]">
                    {project.category}
                  </span>
                  {project.platform && (
                    <span className="rounded-full border border-[#DCE7F5] bg-white px-3 py-1 text-xs font-semibold text-[#1274C0]">
                      {project.platform}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-4">
                  {project.iconUrl && (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white p-1.5 shadow-sm">
                      <Image
                        src={project.iconUrl}
                        alt={`${project.title} icon`}
                        width={64}
                        height={64}
                        sizes="64px"
                        referrerPolicy="no-referrer"
                        className="h-full w-full rounded-xl object-contain"
                      />
                    </div>
                  )}
                  <h1 className="font-display text-[clamp(1.9rem,3.5vw,2.9rem)] font-extrabold leading-[1.14] tracking-tight text-[#002060]">
                    {project.title}
                  </h1>
                </div>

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

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {isVerifiedPlayStoreUrl(project.googlePlayUrl) && (
                    <GooglePlayBadgeButton
                      url={project.googlePlayUrl!}
                      appName={project.title}
                    />
                  )}
                  {project.appStoreUrl && (
                    <a
                      href={project.appStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD9EE] bg-white px-4 text-xs font-bold text-[#002060] shadow-xs transition-colors hover:border-[#1274C0]"
                    >
                      <span>App Store</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#1274C0]" />
                    </a>
                  )}
                  {isVerifiedWebsiteUrl(project.websiteUrl) && (
                    <a
                      href={project.websiteUrl!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD9EE] bg-white px-4 text-xs font-bold text-[#002060] shadow-xs transition-colors hover:border-[#1274C0]"
                    >
                      <span>Visit Live Website</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#1274C0]" />
                    </a>
                  )}
                  <Link
                    href="#quote-section"
                    className="inline-flex h-[40px] items-center gap-2 rounded-xl btn-orange-primary px-5 text-xs font-bold text-white"
                  >
                    <span>Start Your Project</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-2xl border border-[#DCE7F5] bg-gradient-to-br from-white to-[#EEF5FF] p-4 shadow-[0_18px_42px_rgba(0,32,96,0.09)] sm:p-6">
                  <ProjectFrameVisual project={project} size="hero" />
                </div>
                <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-[#4C6285]">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1274C0]" />
                  <span>{project.hasVerifiedAssetsNote}</span>
                </p>
              </div>
            </div>
          </div>
        </section>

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

        {(project.galleryItems.length > 0 || project.heroImage) && (
          <section className="atmospheric-bg border-b border-[#DCE7F5] py-16">
            <div className="mx-auto max-w-7xl px-6">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                  Visual Showcase &amp; Project Gallery
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060]">
                  Screenshots &amp; Interface Views for {project.title}
                </h2>
                <p className="mt-1.5 text-xs text-[#4C6285]">
                  Click any screenshot below to inspect in full-screen zoom preview.
                </p>
              </div>

              <ProjectGalleryGrid project={project} />
            </div>
          </section>
        )}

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

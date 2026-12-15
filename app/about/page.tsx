import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Code2,
  Compass,
  Handshake,
  Layers,
  LayoutGrid,
  Mail,
  MapPin,
  Phone,
  Rocket,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import TechStackExplorer from '@/components/TechStackExplorer';
import { COMPANY_INFO } from '@/lib/stackearn-data';
import {
  getPublicNavigationAndFooter,
  getPublishedPageBySlug,
  getPublishedServices,
  getPublishedTeamMembers,
} from '@/lib/server/cms-public';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug('about');
  return {
    title: page?.seoTitle || 'About Us',
    description:
      page?.metaDescription ||
      'Learn about StackEarn IT Solutions, founded by Bhim Singh Saini in Jaipur, Rajasthan, India.',
    alternates: {
      canonical: page?.canonicalUrl || '/about',
    },
    openGraph: {
      title: page?.seoTitle || `About Us | ${COMPANY_INFO.name}`,
      description:
        page?.metaDescription ||
        'Meet StackEarn IT Solutions and Founder & CEO Bhim Singh Saini.',
    },
  };
}

const DEFAULT_CORE_PRINCIPLES = [
  {
    title: 'Engineering Clarity',
    description:
      'We recommend practical, maintainable technology stacks fitted directly to your business scope rather than unnecessary complexity.',
  },
  {
    title: 'Structured Execution',
    description:
      'Every engagement follows clear requirements scoping, responsive cross-device verification, and transparent client checkpoints.',
  },
  {
    title: 'User-First Craft',
    description:
      'Accessible typography, cohesive UI hierarchies, and dependable performance across smartphones, tablets, and desktops.',
  },
  {
    title: 'Long-Term Partnership',
    description:
      'Direct communication from discovery through deployment, ongoing maintenance, SEO alignment, and campaign growth.',
  },
];

const PRINCIPLE_ICONS = [ShieldCheck, CheckCircle2, Users, Handshake];

export default async function AboutPage() {
  const [aboutPage, services, teamMembers, bundle] = await Promise.all([
    getPublishedPageBySlug('about'),
    getPublishedServices(),
    getPublishedTeamMembers(),
    getPublicNavigationAndFooter(),
  ]);

  const about = aboutPage?.aboutContent;
  const site = bundle.siteSettings;
  const principles =
    about?.corePrinciples && about.corePrinciples.length > 0
      ? about.corePrinciples
      : DEFAULT_CORE_PRINCIPLES;

  const founderPhoto =
    about?.founderPhotoUrl &&
    about.founderPhotoUrl !== '/assets/aistudio/founder-bhim.jpg'
      ? about.founderPhotoUrl
      : '/assets/aistudio/WhatsApp_Image_2026-12-12_at_01.31.26_d81661a5.jpeg';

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
        name: 'About Us',
        item: 'https://stackearn.com/about',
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
        {/* 1. Hero / Company Overview + Company Snapshot */}
        <section className="relative overflow-hidden border-b border-[#DCE7F5] bg-gradient-to-br from-[#FFFFFF] via-[#F2F7FE] to-[#DCE9FA] py-14 lg:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-[#1274C0]/8 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-14 left-0 h-44 w-96 rounded-tr-[140px] bg-[#E3EEFC]/80 blur-xl"
          />

          <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF6C00]">
                  {about?.heroBadge || `About ${site.siteName}`}
                </p>
                <span
                  aria-hidden="true"
                  className="h-[2px] w-10 rounded-full bg-[#FF6C00]"
                />
              </div>

              <h1 className="mt-3 font-display text-[clamp(2.15rem,4vw,3.35rem)] font-extrabold leading-[1.12] tracking-tight text-[#002060] [text-wrap:balance]">
                {about?.heroHeadline || (
                  <>
                    Technology That Moves
                    <br />
                    <span className="text-[#1274C0]">Businesses </span>
                    <span className="relative inline-block text-[#1274C0]">
                      Forward
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-1.5 left-0 right-0 h-2.5 rounded-[50%] border-t-[4px] border-[#FF6C00] -rotate-[1.2deg]"
                      />
                    </span>
                  </>
                )}
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#385073] sm:text-[1.06rem]">
                {about?.heroSummary ||
                  'A professional technology company delivering scalable websites, mobile applications, custom software, CRM/ERP systems, e-commerce platforms, and digital growth solutions tailored to modern businesses.'}
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2.5 bottom-5 top-5 hidden w-3 rounded-r-2xl bg-[#FF6C00] sm:block"
                />
                <div className="relative rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-[0_22px_50px_rgba(0,32,96,0.09)] sm:p-7">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF3FE] text-[#1274C0]">
                      <Building2 className="h-5 w-5" />
                    </span>
                    <div className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#1274C0]">
                      Company Snapshot
                    </div>
                  </div>

                  <div className="mt-5 space-y-3.5 text-sm text-[#385073]">
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6C00]" />
                      <span className="leading-relaxed">
                        {site.address || COMPANY_INFO.address}
                      </span>
                    </div>

                    <div className="border-t border-[#E6EEF8] pt-3.5">
                      <a
                        href={`mailto:${site.contactEmail || COMPANY_INFO.email}`}
                        className="flex items-center gap-3 font-bold text-[#002060] transition-colors hover:text-[#1274C0]"
                      >
                        <Mail className="h-4 w-4 shrink-0 text-[#1274C0]" />
                        <span>{site.contactEmail || COMPANY_INFO.email}</span>
                      </a>
                    </div>

                    <a
                      href={COMPANY_INFO.phoneHref}
                      className="flex items-center gap-3 font-bold text-[#002060] transition-colors hover:text-[#1274C0]"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-[#1274C0]" />
                      <span>{site.phoneDisplay || COMPANY_INFO.phoneDisplay}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Approach, Mission & Vision */}
        <section className="border-b border-[#DCE7F5] bg-white py-14 lg:py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-7 px-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border border-[#DCE7F5] border-b-[4px] border-b-[#1274C0] bg-white p-7 shadow-[0_14px_34px_rgba(0,32,96,0.06)] sm:p-9 lg:col-span-6">
              <div>
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#EAF3FE] to-[#FFF1E6] text-[#1274C0]">
                    <Layers className="h-6 w-6" />
                  </span>
                  <h2 className="font-display text-xl font-extrabold text-[#002060] sm:text-2xl">
                    {about?.approachTitle ||
                      'How We Approach Software Engineering'}
                  </h2>
                </div>

                {(about?.overviewBody && about.overviewBody.length > 0
                  ? about.overviewBody
                  : [
                      'Businesses deserve technology built cleanly around their real customers and internal workflows—without brittle shortcuts or unnecessary complexity.',
                      `Across ${services.length} specialized service disciplines—ranging from Website Development, Mobile App Development, and Custom Software to CRM & ERP systems, E-commerce, Technical SEO, and Meta Ads Management—we unite engineering precision with practical business clarity.`,
                    ]
                ).map((para) => (
                  <p
                    key={para}
                    className="mt-4 text-sm leading-relaxed text-[#4C6285] sm:text-base"
                  >
                    {para}
                  </p>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-6 lg:col-span-6">
              <div className="flex-1 rounded-2xl border border-[#DCE7F5] border-b-[4px] border-b-[#1274C0] bg-white p-6 shadow-[0_14px_34px_rgba(0,32,96,0.06)] sm:p-7">
                <div className="flex items-center gap-3.5">
                  <span className="service-tile-blue flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white">
                    <Target className="h-5 w-5" />
                  </span>
                  <h2 className="font-display text-xl font-extrabold text-[#002060]">
                    {about?.missionTitle || 'Our Mission'}
                  </h2>
                </div>
                <p className="mt-3.5 text-sm leading-relaxed text-[#4C6285]">
                  {about?.missionText ||
                    'To deliver dependable, scalable websites, mobile applications, and custom business automation platforms that simplify operations and help organizations serve customers effectively online.'}
                </p>
              </div>

              <div className="flex-1 rounded-2xl border border-[#DCE7F5] border-b-[4px] border-b-[#FF6C00] bg-white p-6 shadow-[0_14px_34px_rgba(0,32,96,0.06)] sm:p-7">
                <div className="flex items-center gap-3.5">
                  <span className="service-tile-cyan flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white">
                    <Compass className="h-5 w-5" />
                  </span>
                  <h2 className="font-display text-xl font-extrabold text-[#002060]">
                    {about?.visionTitle || 'Our Vision'}
                  </h2>
                </div>
                <p className="mt-3.5 text-sm leading-relaxed text-[#4C6285]">
                  {about?.visionText ||
                    'To stand as a trusted technology partner for growing brands and enterprises seeking clean engineering, thoughtful UI/UX, and honest digital execution.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Founder & Leadership Profile */}
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="relative overflow-hidden rounded-[24px] border border-[#DCE7F5] bg-white p-7 shadow-[0_22px_50px_rgba(0,32,96,0.08)] sm:p-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -right-12 h-48 w-96 rounded-tl-[160px] bg-gradient-to-tr from-[#FF6C00]/16 via-[#FF6C00]/8 to-transparent"
              />

              <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-4">
                  <div className="overflow-hidden rounded-2xl border border-[#DCE7F5] border-b-[4px] border-b-[#FF6C00] bg-white shadow-[0_14px_32px_rgba(0,32,96,0.08)]">
                    <div className="relative aspect-[4/4.2] w-full overflow-hidden border-b border-[#DCE7F5] bg-[#EEF4FC]">
                      <Image
                        src={founderPhoto}
                        alt={`${about?.founderName || COMPANY_INFO.founder}, ${about?.founderTitle || COMPANY_INFO.founderTitle}`}
                        fill
                        sizes="(max-width: 1024px) 100vw, 360px"
                        referrerPolicy="no-referrer"
                        className="object-cover object-[56%_14%] scale-[1.06]"
                      />
                    </div>
                    <div className="p-5 sm:p-6">
                      <h2 className="font-display text-xl font-extrabold text-[#002060]">
                        {about?.founderName || COMPANY_INFO.founder}
                      </h2>
                      <p className="mt-1 text-xs font-bold text-[#1274C0]">
                        {about?.founderTitle ||
                          `${COMPANY_INFO.founderTitle}, ${site.siteName}`}
                      </p>
                      <p className="mt-2.5 text-xs leading-relaxed text-[#4C6285]">
                        Guiding {site.siteName} from Jaipur, India with
                        technology-focused leadership and business-driven digital
                        product delivery.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-8">
                  <div className="flex items-center gap-3">
                    <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#FF6C00]">
                      Founder &amp; Leadership
                    </p>
                    <span
                      aria-hidden="true"
                      className="h-[2px] w-10 rounded-full bg-[#FF6C00]"
                    />
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-extrabold leading-snug text-[#002060] sm:text-3xl">
                    Technology Leadership Grounded in Real Business Needs
                  </h3>
                  {(about?.founderBio && about.founderBio.length > 0
                    ? about.founderBio
                    : [
                        `Under the leadership of ${COMPANY_INFO.founder}, ${COMPANY_INFO.name} emphasizes clear technical scoping, responsive digital platforms, and dependable mobile and web engineering tailored to each client's operational goals.`,
                        'From branded online stores and real estate web platforms to live video streaming and voice party room mobile apps, our team works closely with founders and directors to build digital products that perform cleanly in production.',
                      ]
                  ).map((p) => (
                    <p
                      key={p}
                      className="mt-4 text-sm leading-relaxed text-[#4C6285] sm:text-base"
                    >
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            </div>

            {teamMembers.length > 1 && (
              <div className="mt-10">
                <h2 className="font-display text-xl font-extrabold text-[#002060]">
                  Leadership &amp; Core Team
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {teamMembers.map((member) => (
                    <div
                      key={member.id}
                      className="rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs"
                    >
                      <div className="font-display text-base font-extrabold text-[#002060]">
                        {member.name}
                      </div>
                      <div className="text-xs font-semibold text-[#1274C0]">
                        {member.designation}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#4C6285]">
                        {member.bio}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 4. Core Principles, Technology Capabilities & CTA Banner */}
        <section className="border-b border-[#DCE7F5] bg-white py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF1E6] text-[#FF6C00]">
                <LayoutGrid className="h-5 w-5" />
              </span>
              <h2 className="font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                Our Core Principles
              </h2>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {principles.map((principle, idx) => {
                const Icon = PRINCIPLE_ICONS[idx % PRINCIPLE_ICONS.length];
                const isOrange = idx % 2 === 1;
                return (
                  <article
                    key={principle.title}
                    className={`rounded-2xl border border-[#DCE7F5] border-b-[4px] bg-white p-6 shadow-[0_10px_28px_rgba(0,32,96,0.055)] transition-all hover:-translate-y-0.5 ${
                      isOrange ? 'border-b-[#FF6C00]' : 'border-b-[#1274C0]'
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl text-white ${
                        isOrange ? 'service-tile-cyan' : 'service-tile-blue'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-display text-base font-extrabold text-[#002060]">
                      {principle.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4C6285]">
                      {principle.description}
                    </p>
                  </article>
                );
              })}
            </div>

            <div className="mt-14 border-t border-[#DCE7F5] pt-12">
              <div className="mb-7 flex items-center gap-3">
                <Code2 className="h-6 w-6 text-[#1274C0]" />
                <h2 className="font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                  Technology Capabilities
                </h2>
              </div>
              <TechStackExplorer />
            </div>

            <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#DCE7F5] bg-gradient-to-r from-[#EAF3FE] via-[#F7FAFF] to-[#FFF2E8] p-6 shadow-[0_14px_34px_rgba(0,32,96,0.06)] sm:p-8 lg:flex-row lg:items-center">
              <div className="flex items-start gap-4 sm:items-center">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#FF6C00] shadow-xs">
                  <Rocket className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#002060] sm:text-xl">
                    Planning a New Website, Mobile App, or Custom Platform?
                  </h3>
                  <p className="mt-1 text-sm text-[#4C6285]">
                    Connect with {site.siteName} in Jaipur to discuss your
                    project requirements.
                  </p>
                </div>
              </div>

              <div className="flex w-full items-center justify-end border-t border-[#D5E3F5] pt-4 lg:w-auto lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
                <Link
                  href="/contact"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl btn-orange-primary px-6 py-3.5 text-sm font-bold text-white whitespace-nowrap shrink-0 sm:w-auto"
                >
                  <span>Contact StackEarn</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

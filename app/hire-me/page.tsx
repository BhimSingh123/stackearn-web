import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  Code2,
  Compass,
  GitBranch,
  Handshake,
  Mail,
  MessageCircle,
  Phone,
  ShoppingBag,
  Smartphone,
  Terminal,
  TrendingUp,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PortfolioCard from '@/components/PortfolioCard';
import TechStackExplorer from '@/components/TechStackExplorer';
import HireConsultationForm from '@/components/HireConsultationForm';
import { HIRE_ENGAGEMENT_MODELS } from '@/lib/ai-knowledge';
import { COMPANY_INFO, PORTFOLIO_PROJECTS } from '@/lib/stackearn-data';
import {
  getPublicNavigationAndFooter,
  getPublishedPageBySlug,
  getPublishedProjects,
} from '@/lib/server/cms-public';
import { mapProjectRecordToPortfolio } from '@/lib/server/public-mappers';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [pageDoc, bundle] = await Promise.all([
    getPublishedPageBySlug('hire-me'),
    getPublicNavigationAndFooter(),
  ]);
  const siteName = bundle.siteSettings.siteName || COMPANY_INFO.name;
  const title =
    pageDoc?.seoTitle ||
    `Hire ${siteName} | Founder-Led Software & Digital Engineering`;
  const description =
    pageDoc?.metaDescription ||
    `Work with ${siteName} led by Founder & CEO ${COMPANY_INFO.founder} for web development, mobile apps, custom software, CRM & ERP, e-commerce, AI automation, and SEO growth.`;

  return {
    title,
    description,
    keywords: [
      'Hire StackEarn IT Solutions',
      'Bhim Singh Saini StackEarn',
      'Custom Software Development Company Jaipur',
      'Dedicated Software Development Collaboration India',
    ],
    alternates: {
      canonical: pageDoc?.canonicalUrl || '/hire-me',
    },
    openGraph: {
      title,
      description,
      url: '/hire-me',
      type: 'website',
    },
  };
}

const HIRE_CAPABILITIES = [
  {
    title: 'Website Development',
    summary:
      'Responsive corporate portals, landing pages, and Next.js full-stack web applications.',
    href: '/services/website-development',
    icon: Code2,
  },
  {
    title: 'Mobile App Development',
    summary:
      'Android, iOS, and Flutter applications built for real-time engagement and Play Store releases.',
    href: '/services/mobile-app-development',
    icon: Smartphone,
  },
  {
    title: 'Custom Software',
    summary:
      'Tailored internal operational portals, role-based dashboards, and API workflows.',
    href: '/services/custom-software-development',
    icon: Terminal,
  },
  {
    title: 'CRM & ERP',
    summary:
      'Lead management, customer records, sales workflows, reporting, and multi-org systems.',
    href: '/services/crm-erp-development',
    icon: GitBranch,
  },
  {
    title: 'E-commerce Development',
    summary:
      'Branded product catalogs, intuitive category navigation, and smooth mobile checkouts.',
    href: '/services/ecommerce-development',
    icon: ShoppingBag,
  },
  {
    title: 'AI & Business Automation',
    summary:
      'Grounded AI client assistants, AI API integrations, document workflows, and automation.',
    href: '/services/ai-development-automation',
    icon: Bot,
  },
  {
    title: 'Technical Consulting',
    summary:
      'Product scoping, system architecture evaluation, stack selection, and security reviews.',
    href: '/services/it-consulting',
    icon: Briefcase,
  },
  {
    title: 'SEO & Digital Growth',
    summary:
      'Technical SEO architecture, Schema.org markup, organic visibility, and Meta Ads alignment.',
    href: '/services/seo-digital-marketing',
    icon: TrendingUp,
  },
];

const HIRING_PROCESS = [
  {
    step: '01',
    title: 'Share Your Requirements',
    detail:
      'Submit your project idea, business goals, and required platforms via the consultation form.',
  },
  {
    step: '02',
    title: 'Initial Discussion',
    detail:
      'Connect directly with StackEarn to clarify priorities, target users, and existing constraints.',
  },
  {
    step: '03',
    title: 'Requirement & Scope Analysis',
    detail:
      'Our team breaks down features, integrations, and architectural choices into structured deliverables.',
  },
  {
    step: '04',
    title: 'Proposal and Estimation',
    detail:
      'Receive a transparent engagement plan confirming availability, milestones, and commercial terms.',
  },
  {
    step: '05',
    title: 'Project Kickoff',
    detail:
      'Align communication channels, sprint checkpoints, and repository/environment access cleanly.',
  },
  {
    step: '06',
    title: 'Development and Delivery',
    detail:
      'Iterative engineering, cross-device QA testing, cloud or store deployment, and ongoing support.',
  },
];

const LEADERSHIP_PILLARS = [
  'Technology-driven problem solving grounded in business workflows',
  'Practical software engineering with maintainable code standards',
  'End-to-end digital product development across web and mobile',
  'Business-focused solutions aligned around customer usability',
  'Transparent client collaboration from scoping through launch',
  'Disciplined digital innovation including practical AI workflows',
];

export default async function HireMePage() {
  const [bundle, pageDoc, dbProjects, aboutPage] = await Promise.all([
    getPublicNavigationAndFooter(),
    getPublishedPageBySlug('hire-me'),
    getPublishedProjects(),
    getPublishedPageBySlug('about'),
  ]);

  const site = bundle.siteSettings;
  const siteName = site.siteName || COMPANY_INFO.name;
  const email = site.contactEmail || COMPANY_INFO.email;
  const phoneDisplay = site.phoneDisplay || COMPANY_INFO.phoneDisplay;
  const phoneHref = `tel:${phoneDisplay.replace(/[^+\d]/g, '')}`;
  const whatsappUrl = site.whatsappUrl || COMPANY_INFO.whatsappUrl;
  const founderName =
    aboutPage?.aboutContent?.founderName || COMPANY_INFO.founder;
  const founderTitle =
    aboutPage?.aboutContent?.founderTitle || COMPANY_INFO.founderTitle;
  const founderPhotoUrl =
    aboutPage?.aboutContent?.founderPhotoUrl ||
    '/assets/aistudio/WhatsApp_Image_2026-12-12_at_01.31.26_d81661a5.jpeg';

  const projects =
    dbProjects.length > 0
      ? dbProjects.map(mapProjectRecordToPortfolio).slice(0, 6)
      : PORTFOLIO_PROJECTS.filter((p) => p.defaultStatus !== 'draft').slice(0, 6);

  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `Hire ${siteName}`,
    url: 'https://stackearn.com/hire-me',
    description:
      'Official hiring and project collaboration page for StackEarn IT Solutions, led by Founder & CEO Bhim Singh Saini.',
    about: {
      '@type': 'Organization',
      name: siteName,
      founder: {
        '@type': 'Person',
        name: founderName,
        jobTitle: founderTitle,
      },
      email,
      telephone: phoneDisplay,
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
        name: 'Hire Me',
        item: 'https://stackearn.com/hire-me',
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFF] text-[#002060]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([organizationJsonLd, breadcrumbJsonLd]),
        }}
      />
      <Navbar />

      <main className="flex-1">
        {/* A. Hero Section */}
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                {pageDoc?.heroBadge || `Hire ${siteName}`}
              </p>
              <h1 className="mt-3 font-display text-[clamp(2.1rem,3.9vw,3.3rem)] font-extrabold leading-[1.13] tracking-tight text-[#002060] [text-wrap:balance]">
                {pageDoc?.heroHeadline || (
                  <>
                    Let&rsquo;s Build Something{' '}
                    <span className="text-[#1274C0]">Great Together.</span>
                  </>
                )}
              </h1>
              <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[#4C6285] sm:text-lg">
                {pageDoc?.heroDescription ||
                  `Work with ${siteName} for professional web development, mobile applications, custom software and digital business solutions.`}
              </p>

              <div className="mt-6 inline-flex items-center gap-3.5 rounded-xl border border-[#DCE7F5] bg-white px-4 py-3 shadow-xs">
                <span className="glow-tile flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-display text-sm font-bold text-white">
                  BS
                </span>
                <div>
                  <div className="font-display text-sm font-bold text-[#002060]">
                    {founderName}
                  </div>
                  <div className="text-xs font-semibold text-[#1274C0]">
                    {founderTitle}
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href="#hire-form"
                  className="inline-flex items-center gap-2 rounded-lg btn-orange-primary px-6 py-3.5 text-sm font-semibold text-white"
                >
                  <span>{pageDoc?.ctaText || 'Hire StackEarn'}</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  href="/contact#quote-section"
                  className="inline-flex items-center rounded-lg border border-[#1274C0]/30 bg-white px-6 py-3.5 text-sm font-semibold text-[#002060] transition-colors hover:border-[#1274C0] hover:bg-[#F2F7FE]"
                >
                  Discuss Your Project
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="glass-card-elevated overflow-hidden rounded-2xl p-2.5">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#DCE7F5] bg-[#EEF4FC]">
                  <Image
                    src="/images/hero-stackearn-light-showcase.png"
                    alt="StackEarn IT Solutions software development, AI automation, and digital platform collaboration"
                    width={948}
                    height={625}
                    priority
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-lg border border-[#DCE7F5] bg-white/95 px-3.5 py-2 text-xs shadow-sm backdrop-blur-md">
                    <span className="font-semibold text-[#002060]">
                      Jaipur · Global Client Delivery
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#1274C0]">
                      {founderName}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* B. About the Founder */}
        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="glass-card-elevated rounded-xl p-7 sm:p-10">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <div className="overflow-hidden rounded-xl border border-[#DCE7F5] bg-white shadow-xs">
                    <div className="relative aspect-[4/4.3] w-full overflow-hidden border-b border-[#DCE7F5] bg-[#EEF4FC]">
                      <Image
                        src={founderPhotoUrl}
                        alt={`${founderName} — ${founderTitle} of ${siteName}`}
                        fill
                        sizes="(max-width: 1024px) 100vw, 340px"
                        referrerPolicy="no-referrer"
                        className="object-cover object-[56%_14%] scale-[1.08]"
                      />
                    </div>
                    <div className="p-6">
                      <h2 className="font-display text-xl font-extrabold text-[#002060]">
                        {founderName}
                      </h2>
                      <p className="mt-1 text-xs font-semibold text-[#1274C0]">
                        {founderTitle}
                      </p>
                      <p className="mt-3 text-xs leading-relaxed text-[#4C6285]">
                        Leading {siteName} in Jaipur, Rajasthan, India—partnering
                        with founders and businesses on practical web, mobile, and
                        business software systems.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                    About the Founder
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                    Leadership Focused on Practical Software &amp; Measurable Clarity
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#4C6285] sm:text-base">
                    As {founderTitle} of {siteName}, {founderName} directs
                    engineering collaborations around real operational
                    goals—avoiding unnecessary jargon and focusing on dependable
                    digital execution.
                  </p>

                  <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {LEADERSHIP_PILLARS.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm text-[#385073]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1274C0]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* C. What You Can Hire StackEarn For (8 Linked Cards) */}
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                  Service Capabilities
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                  What You Can Hire StackEarn For
                </h2>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1274C0] hover:text-[#FF6C00] shrink-0"
              >
                <span>View All Services</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {HIRE_CAPABILITIES.map((cap, idx) => {
                const Icon = cap.icon;
                return (
                  <Link
                    key={cap.title}
                    href={cap.href}
                    className={`glass-card group flex flex-col justify-between rounded-xl border-b-4 p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1274C0]/55 ${
                      idx % 2 === 0
                        ? 'border-b-[#1274C0]'
                        : 'border-b-[#FF6C00]'
                    }`}
                  >
                    <div>
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-xl text-white ${
                          idx % 2 === 0
                            ? 'service-tile-blue'
                            : 'service-tile-cyan'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="mt-4 font-display text-base font-bold text-[#002060] transition-colors group-hover:text-[#1274C0]">
                        {cap.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#4C6285]">
                        {cap.summary}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-[#1274C0] group-hover:text-[#FF6C00]">
                      <span>Explore Service</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* D. Engagement Models */}
        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                Flexible Collaboration
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                Engagement Models Tailored to Your Scope
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#4C6285]">
                Choose the collaboration model that aligns with your project
                stage. Availability, deliverables, and commercial pricing are
                confirmed transparently after requirement analysis.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {HIRE_ENGAGEMENT_MODELS.map((model, idx) => (
                <div
                  key={model.title}
                  className="glass-card flex flex-col justify-between rounded-xl p-6"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-lg text-white ${
                          idx % 2 === 0
                            ? 'service-tile-blue'
                            : 'service-tile-cyan'
                        }`}
                      >
                        {idx % 2 === 0 ? (
                          <Handshake className="h-4 w-4" />
                        ) : (
                          <Compass className="h-4 w-4" />
                        )}
                      </span>
                      <h3 className="font-display text-base font-bold text-[#002060]">
                        {model.title}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#4C6285]">
                      {model.summary}
                    </p>
                  </div>
                  <a
                    href="#hire-form"
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1274C0] hover:text-[#FF6C00]"
                  >
                    <span>Request Scope Review</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* E. Technology Expertise */}
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-8 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                Technology Expertise
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                Core Technologies Across Web, Mobile, Backend &amp; AI
              </h2>
            </div>

            <TechStackExplorer />
          </div>
        </section>

        {/* F. Selected Work */}
        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                  Selected Work
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                  Genuine Websites &amp; Mobile Applications Built by StackEarn
                </h2>
              </div>
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1274C0] hover:text-[#FF6C00] shrink-0"
              >
                <span>Open Full Portfolio</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <PortfolioCard key={project.slug} project={project} />
              ))}
            </div>
          </div>
        </section>

        {/* G. How to Hire StackEarn (6 Steps) */}
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                Simple Engagement Process
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl">
                How to Hire StackEarn
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {HIRING_PROCESS.map((item) => (
                <div key={item.step} className="glass-card rounded-xl p-6">
                  <div className="font-mono text-sm font-bold text-[#FF6C00]">
                    {item.step}.
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#002060]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4C6285]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* H. Hire / Consultation Form & I. Final CTA */}
        <section
          id="hire-form"
          className="atmospheric-quote-bg border-b border-[#DCE7F5] py-20"
        >
          <div className="mx-auto max-w-4xl space-y-10 px-6">
            <HireConsultationForm />

            <div className="glass-card rounded-xl p-7 text-center sm:p-9">
              <h2 className="font-display text-2xl font-extrabold text-[#002060]">
                Have a Project in Mind?{' '}
                <span className="text-[#1274C0]">Let&rsquo;s Discuss It.</span>
              </h2>
              <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#4C6285]">
                Reach {siteName} directly from anywhere in India or globally via
                email, phone, or WhatsApp.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] px-5 py-3 text-sm font-semibold text-[#002060] transition-colors hover:border-[#1274C0] hover:text-[#1274C0]"
                >
                  <Mail className="h-4 w-4 text-[#1274C0]" />
                  <span>{email}</span>
                </a>
                <a
                  href={phoneHref}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] px-5 py-3 text-sm font-semibold text-[#002060] transition-colors hover:border-[#1274C0] hover:text-[#1274C0]"
                >
                  <Phone className="h-4 w-4 text-[#1274C0]" />
                  <span>{phoneDisplay}</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Consultation</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

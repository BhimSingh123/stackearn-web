import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Compass,
  Handshake,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import TechStackExplorer from '@/components/TechStackExplorer';
import { COMPANY_INFO, SERVICES } from '@/lib/stackearn-data';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about StackEarn IT Solutions, founded by Bhim Singh Saini in Jaipur, Rajasthan, India. Technology-focused leadership delivering scalable websites, mobile apps, CRM/ERP, and digital solutions.',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: `About Us | ${COMPANY_INFO.name}`,
    description:
      'Meet StackEarn IT Solutions and Founder & CEO Bhim Singh Saini. Delivering custom software, mobile apps, CRM/ERP, e-commerce, and digital marketing from Jaipur, India.',
  },
};

const VALUES = [
  {
    title: 'Engineering Clarity',
    description:
      'We recommend practical, maintainable technology stacks fitted directly to your business scope rather than unnecessary complexity.',
    icon: ShieldCheck,
  },
  {
    title: 'Structured Execution',
    description:
      'Every engagement follows clear requirements scoping, responsive cross-device verification, and transparent client checkpoints.',
    icon: CheckCircle2,
  },
  {
    title: 'User-First Craft',
    description:
      'Accessible typography, cohesive UI hierarchies, and dependable performance across smartphones, tablets, and desktops.',
    icon: Users,
  },
  {
    title: 'Long-Term Partnership',
    description:
      'Direct communication from discovery through deployment, ongoing maintenance, SEO alignment, and campaign growth.',
    icon: Handshake,
  },
];

export default function AboutPage() {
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
    <div className="flex min-h-screen flex-col bg-[#050816] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Hero / Company Introduction */}
        <section className="atmospheric-bg border-b border-[#1B2B43] py-16 lg:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00C8F0]">
                About {COMPANY_INFO.name}
              </p>
              <h1 className="mt-3 font-display text-[clamp(2rem,3.8vw,3.15rem)] font-extrabold leading-[1.14] tracking-tight text-white [text-wrap:balance]">
                Technology-Driven Software &amp;{' '}
                <span className="text-[#00C8F0]">Digital Business Solutions</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#AAB8CC]">
                {COMPANY_INFO.positioning} Headquartered in Jaipur, Rajasthan,{' '}
                {COMPANY_INFO.name} partners with entrepreneurs, retailers,
                real estate teams, and consumer platforms to ship dependable
                web and mobile products.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="glass-card rounded-xl p-6 sm:p-7 space-y-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#00C8F0]">
                  Company Snapshot
                </div>
                <div className="space-y-3 text-sm text-[#AAB8CC]">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#00C8F0]" />
                    <span>{COMPANY_INFO.address}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-[#00C8F0]" />
                    <a
                      href={`mailto:${COMPANY_INFO.email}`}
                      className="text-white hover:text-[#00C8F0]"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-[#00C8F0]" />
                    <a
                      href={COMPANY_INFO.phoneHref}
                      className="text-white hover:text-[#00C8F0]"
                    >
                      {COMPANY_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Company Focus, Mission & Vision */}
        <section className="border-b border-[#1B2B43] bg-[#080E20] py-16 lg:py-20">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 lg:grid-cols-12">
            <div className="glass-card rounded-xl p-7 sm:p-9 lg:col-span-6">
              <h2 className="font-display text-2xl font-extrabold text-white">
                How We Approach Software Engineering
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#AAB8CC] sm:text-base">
                Businesses deserve technology built cleanly around their real
                customers and internal workflows—without brittle shortcuts or
                unnecessary complexity.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#AAB8CC] sm:text-base">
                Across {SERVICES.length} specialized service disciplines—ranging
                from Website Development, Mobile App Development, and Custom
                Software to CRM &amp; ERP systems, E-commerce, Technical SEO,
                and Meta Ads Management—we unite engineering precision with
                practical business clarity.
              </p>
            </div>

            <div className="flex flex-col gap-6 lg:col-span-6">
              <div className="glass-card rounded-xl p-7">
                <div className="flex items-center gap-3">
                  <span className="service-tile-blue flex h-10 w-10 items-center justify-center rounded-lg text-white">
                    <Target className="h-5 w-5" />
                  </span>
                  <h2 className="font-display text-xl font-bold text-white">
                    Our Mission
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#AAB8CC]">
                  To deliver dependable, scalable websites, mobile
                  applications, and custom business automation platforms that
                  simplify operations and help organizations serve customers
                  effectively online.
                </p>
              </div>

              <div className="glass-card rounded-xl p-7">
                <div className="flex items-center gap-3">
                  <span className="service-tile-cyan flex h-10 w-10 items-center justify-center rounded-lg text-white">
                    <Compass className="h-5 w-5" />
                  </span>
                  <h2 className="font-display text-xl font-bold text-white">
                    Our Vision
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#AAB8CC]">
                  To stand as a trusted technology partner for growing brands
                  and enterprises seeking clean engineering, thoughtful UI/UX,
                  and honest digital execution.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Founder Section: Bhim Singh Saini */}
        <section className="atmospheric-bg border-b border-[#1B2B43] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="glass-card-elevated rounded-xl p-8 sm:p-10">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <div className="overflow-hidden rounded-xl border border-[#1B2B43] bg-gradient-to-br from-[#0B1428] to-[#050816]">
                    <div className="relative aspect-[4/4.3] w-full overflow-hidden border-b border-[#1B2B43] bg-[#050816]">
                      <Image
                        src="/assets/aistudio/WhatsApp_Image_2026-12-12_at_01.31.26_d81661a5.jpeg"
                        alt="Bhim Singh Saini, Founder & CEO of StackEarn IT Solutions at StackEarn headquarters in Jaipur"
                        fill
                        sizes="(max-width: 1024px) 100vw, 340px"
                        referrerPolicy="no-referrer"
                        className="object-cover object-[56%_14%] scale-[1.08]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#050816]/85 via-[#050816]/25 to-transparent"
                      />
                    </div>
                    <div className="p-6">
                      <h2 className="font-display text-xl font-extrabold text-white">
                        {COMPANY_INFO.founder}
                      </h2>
                      <p className="mt-1 text-xs font-semibold text-[#00C8F0]">
                        {COMPANY_INFO.founderTitle}
                      </p>
                      <p className="mt-3 text-xs leading-relaxed text-[#AAB8CC]">
                        Guiding {COMPANY_INFO.name} from Jaipur, India with
                        technology-focused leadership and business-driven digital
                        product delivery.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00C8F0]">
                    Founder &amp; Leadership
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold leading-snug text-white">
                    Technology Leadership Grounded in Real Business Needs
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-[#AAB8CC] sm:text-base">
                    Under the leadership of {COMPANY_INFO.founder},{' '}
                    {COMPANY_INFO.name} emphasizes clear technical scoping,
                    responsive digital platforms, and dependable mobile and web
                    engineering tailored to each client&rsquo;s operational goals.
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#AAB8CC] sm:text-base">
                    From branded online stores and real estate web platforms to
                    live video streaming and voice party room mobile apps, our
                    team works closely with founders and directors to build
                    digital products that perform cleanly in production.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Values & Technology Capabilities */}
        <section className="border-b border-[#1B2B43] bg-[#080E20] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Our Core Principles
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {VALUES.map((val) => {
                const Icon = val.icon;
                return (
                  <div key={val.title} className="glass-card rounded-xl p-6">
                    <span className="service-tile-blue flex h-11 w-11 items-center justify-center rounded-lg text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-display text-base font-bold text-white">
                      {val.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#AAB8CC]">
                      {val.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-16 border-t border-[#1B2B43] pt-14">
              <div className="mb-8 flex items-center gap-3">
                <Code2 className="h-6 w-6 text-[#00C8F0]" />
                <h2 className="font-display text-2xl font-extrabold text-white">
                  Technology Capabilities
                </h2>
              </div>
              <TechStackExplorer />
            </div>

            {/* Contact CTA */}
            <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-xl border border-[#00C8F0]/30 bg-[#050816]/85 p-8 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  Planning a New Website, Mobile App, or Custom Platform?
                </h3>
                <p className="mt-1.5 text-sm text-[#AAB8CC]">
                  Connect with {COMPANY_INFO.name} in Jaipur to discuss your
                  project requirements.
                </p>
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-lg btn-glow-primary px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0"
              >
                <span>Contact StackEarn</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

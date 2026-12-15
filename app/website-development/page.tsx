import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Code2,
  Compass,
  Globe,
  HeartPulse,
  Layers,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import QuoteForm from '@/components/QuoteForm';
import { COMPANY_INFO } from '@/lib/stackearn-data';
import { getPublishedPageBySlug } from '@/lib/server/cms-public';

export const dynamic = 'force-dynamic';

const PAGE_URL = 'https://stackearn.com/website-development';
const PAGE_TITLE =
  'Professional Website Development Company | StackEarn IT Solutions';
const PAGE_DESCRIPTION =
  'Get a professional business website starting at ₹9,950. Mobile responsive design, WhatsApp integration, enquiry forms and basic SEO. Contact StackEarn IT Solutions today.';

export async function generateMetadata(): Promise<Metadata> {
  const pageDoc = await getPublishedPageBySlug('website-development');
  const title = pageDoc?.seoTitle || PAGE_TITLE;
  const description = pageDoc?.metaDescription || PAGE_DESCRIPTION;
  return {
    title: {
      absolute: title,
    },
    description,
    keywords: [
      'Website Development Company',
      'Website Development Company Jaipur',
      'Business Website Development',
      'Professional Website Developer',
      'Affordable Website Design',
      'Website Development Services India',
      'Custom Website Development',
    ],
    alternates: {
      canonical: pageDoc?.canonicalUrl || '/website-development',
    },
    openGraph: {
      title,
      description,
      url: '/website-development',
      type: 'website',
      siteName: COMPANY_INFO.name,
      images: [
        {
          url: pageDoc?.ogImageUrl || '/assets/aistudio/image_9bbb4f97.png',
          width: 1376,
          height: 768,
          alt: 'Professional Website Development Company — StackEarn IT Solutions',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [pageDoc?.ogImageUrl || '/assets/aistudio/image_9bbb4f97.png'],
    },
  };
}

const HERO_HIGHLIGHTS = [
  'Professional Website Design',
  'Mobile & Tablet Responsive',
  'WhatsApp Integration',
  'Contact & Enquiry Forms',
  'Basic On-Page SEO',
  'Google Maps Integration',
];

const WHY_NEED_WEBSITE = [
  {
    number: '01',
    title: 'Build Business Credibility',
    description:
      'Create a professional impression and help customers understand your business, products and services.',
  },
  {
    number: '02',
    title: 'Reach More Customers',
    description:
      'Make your business accessible to potential customers searching online.',
  },
  {
    number: '03',
    title: 'Generate More Enquiries',
    description:
      'Allow visitors to contact your business through enquiry forms, phone calls and WhatsApp.',
  },
  {
    number: '04',
    title: 'Showcase Your Products & Services',
    description:
      'Present your offerings, business information, portfolio and achievements in one place.',
  },
  {
    number: '05',
    title: 'Strengthen Your Digital Presence',
    description:
      'Build a foundation for SEO, online marketing and long-term business growth.',
  },
];

const WEBSITE_SERVICES_OFFERED = [
  {
    number: '01',
    title: 'Business Website Development',
    description:
      'Professional websites for small businesses, local businesses, service providers and entrepreneurs.',
    icon: Globe,
    accent: 'blue' as const,
    features: [
      'Business introduction',
      'Services and product pages',
      'Contact information',
      'Enquiry forms',
      'WhatsApp integration',
    ],
  },
  {
    number: '02',
    title: 'Corporate Website Development',
    description:
      'Modern websites for companies, organizations and growing businesses.',
    icon: Building2,
    accent: 'orange' as const,
    features: [
      'Professional corporate design',
      'Company profile',
      'Services and solutions',
      'Team and management sections',
      'Contact and enquiry integration',
    ],
  },
  {
    number: '03',
    title: 'E-commerce Website Development',
    description:
      'Online shopping platforms that help businesses sell products digitally.',
    icon: ShoppingBag,
    accent: 'blue' as const,
    features: [
      'Product catalogue',
      'Product details',
      'Shopping cart',
      'Customer accounts',
      'Payment gateway integration',
      'Order management',
    ],
  },
  {
    number: '04',
    title: 'Real Estate Website Development',
    description:
      'Professional property websites for builders, developers, brokers and real estate agencies.',
    icon: MapPin,
    accent: 'orange' as const,
    features: [
      'Property listings',
      'Property details',
      'Location information',
      'Enquiry forms',
      'WhatsApp integration',
      'Lead generation functionality',
    ],
  },
  {
    number: '05',
    title: 'Healthcare Website Development',
    description:
      'Professional websites for clinics, hospitals, doctors and healthcare organizations.',
    icon: HeartPulse,
    accent: 'blue' as const,
    features: [
      'Doctor profiles',
      'Medical services',
      'Appointment enquiry',
      'Department information',
      'Contact and location details',
    ],
  },
  {
    number: '06',
    title: 'Portfolio & Personal Websites',
    description:
      'Showcase your professional work, experience, achievements and services through a personalized website.',
    icon: UserCheck,
    accent: 'orange' as const,
    features: [
      'Work & project showcase',
      'Profile and experience sections',
      'Service highlights & achievements',
      'Direct enquiry & WhatsApp contact',
    ],
  },
];

const INCLUDED_FEATURES = [
  'Professional and modern UI design',
  'Mobile responsive layout',
  'Up to 5 standard website pages',
  'Home page',
  'About Us page',
  'Services / Products page',
  'Contact Us page',
  'Enquiry form integration',
  'WhatsApp contact integration',
  'Google Maps integration',
  'Social media integration',
  'Basic on-page SEO setup',
  'Website deployment',
];

const DEVELOPMENT_PROCESS_STEPS = [
  {
    step: 'Step 1',
    title: 'Understand Your Requirements',
    description:
      'Share your business details, website requirements, preferred design and functionality.',
  },
  {
    step: 'Step 2',
    title: 'Planning & Design',
    description:
      'Our team plans the website structure and develops a professional design according to your business needs.',
  },
  {
    step: 'Step 3',
    title: 'Website Development',
    description:
      'We develop the website with responsive layouts, essential functionality and required integrations.',
  },
  {
    step: 'Step 4',
    title: 'Review & Feedback',
    description:
      'Review your website and share feedback before final delivery.',
  },
  {
    step: 'Step 5',
    title: 'Testing & Deployment',
    description:
      'After approval, we complete final testing and deploy your website to your domain.',
  },
];

const WHY_CHOOSE_STACKEARN = [
  {
    title: 'Business-Focused Development',
    description:
      'We understand your business requirements before starting development.',
    icon: Compass,
  },
  {
    title: 'Modern Technology',
    description:
      'We use suitable modern technologies to develop responsive and maintainable websites.',
    icon: Code2,
  },
  {
    title: 'Professional UI & UX',
    description:
      'We focus on clean layouts, user-friendly navigation and consistent design.',
    icon: Sparkles,
  },
  {
    title: 'Transparent Project Scope',
    description:
      'We clearly discuss deliverables, pricing and additional requirements before development.',
    icon: ShieldCheck,
  },
  {
    title: 'Complete Digital Solutions',
    description:
      'Apart from websites, we also provide mobile applications, custom software, CRM, live streaming solutions and digital marketing services.',
    icon: Layers,
  },
  {
    title: 'Long-Term Technology Partnership',
    description:
      'We can assist with website maintenance, hosting, technical support and SEO services through separate service plans.',
    icon: TrendingUp,
  },
];

const PRICING_PACKAGE_HIGHLIGHTS = [
  'Professional Website Design',
  'Up to 5 Standard Pages',
  'Mobile Responsive Layout',
  'Contact Form Integration',
  'WhatsApp Integration',
  'Google Maps Integration',
  'Basic On-Page SEO',
  'Social Media Integration',
  'Website Deployment',
];

const INDUSTRIES_WE_SERVE: { label: string; href?: string }[] = [
  { label: 'Healthcare & Medical', href: '/industries/healthcare' },
  { label: 'Real Estate & Construction', href: '/industries/real-estate' },
  { label: 'E-commerce & Retail', href: '/industries/ecommerce' },
  { label: 'Education & Training', href: '/industries/education' },
  { label: 'Corporate & Professional Services', href: '/services' },
  { label: 'Startups & Entrepreneurs', href: '/hire-me' },
  { label: 'Hospitality & Local Businesses' },
  { label: 'Consulting & Agencies', href: '/services/it-consulting' },
];

const WEBSITE_DEV_FAQS = [
  {
    id: 'Q1',
    q: 'How much does it cost to develop a business website?',
    a: 'Our professional business website development starts at ₹9,950. The final cost depends on the number of pages, features, integrations and project requirements.',
  },
  {
    id: 'Q2',
    q: 'Will my website work on mobile devices?',
    a: 'Yes. We develop responsive websites designed to work across mobile phones, tablets, laptops and desktop devices.',
  },
  {
    id: 'Q3',
    q: 'How many pages are included in the ₹9,950 package?',
    a: 'The proposed standard package includes up to 5 pages. Additional pages and advanced functionality can be quoted separately.',
  },
  {
    id: 'Q4',
    q: 'Will my website appear on Google?',
    a: 'We provide basic SEO setup, including page titles, meta descriptions and search-engine-friendly website structure. Actual Google indexing and ranking depend on several factors and cannot be guaranteed.',
  },
  {
    id: 'Q5',
    q: 'Can I receive customer enquiries through WhatsApp?',
    a: 'Yes. We can integrate WhatsApp contact buttons so visitors can directly connect with your business.',
  },
  {
    id: 'Q6',
    q: 'Do you provide domain and hosting?',
    a: 'Domain and hosting can be arranged separately according to your requirements. Their pricing and renewal charges will be shared before project confirmation.',
  },
  {
    id: 'Q7',
    q: 'Can you develop an e-commerce website?',
    a: 'Yes. We develop e-commerce websites with product catalogues, shopping carts, order management and payment gateway integrations. These are separately scoped projects.',
  },
  {
    id: 'Q8',
    q: 'Do you provide website maintenance?',
    a: 'Yes. We offer maintenance and technical support options separately, depending on the website and service requirements.',
  },
  {
    id: 'Q9',
    q: 'How can I start my website project?',
    a: 'You can submit the enquiry form, call our team or contact us through WhatsApp. Our team will discuss your requirements and provide a suitable quotation.',
  },
];

export default async function WebsiteDevelopmentLandingPage() {
  const pageDoc = await getPublishedPageBySlug('website-development');
  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Professional Website Development Services',
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    serviceType: 'Website Development',
    areaServed: ['Jaipur', 'India', 'Worldwide'],
    provider: {
      '@type': 'Organization',
      name: COMPANY_INFO.name,
      url: 'https://stackearn.com',
      email: COMPANY_INFO.email,
      telephone: COMPANY_INFO.phoneDisplay,
      address: {
        '@type': 'PostalAddress',
        streetAddress:
          '3rd Floor, Monika Vihar, 50-51, Shiv Choudhary Nagar, Manyawas, Mohru Nagar',
        addressLocality: 'Jaipur',
        addressRegion: 'Rajasthan',
        postalCode: '302020',
        addressCountry: 'IN',
      },
    },
    offers: {
      '@type': 'Offer',
      name: 'Professional Business Website Starting Package',
      price: '9950',
      priceCurrency: 'INR',
      url: PAGE_URL,
      availability: 'https://schema.org/InStock',
    },
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: WEBSITE_DEV_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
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
        name: 'Website Development Company',
        item: PAGE_URL,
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
        {/* 1. Hero Section */}
        <section className="atmospheric-bg relative overflow-hidden border-b border-[#DCE7F5] py-14 lg:py-22">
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
                Website Development Company
              </span>
            </nav>

            <div className="mt-7 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col gap-5 lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                  {pageDoc?.heroBadge ||
                    'Professional Website Development Services for Your Business'}
                </p>

                <h1 className="font-display text-[clamp(2rem,3.8vw,3.25rem)] font-extrabold leading-[1.13] tracking-tight text-[#002060] [text-wrap:balance]">
                  {pageDoc?.heroHeadline ? (
                    pageDoc.heroHeadline
                  ) : (
                    <>
                      Get Your Professional Business Website Starting at Just{' '}
                      <span className="text-[#1274C0] tabular-nums">₹9,950!</span>
                    </>
                  )}
                </h1>

                <div className="space-y-3 text-base leading-relaxed text-[#4C6285]">
                  {pageDoc?.heroDescription ? (
                    <p>{pageDoc.heroDescription}</p>
                  ) : (
                    <>
                      <p>
                        Take your business online with a modern, professional and
                        mobile-responsive website.
                      </p>
                      <p>
                        At {COMPANY_INFO.name}, we help startups, entrepreneurs and
                        established businesses build powerful websites that showcase
                        their services, establish credibility and generate customer
                        enquiries.
                      </p>
                      <p>
                        Whether you need a business website, corporate website,
                        portfolio website or e-commerce platform, our team delivers
                        digital solutions tailored to your business requirements.
                      </p>
                    </>
                  )}
                </div>

                {/* Starting Package Feature Strip */}
                <div className="glass-card rounded-xl p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DCE7F5] pb-3">
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1274C0]">
                      Starting Business Website Package
                    </span>
                    <span className="font-display text-xl font-extrabold text-[#FF6C00] tabular-nums">
                      Starting at ₹9,950*
                    </span>
                  </div>
                  <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {HERO_HIGHLIGHTS.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-sm text-[#002060]"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1274C0]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA Buttons */}
                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <a
                    href="#quote-section"
                    className="inline-flex items-center justify-center gap-2 rounded-lg btn-orange-primary px-6 py-3.5 text-sm font-semibold text-white transition-all whitespace-nowrap shrink-0"
                  >
                    <span>Get Your Website Today</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <Link
                    href="/contact#quote-section"
                    className="inline-flex items-center justify-center rounded-lg border border-[#1274C0]/30 bg-white px-5 py-3.5 text-sm font-semibold text-[#002060] transition-colors hover:border-[#1274C0] hover:bg-[#F2F7FE] whitespace-nowrap shrink-0"
                  >
                    Get a Free Consultation
                  </Link>
                  <a
                    href={COMPANY_INFO.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Right Column Hero Visual & Snapshot */}
              <div className="flex flex-col gap-5 lg:col-span-5">
                <div className="glass-card-elevated overflow-hidden rounded-2xl p-2.5">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#DCE7F5] bg-[#EEF4FC]">
                    <Image
                      src="/images/hero-stackearn-light-showcase.png"
                      alt="Responsive business website development showcase engineered by StackEarn IT Solutions"
                      width={948}
                      height={625}
                      priority
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain"
                    />
                  </div>
                </div>

                <div className="glass-card rounded-xl p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1274C0]">
                        {COMPANY_INFO.name}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[#4C6285]">
                        Website Development Company in Jaipur serving businesses
                        across India and worldwide.
                      </p>
                    </div>
                    <Smartphone className="h-5 w-5 shrink-0 text-[#FF6C00]" />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#DCE7F5] pt-3.5 text-xs text-[#4C6285]">
                    <a
                      href={COMPANY_INFO.phoneHref}
                      className="inline-flex items-center gap-1.5 font-semibold text-[#002060] hover:text-[#1274C0] tabular-nums"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#1274C0]" />
                      <span>+91 78509 72904</span>
                    </a>
                    <span aria-hidden="true">·</span>
                    <a
                      href={`mailto:${COMPANY_INFO.email}`}
                      className="font-semibold text-[#1274C0] hover:underline"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Why Does Your Business Need a Professional Website? */}
        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                Why Does Your Business Need a Professional Website?
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.65rem,3vw,2.45rem)] font-extrabold text-[#002060] [text-wrap:balance]">
                Your Business Deserves a Strong Online Presence
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#4C6285]">
                Today, customers search online before choosing a product or
                service. Without a professional website, your business may miss
                valuable opportunities to connect with potential customers.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {WHY_NEED_WEBSITE.map((benefit) => (
                <article
                  key={benefit.number}
                  className="glass-card flex flex-col gap-3 rounded-xl p-6 transition-colors hover:border-[#1274C0]/55"
                >
                  <span className="font-mono text-sm font-bold text-[#FF6C00] tabular-nums">
                    {benefit.number}.
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#002060]">
                    {benefit.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#4C6285]">
                    {benefit.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Website Development Services We Offer */}
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                  Website Development Services We Offer
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.65rem,3vw,2.45rem)] font-extrabold text-[#002060] [text-wrap:balance]">
                  Complete Website Solutions for Different Business Needs
                </h2>
              </div>
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1274C0] transition-colors hover:text-[#FF6C00] shrink-0"
              >
                <span>View Portfolio Work</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {WEBSITE_SERVICES_OFFERED.map((item) => {
                const Icon = item.icon;
                const isOrange = item.accent === 'orange';
                return (
                  <article
                    key={item.number}
                    className={`glass-card flex flex-col justify-between gap-5 rounded-xl border-b-4 p-6 transition-colors hover:border-[#1274C0]/55 ${
                      isOrange ? 'border-b-[#FF6C00]' : 'border-b-[#1274C0]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`flex h-11 w-11 items-center justify-center rounded-xl text-white ${
                            isOrange ? 'service-tile-cyan' : 'service-tile-blue'
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <span
                          className={`font-mono text-xs font-bold tabular-nums ${
                            isOrange ? 'text-[#FF6C00]' : 'text-[#1274C0]'
                          }`}
                        >
                          {item.number}
                        </span>
                      </div>

                      <h3 className="mt-5 font-display text-lg font-bold text-[#002060]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#4C6285]">
                        {item.description}
                      </p>

                      <ul className="mt-4 space-y-2 border-t border-[#DCE7F5] pt-4">
                        {item.features.map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2 text-xs leading-relaxed text-[#385073]"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1274C0]" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <a
                      href="#quote-section"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1274C0] transition-colors hover:text-[#FF6C00]"
                    >
                      <span>Request Quotation</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. What Is Included in Our Website Package? */}
        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                  What Is Included in Our Website Package?
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.65rem,3vw,2.4rem)] font-extrabold text-[#002060] [text-wrap:balance]">
                  Everything You Need to Establish Your Online Presence
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#4C6285]">
                  Our starting business website package is designed to provide
                  essential features for businesses looking to launch their
                  digital presence.
                </p>
                <p className="mt-5 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] p-4 text-xs leading-relaxed text-[#4C6285]">
                  *Final features and scope will be confirmed according to the
                  selected package and project requirements. Domain, hosting,
                  premium integrations and additional development may be charged
                  separately.
                </p>
              </div>

              <div className="glass-card rounded-xl p-6 sm:p-8 lg:col-span-7">
                <h3 className="font-display text-lg font-bold text-[#002060]">
                  Website Features Included
                </h3>
                <ul className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {INCLUDED_FEATURES.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] px-3.5 py-3 text-sm text-[#002060]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1274C0]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Our Website Development Process */}
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                Our Website Development Process
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.65rem,3vw,2.45rem)] font-extrabold text-[#002060] [text-wrap:balance]">
                From Your Idea to a Live Business Website
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {DEVELOPMENT_PROCESS_STEPS.map((phase) => (
                <article
                  key={phase.step}
                  className="glass-card flex flex-col gap-3 rounded-xl p-6 transition-colors hover:border-[#1274C0]/55"
                >
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1274C0] tabular-nums">
                    {phase.step}
                  </span>
                  <h3 className="font-display text-base font-bold leading-snug text-[#002060]">
                    {phase.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#4C6285]">
                    {phase.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Why Choose StackEarn IT Solutions? */}
        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                Why Choose {COMPANY_INFO.name}?
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.65rem,3vw,2.45rem)] font-extrabold text-[#002060] [text-wrap:balance]">
                Your Technology Partner for Digital Growth
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#4C6285]">
                At {COMPANY_INFO.name}, we focus on developing practical,
                professional and scalable digital solutions for businesses.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {WHY_CHOOSE_STACKEARN.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <article
                    key={pillar.title}
                    className="glass-card flex flex-col gap-3.5 rounded-xl p-6 transition-colors hover:border-[#1274C0]/55"
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${
                          idx % 2 === 0
                            ? 'service-tile-blue'
                            : 'service-tile-cyan'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="font-display text-base font-bold text-[#002060]">
                        {pillar.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-[#4C6285]">
                      {pillar.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. Affordable Website Development Pricing */}
        <section
          id="pricing"
          className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                Affordable Website Development Pricing
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.6rem)] font-extrabold text-[#002060] [text-wrap:balance]">
                Launch Your Business Website Starting at{' '}
                <span className="text-[#1274C0] tabular-nums">₹9,950</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#4C6285] sm:text-base">
                Get started with a professional website without making a large
                initial investment.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
              {/* Primary Starting Package Card */}
              <div className="glass-card-elevated flex flex-col justify-between rounded-2xl border-2 border-[#1274C0]/35 p-7 sm:p-9 lg:col-span-7">
                <div>
                  <div className="flex flex-col justify-between gap-4 border-b border-[#DCE7F5] pb-6 sm:flex-row sm:items-end">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                        Starting Package
                      </p>
                      <h3 className="mt-1.5 font-display text-2xl font-extrabold text-[#002060]">
                        Professional Business Website
                      </h3>
                    </div>
                    <div className="sm:text-right">
                      <div className="font-display text-4xl font-extrabold text-[#FF6C00] tabular-nums">
                        ₹9,950*
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-[#4C6285]">
                        Starting Price
                      </div>
                    </div>
                  </div>

                  <p className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-[#4C6285]">
                    Package Highlights
                  </p>
                  <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {PRICING_PACKAGE_HIGHLIGHTS.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-center gap-2.5 text-sm text-[#002060]"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1274C0]" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[#DCE7F5] pt-6">
                  <a
                    href="#quote-section"
                    className="inline-flex items-center justify-center gap-2 rounded-lg btn-orange-primary px-6 py-3.5 text-sm font-semibold text-white transition-all whitespace-nowrap shrink-0"
                  >
                    <span>Get This Website</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href={COMPANY_INFO.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] px-5 py-3.5 text-sm font-semibold text-[#002060] transition-colors hover:border-[#25D366] whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="h-4 w-4 text-[#16A34A]" />
                    <span>Discuss Package on WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Custom Quotation & Scope Note Card */}
              <div className="glass-card flex flex-col justify-between gap-6 rounded-2xl p-7 sm:p-9 lg:col-span-5">
                <div className="space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                    Custom Scope &amp; Enterprise Builds
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#002060]">
                    Need advanced functionality, e-commerce, custom integrations
                    or a larger website?
                  </h3>
                  <p className="text-sm leading-relaxed text-[#4C6285]">
                    Contact our team for a customized quotation. We prepare
                    clear, itemized proposals covering multi-page corporate
                    sites, custom web applications, e-commerce stores, CRM
                    workflows, and third-party API integrations.
                  </p>

                  <div className="rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] p-4 text-xs leading-relaxed text-[#4C6285]">
                    *Final pricing depends on the approved project scope.
                    Applicable taxes, domain, hosting, renewals and additional
                    features will be communicated separately.
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <a
                    href="#quote-section"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#1274C0]/35 bg-[#EAF3FE] px-5 py-3.5 text-sm font-semibold text-[#002060] transition-colors hover:bg-[#DCEBFC]"
                  >
                    <span>Request Custom Quotation</span>
                    <ArrowRight className="h-4 w-4 text-[#1274C0]" />
                  </a>
                  <Link
                    href="/services/website-development"
                    className="inline-flex items-center justify-center text-xs font-semibold text-[#1274C0] hover:underline"
                  >
                    Explore Custom Web Engineering Architecture →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Industries We Serve */}
        <section className="border-b border-[#DCE7F5] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                  Industries We Serve
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.65rem,3vw,2.45rem)] font-extrabold text-[#002060] [text-wrap:balance]">
                  Website Solutions for Every Industry
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#4C6285] sm:text-base">
                  We develop websites for businesses across different industries.
                </p>
              </div>
              <Link
                href="/industries"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1274C0] transition-colors hover:text-[#FF6C00] shrink-0"
              >
                <span>Explore Industry Solutions</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {INDUSTRIES_WE_SERVE.map((industry) =>
                industry.href ? (
                  <Link
                    key={industry.label}
                    href={industry.href}
                    className="glass-card group flex items-center justify-between gap-3 rounded-xl px-5 py-4 transition-colors hover:border-[#1274C0]/55"
                  >
                    <span className="font-display text-sm font-bold text-[#002060] group-hover:text-[#1274C0]">
                      {industry.label}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#1274C0] transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ) : (
                  <div
                    key={industry.label}
                    className="glass-card flex items-center justify-between gap-3 rounded-xl px-5 py-4"
                  >
                    <span className="font-display text-sm font-bold text-[#002060]">
                      {industry.label}
                    </span>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF6C00]" />
                  </div>
                )
              )}
            </div>
          </div>
        </section>

        {/* 9. Frequently Asked Questions */}
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
                Frequently Asked Questions
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.65rem,3vw,2.45rem)] font-extrabold text-[#002060] [text-wrap:balance]">
                Common Questions About Website Development
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {WEBSITE_DEV_FAQS.map((faq) => (
                <article
                  key={faq.id}
                  className="glass-card flex flex-col gap-2.5 rounded-xl p-6"
                >
                  <span className="font-mono text-xs font-bold text-[#1274C0] tabular-nums">
                    {faq.id}
                  </span>
                  <h3 className="font-display text-base font-bold leading-snug text-[#002060]">
                    {faq.q}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#4C6285]">
                    {faq.a}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 10. Ready to Take Your Business Online? + Quote Form */}
        <section
          id="quote-section"
          className="atmospheric-quote-bg border-b border-[#DCE7F5] py-20"
        >
          <div className="mx-auto max-w-4xl space-y-10 px-6">
            <div className="glass-card rounded-2xl p-7 text-center sm:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1274C0]">
                Ready to Take Your Business Online?
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#002060] sm:text-3xl [text-wrap:balance]">
                Let&apos;s Build a Professional Website for Your Business!
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#4C6285] sm:text-base">
                Your business deserves a professional digital presence. Get
                started with {COMPANY_INFO.name} and turn your business idea into
                a professional online experience.
              </p>

              <div className="mt-5 font-display text-xl font-extrabold text-[#FF6C00] tabular-nums">
                Starting at ₹9,950*
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
                <a
                  href="#quote-form-anchor"
                  className="inline-flex items-center justify-center gap-2 rounded-lg btn-orange-primary px-6 py-3.5 text-sm font-semibold text-white transition-all whitespace-nowrap shrink-0"
                >
                  <span>Discuss Your Project</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  href="/contact#quote-section"
                  className="inline-flex items-center justify-center rounded-lg border border-[#1274C0]/30 bg-white px-5 py-3.5 text-sm font-semibold text-[#002060] transition-colors hover:border-[#1274C0] hover:bg-[#F2F7FE] whitespace-nowrap shrink-0"
                >
                  Get a Free Consultation
                </Link>
                <a
                  href={COMPANY_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Contact Us on WhatsApp</span>
                </a>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-3 border-t border-[#DCE7F5] pt-6 text-xs text-[#4C6285] sm:grid-cols-3">
                <div>
                  <span className="font-semibold text-[#002060]">
                    {COMPANY_INFO.name}
                  </span>
                  <p className="mt-0.5">
                    Your Technology Partner for Digital Growth.
                  </p>
                </div>
                <div>
                  <span className="font-semibold text-[#002060]">Website</span>
                  <p className="mt-0.5">
                    <Link
                      href="/"
                      className="font-semibold text-[#1274C0] hover:underline"
                    >
                      https://stackearn.com
                    </Link>
                  </p>
                </div>
                <div>
                  <span className="font-semibold text-[#002060]">
                    Phone / WhatsApp
                  </span>
                  <p className="mt-0.5">
                    <a
                      href={COMPANY_INFO.phoneHref}
                      className="font-semibold text-[#1274C0] hover:underline tabular-nums"
                    >
                      +91 78509 72904
                    </a>
                  </p>
                </div>
              </div>
            </div>

            <div id="quote-form-anchor">
              <QuoteForm
                headingPrefix="Get Your Business"
                headingHighlight="Website"
                defaultService="Website Development"
                subtitle="Share your business details and requirements below. Our team at StackEarn IT Solutions will confirm package deliverables and follow up promptly."
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

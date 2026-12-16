import type { Metadata } from 'next';
import {
  MapPin,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import QuoteForm from '@/components/QuoteForm';
import SocialLinks from '@/components/SocialLinks';
import { COMPANY_INFO } from '@/lib/stackearn-data';
import {
  getPublicNavigationAndFooter,
  getPublishedPageBySlug,
} from '@/lib/server/cms-public';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [pageDoc, bundle] = await Promise.all([
    getPublishedPageBySlug('contact'),
    getPublicNavigationAndFooter(),
  ]);
  const siteName = bundle.siteSettings.siteName || COMPANY_INFO.name;
  const title = pageDoc?.seoTitle || 'Contact Us';
  const description =
    pageDoc?.metaDescription ||
    `Contact ${siteName} in Jaipur, Rajasthan, India. Reach our team via ${bundle.siteSettings.contactEmail} or ${bundle.siteSettings.phoneDisplay}.`;

  return {
    title,
    description,
    alternates: {
      canonical: pageDoc?.canonicalUrl || '/contact',
    },
    openGraph: {
      title: `${title} | ${siteName}`,
      description,
    },
  };
}

const WORKING_STEPS = [
  {
    step: '01',
    title: 'Requirement Review',
    detail:
      'Share your website, mobile application, custom software, or growth goals through the form or WhatsApp.',
  },
  {
    step: '02',
    title: 'Scope & Architecture Call',
    detail:
      'Discuss key features, target users, integrations, and timeline directly with our team.',
  },
  {
    step: '03',
    title: 'Tailored Proposal',
    detail:
      'Receive a structured project roadmap, recommended tech stack, and milestone estimate.',
  },
];

export default async function ContactPage() {
  const [bundle, pageDoc] = await Promise.all([
    getPublicNavigationAndFooter(),
    getPublishedPageBySlug('contact'),
  ]);
  const site = bundle.siteSettings;
  const siteName = site.siteName || COMPANY_INFO.name;
  const email = site.contactEmail || COMPANY_INFO.email;
  const phoneDisplay = site.phoneDisplay || COMPANY_INFO.phoneDisplay;
  const phoneHref = `tel:${phoneDisplay.replace(/[^+\d]/g, '')}`;
  const address = site.address || COMPANY_INFO.address;
  const whatsappUrl = site.whatsappUrl || COMPANY_INFO.whatsappUrl;

  const contactJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: `Contact ${siteName}`,
    url: 'https://stackearn.com/contact',
    mainEntity: {
      '@type': 'Organization',
      name: siteName,
      email,
      telephone: phoneDisplay,
      address: {
        '@type': 'PostalAddress',
        streetAddress: address,
        addressLocality: 'Jaipur',
        addressRegion: 'Rajasthan',
        postalCode: '302020',
        addressCountry: 'IN',
      },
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
        name: 'Contact Us',
        item: 'https://stackearn.com/contact',
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFF] text-[#002060]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([contactJsonLd, breadcrumbJsonLd]),
        }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Top Hero Intro */}
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16">
          <div className="mx-auto max-w-7xl px-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
              {pageDoc?.heroBadge || `Contact ${siteName}`}
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-[clamp(2rem,3.6vw,3rem)] font-extrabold leading-[1.15] tracking-tight text-[#002060] [text-wrap:balance]">
              {pageDoc?.heroHeadline || (
                <>
                  Let&rsquo;s Build Your Next{' '}
                  <span className="text-[#1274C0]">Digital Solution Together</span>
                </>
              )}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#4C6285]">
              {pageDoc?.heroDescription ||
                'Planning a website, mobile app, custom CRM/ERP, e-commerce store, or digital marketing campaign? Connect with our Jaipur team or submit your project details below.'}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-6 text-sm text-[#4C6285]">
              <span className="inline-flex items-center gap-2 font-medium text-[#002060]">
                <MapPin className="h-4 w-4 text-[#FF6C00]" />
                <span>Jaipur Headquarters · India</span>
              </span>
              <span className="inline-flex items-center gap-2 font-medium text-[#002060]">
                <ShieldCheck className="h-4 w-4 text-[#1274C0]" />
                <span>Direct Team Consultation</span>
              </span>
            </div>
          </div>
        </section>

        {/* Get In Touch + Request A Quote Form */}
        <section
          id="quote-section"
          className="atmospheric-quote-bg border-b border-[#DCE7F5] py-16 lg:py-20"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 lg:grid-cols-12">
            {/* Left Column: Direct Jaipur HQ + WhatsApp + Social Links */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              <div className="glass-card rounded-xl p-6 sm:p-8">
                <h2 className="font-display text-2xl font-extrabold text-[#002060]">
                  Get in <span className="text-[#1274C0]">Touch</span>
                </h2>
                <p className="mt-2 text-sm text-[#4C6285]">
                  Reach {siteName} directly via phone, email, or our Jaipur
                  headquarters.
                </p>

                <div className="mt-6 space-y-3.5 text-sm text-[#385073]">
                  <a
                    href={phoneHref}
                    className="flex items-center gap-3 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] px-4 py-3.5 font-medium transition-colors hover:border-[#1274C0] hover:text-[#1274C0]"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-[#1274C0]" />
                    <span>{phoneDisplay}</span>
                  </a>

                  <a
                    href={`mailto:${email}`}
                    className="flex items-center gap-3 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] px-4 py-3.5 font-medium transition-colors hover:border-[#1274C0] hover:text-[#1274C0]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#1274C0]" />
                    <span>{email}</span>
                  </a>

                  <div className="flex items-start gap-3 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] px-4 py-3.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6C00]" />
                    <span className="leading-relaxed">{address}</span>
                  </div>
                </div>

                {/* WhatsApp CTA */}
                <div className="mt-6 border-t border-[#DCE7F5] pt-6">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Chat on WhatsApp ({phoneDisplay})</span>
                  </a>
                </div>

                {/* Official @stackearn Social Channels */}
                <div className="mt-6 border-t border-[#DCE7F5] pt-5">
                  <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#4C6285]">
                    Connect With @stackearn
                  </div>
                  <SocialLinks />
                </div>
              </div>

              {/* Working Process */}
              <div className="glass-card rounded-xl p-6 sm:p-7">
                <h2 className="font-display text-lg font-bold text-[#002060]">
                  What Happens After You Reach Out
                </h2>
                <div className="mt-4 space-y-4">
                  {WORKING_STEPS.map((item) => (
                    <div key={item.step} className="flex items-start gap-3">
                      <span className="pt-0.5 font-mono text-xs font-bold text-[#FF6C00]">
                        {item.step}.
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-[#002060]">
                          {item.title}
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#4C6285]">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Request A Quote Form */}
            <div className="lg:col-span-7">
              <QuoteForm
                headingPrefix="Request A"
                headingHighlight="Quote"
                subtitle="Tell us about your website, mobile app, custom software, or marketing requirements for a tailored response."
                leadSource="contact-us"
                compact
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

import type { Metadata } from 'next';
import { Mulish, Instrument_Sans, Spline_Sans_Mono } from 'next/font/google';
import AiAssistantWidget from '@/components/AiAssistantWidget';
import SiteTelemetryTracker from '@/components/SiteTelemetryTracker';
import { getPublicNavigationAndFooter } from '@/lib/server/cms-public';
import './globals.css';

const mulish = Mulish({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const splineSansMono = Spline_Sans_Mono({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

const SITE_URL = process.env.APP_URL || 'https://stackearn.com';

export async function generateMetadata(): Promise<Metadata> {
  const defaultTitle =
    'StackEarn IT Solutions | Software, Mobile Apps & Digital Growth';
  const defaultDesc =
    'StackEarn IT Solutions builds scalable digital products, mobile applications, websites, CRM/ERP platforms, and e-commerce solutions from Jaipur, India.';
  const defaultOg = '/assets/aistudio/image_9bbb4f97.png';

  try {
    const bundle = await getPublicNavigationAndFooter();
    const seo = bundle.seoSettings;
    const title = seo?.defaultTitle?.trim() || defaultTitle;
    const template = seo?.titleTemplate?.trim() || '%s | StackEarn IT Solutions';
    const description = seo?.defaultDescription?.trim() || defaultDesc;
    const ogImage = seo?.defaultOgImage?.trim() || defaultOg;
    const gscTag = seo?.googleSearchConsoleTag?.trim();

    return {
      metadataBase: new URL(SITE_URL),
      title: {
        default: title,
        template,
      },
      description,
      keywords: seo?.defaultKeywords?.length ? seo.defaultKeywords : undefined,
      alternates: {
        canonical: '/',
      },
      robots: {
        index: true,
        follow: true,
      },
      verification: gscTag ? { google: gscTag } : undefined,
      openGraph: {
        title,
        description,
        type: 'website',
        siteName: bundle.siteSettings?.siteName || 'StackEarn IT Solutions',
        images: [
          {
            url: ogImage,
            width: 1672,
            height: 941,
            alt: 'StackEarn IT Solutions software development, web, mobile app, CRM and digital marketing company',
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
      },
    };
  } catch {
    return {
      metadataBase: new URL(SITE_URL),
      title: {
        default: defaultTitle,
        template: '%s | StackEarn IT Solutions',
      },
      description: defaultDesc,
      alternates: { canonical: '/' },
      robots: { index: true, follow: true },
      openGraph: {
        title: defaultTitle,
        description: defaultDesc,
        type: 'website',
        siteName: 'StackEarn IT Solutions',
        images: [{ url: defaultOg, width: 1672, height: 941 }],
      },
      twitter: {
        card: 'summary_large_image',
        title: defaultTitle,
        description: defaultDesc,
      },
    };
  }
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ProfessionalService'],
    name: 'StackEarn IT Solutions',
    url: SITE_URL,
    email: 'sales@stackearn.com',
    telephone: '+91-7850972904',
    founder: {
      '@type': 'Person',
      name: 'Bhim Singh Saini',
      jobTitle: 'Founder & CEO',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress:
        '3rd Floor, Monika Vihar, 50-51, Shiv Choudhary Nagar, Manyawas, Mohru Nagar',
      addressLocality: 'Jaipur',
      addressRegion: 'Rajasthan',
      postalCode: '302020',
      addressCountry: 'IN',
    },
    sameAs: [
      'https://www.youtube.com/@stackearn',
      'https://www.facebook.com/stackearn',
      'https://www.instagram.com/stackearn/',
      'https://www.linkedin.com/company/stackearn/',
    ],
    description:
      'Technology company delivering scalable digital products, mobile applications, web platforms, and business automation solutions.',
  };

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'StackEarn IT Solutions',
    url: SITE_URL,
  };

  return (
    <html
      lang="en"
      className={`${mulish.variable} ${instrumentSans.variable} ${splineSansMono.variable} scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#F7FAFF] text-[#002060] font-sans antialiased selection:bg-[#1274C0]/15 selection:text-[#002060]"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([organizationJsonLd, websiteJsonLd]),
          }}
        />
        <SiteTelemetryTracker />
        {children}
        <AiAssistantWidget />
      </body>
    </html>
  );
}

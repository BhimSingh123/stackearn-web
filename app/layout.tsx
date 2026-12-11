import type { Metadata } from 'next';
import { Mulish, Instrument_Sans, Spline_Sans_Mono } from 'next/font/google';
import AiAssistantWidget from '@/components/AiAssistantWidget';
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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'StackEarn IT Solutions | Software, Mobile Apps & Digital Growth',
    template: '%s | StackEarn IT Solutions',
  },
  description:
    'StackEarn IT Solutions builds scalable digital products, mobile applications, websites, CRM/ERP platforms, and e-commerce solutions from Jaipur, India.',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'StackEarn IT Solutions | Software, Mobile Apps & Digital Growth',
    description:
      'StackEarn IT Solutions builds scalable digital products, mobile applications, websites, CRM/ERP platforms, and e-commerce solutions.',
    type: 'website',
    siteName: 'StackEarn IT Solutions',
    images: [
      {
        url: '/assets/aistudio/image_ca9c1c30.png',
        width: 1672,
        height: 941,
        alt: 'StackEarn IT Solutions enterprise software, AI automation, web and mobile engineering',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'StackEarn IT Solutions | Software, Mobile Apps & Digital Growth',
    description:
      'StackEarn IT Solutions builds scalable digital products, mobile applications, websites, CRM/ERP platforms, and e-commerce solutions.',
  },
};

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
      className={`${mulish.variable} ${instrumentSans.variable} ${splineSansMono.variable} dark scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#050816] text-white font-sans antialiased selection:bg-[#00C8F0]/25 selection:text-white"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([organizationJsonLd, websiteJsonLd]),
          }}
        />
        {children}
        <AiAssistantWidget />
      </body>
    </html>
  );
}

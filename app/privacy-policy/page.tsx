import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { COMPANY_INFO } from '@/lib/stackearn-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Privacy Policy | StackEarn IT Solutions',
  description:
    'Detailed Privacy Policy describing how StackEarn IT Solutions collects, uses, processes, and safeguards visitor enquiry, quote, hire consultation, and AI Assistant data.',
  alternates: {
    canonical: '/privacy-policy',
  },
  openGraph: {
    title: 'Privacy Policy | StackEarn IT Solutions',
    description:
      'Learn about data collection, enquiry handling, AI Assistant disclosures, cookies, and privacy rights at StackEarn IT Solutions.',
    url: '/privacy-policy',
    type: 'website',
  },
};

const PRIVACY_SECTIONS = [
  {
    number: '1',
    title: 'Introduction',
    paragraphs: [
      `${COMPANY_INFO.name} respects the privacy of website visitors, prospective clients, and business partners. This Privacy Policy explains how personal and business information submitted through our public website (stackearn.com) is handled across enquiry forms, consultation requests, technical endpoints, and the StackEarn AI Assistant.`,
      'This document describes current website behavior accurately and is intended to be reviewed by a qualified legal professional prior to final commercial publication. Nothing on this page represents formal legal advice or an unverified compliance certification.',
    ],
  },
  {
    number: '2',
    title: 'Company Identity and Contact Information',
    paragraphs: [
      `Data Controller / Operator: ${COMPANY_INFO.name}`,
      `Founder & CEO: ${COMPANY_INFO.founder}`,
      `Headquarters Address: ${COMPANY_INFO.address}`,
      `Email: ${COMPANY_INFO.email} | Telephone / WhatsApp: ${COMPANY_INFO.phoneDisplay}`,
    ],
  },
  {
    number: '3',
    title: 'Information We Collect',
    paragraphs: [
      'We collect only the information voluntarily submitted by visitors through interactive website forms or chat conversations, together with minimal technical request metadata required to protect API routes against automated abuse.',
      'We do not purchase third-party data broker profiles, and our public website does not require visitor account logins or payment card collection.',
    ],
  },
  {
    number: '4',
    title: 'Information Provided by Visitors',
    paragraphs: [
      'Visitors may choose to provide personal or company identification and project descriptions when seeking a quotation, requesting a consultation, or asking questions through the AI Assistant.',
      'Providing information is voluntary; however, certain fields (such as Full Name, Email, Phone Number, and Project Description) are necessary so our team can respond accurately to enquiries.',
    ],
  },
  {
    number: '5',
    title: 'Contact, Quote & Hire Consultation Form Data',
    paragraphs: [
      'When you submit the Request A Quote form (/contact#quote-section, home page, or service pages) or the Hire StackEarn Consultation form (/hire-me#hire-form), the website collects your Full Name, optional Company Name, Email Address, Phone Number, Selected Service, Budget Range, Country or Preferred Contact Method, Project Description, and any optional reference document (.pdf, .doc, .docx, .zip, .png, .jpg, .jpeg, up to 10MB) you upload.',
      'This data is validated server-side via /api/enquiries and used strictly to evaluate project scope, check feasibility, and coordinate communication with you.',
    ],
  },
  {
    number: '6',
    title: 'Technical and Usage Information',
    paragraphs: [
      'When your browser accesses pages or submits requests to server APIs (/api/captcha, /api/enquiries, /api/assistant), standard HTTP network metadata such as request headers, IP address (for temporary sliding-window rate limiting on the AI Assistant), browser user agent, and timestamps may be processed temporarily by our web hosting runtime.',
      'StackEarn does not attach invasive behavioral fingerprinting scripts on this website. [Company Confirmation Required: Update this section if Google Analytics or Meta Pixel tracking tags are enabled in production.]',
    ],
  },
  {
    number: '7',
    title: 'Cookies and Similar Technologies',
    paragraphs: [
      'This website prioritizes clean stateless and server-signed tokens rather than advertising tracking cookies. Our anti-spam CAPTCHA endpoint (/api/captcha) issues signed cryptographic challenge tokens passed explicitly with form submissions.',
      'Third-party hosting providers or embedded external destinations (if navigated away to Google Play, social profiles, or Meta platforms) apply their own cookie policies.',
    ],
  },
  {
    number: '8',
    title: 'Purpose of Data Processing',
    paragraphs: [
      'Submitted enquiry and consultation information is processed solely to: (a) review your software, website, mobile app, AI automation, or digital marketing requirements; (b) prepare project estimates or scope recommendations; (c) communicate via your selected channel; (d) protect public forms and AI APIs from spam and prompt abuse; and (e) operate the StackEarn AI Assistant.',
    ],
  },
  {
    number: '9',
    title: 'Communication and Enquiries',
    paragraphs: [
      `Following a Request A Quote or Hire consultation submission, ${COMPANY_INFO.name} may contact you via the email address, phone number, or WhatsApp preference you indicated to clarify technical requirements or schedule a discovery call.`,
    ],
  },
  {
    number: '10',
    title: 'AI Assistant Data Handling',
    paragraphs: [
      'Our website features the StackEarn AI Assistant (/api/assistant) powered by server-side generative AI models (Google Gemini API via the official @google/genai SDK). Messages and limited recent conversation context you enter in the AI chat drawer are transmitted securely from our Next.js server to the AI API provider solely to generate helpful responses grounded in approved StackEarn public information.',
      'Visitors should NOT enter confidential business secrets, passwords, payment card details, government identification numbers, or sensitive personal data into the AI Assistant chat window. Conversation history stays in your browser tab memory during the session and is cleared when you refresh or click Clear Chat.',
    ],
  },
  {
    number: '11',
    title: 'Third-Party Services and Integrations',
    paragraphs: [
      'To deliver website functionality, we rely on infrastructure and integration providers including cloud web hosting (such as Vercel or Node.js cloud environments) and the server-side Gemini API for AI Assistant responses. Direct outbound links to WhatsApp (wa.me), Google Play, Vercel project previews, and @stackearn social channels leave our website and are governed by those providers’ privacy practices.',
    ],
  },
  {
    number: '12',
    title: 'Data Sharing and Disclosure',
    paragraphs: [
      'StackEarn IT Solutions does not sell, rent, or trade visitor personal information or uploaded project briefs to third-party marketing brokers. Information is disclosed only to authorized internal team members working on your consultation, essential technical infrastructure/AI API processors acting to operate the site, or where legally required by applicable law.',
    ],
  },
  {
    number: '13',
    title: 'Data Retention',
    paragraphs: [
      'Active project enquiry data is retained only as needed to evaluate potential collaboration, maintain business communication records, or transition into an active client engagement. [Company Confirmation Required: Exact retention timeframes for unaccepted quotes, server logs, and enquiry backups to be finalized per StackEarn internal retention policy.]',
    ],
  },
  {
    number: '14',
    title: 'Security Measures',
    paragraphs: [
      'We implement practical engineering safeguards including HTTPS transport encryption, server-side input validation, strict file extension and size checks (10MB cap), single-use HMAC-SHA256 CAPTCHA verification tokens, rate limiting on AI endpoints, and server-only environment variable isolation for API secrets.',
      'While we take reasonable care to safeguard information processed by this site, no internet transmission or electronic storage system can be guaranteed to be 100% secure.',
    ],
  },
  {
    number: '15',
    title: 'User Rights and Requests',
    paragraphs: [
      `Depending on applicable privacy laws, you may contact ${COMPANY_INFO.name} to request access to enquiry details you submitted, ask for corrections to inaccurate contact details, request deletion of submitted enquiry records, or withdraw consent for follow-up communication.`,
      `Requests can be sent anytime to ${COMPANY_INFO.email}.`,
    ],
  },
  {
    number: '16',
    title: "Children's Privacy",
    paragraphs: [
      'This corporate website and its project enquiry and hiring forms are intended for business owners, organizations, and adult professionals. We do not knowingly collect personal data from children under applicable statutory age thresholds.',
    ],
  },
  {
    number: '17',
    title: 'External Website Links',
    paragraphs: [
      'Our portfolio and blog pages link to verified live websites (such as tirthankara.shop, rihanta-estates.vercel.app, jivaestates.vercel.app) and Google Play Store listings (Beego Live and Bindash Voice). StackEarn is not responsible for the independent privacy practices or content operated on external domains.',
    ],
  },
  {
    number: '18',
    title: 'International Data Processing',
    paragraphs: [
      `Although ${COMPANY_INFO.name} is headquartered in Jaipur, Rajasthan, India, cloud hosting servers and third-party AI API infrastructure may process technical requests across international cloud regions depending on deployment routing.`,
    ],
  },
  {
    number: '19',
    title: 'Policy Updates',
    paragraphs: [
      'We may update this Privacy Policy whenever website features, data integrations, or internal business practices evolve. Updated versions will be published on /privacy-policy with a revised review date.',
    ],
  },
  {
    number: '20',
    title: 'Contact Information',
    paragraphs: [
      `For any questions, confidentiality requests (including Mutual NDAs prior to scoping), or data deletion enquiries, please contact ${COMPANY_INFO.name} at ${COMPANY_INFO.email}, call ${COMPANY_INFO.phoneDisplay}, or write to ${COMPANY_INFO.address}`,
    ],
  },
];

export default function PrivacyPolicyPage() {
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
        name: 'Privacy Policy',
        item: 'https://stackearn.com/privacy-policy',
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
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-14 lg:py-18">
          <div className="mx-auto max-w-4xl px-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6C00]">
              Legal &amp; Data Transparency
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#002060] sm:text-4xl">
              Privacy Policy
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#4C6285]">
              Applies to {COMPANY_INFO.name} (stackearn.com) · Last updated
              December 11, 2026
            </p>
            <div className="mt-5 rounded-xl border border-[#DCE7F5] bg-white px-4 py-3 text-xs leading-relaxed text-[#4C6285] shadow-xs">
              Note: This Privacy Policy reflects the website&rsquo;s actual forms,
              API routes, and AI Assistant functionality. Areas marked for
              company confirmation should be reviewed by qualified legal counsel
              prior to final commercial sign-off.
            </div>
          </div>
        </section>

        <section className="border-b border-[#DCE7F5] bg-white py-14 lg:py-16">
          <div className="mx-auto max-w-4xl space-y-6 px-6">
            {PRIVACY_SECTIONS.map((sec) => (
              <article
                key={sec.number}
                className="glass-card rounded-xl p-6 sm:p-7"
              >
                <h2 className="font-display text-lg font-bold text-[#002060] sm:text-xl">
                  <span className="mr-2 font-mono text-[#1274C0]">
                    {sec.number}.
                  </span>
                  {sec.title}
                </h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#385073]">
                  {sec.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </article>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 text-xs text-[#4C6285]">
              <Link
                href="/terms-and-conditions"
                className="font-semibold text-[#1274C0] hover:text-[#FF6C00]"
              >
                Read Terms &amp; Conditions →
              </Link>
              <Link
                href="/contact"
                className="font-semibold text-[#1274C0] hover:text-[#FF6C00]"
              >
                Contact StackEarn IT Solutions →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

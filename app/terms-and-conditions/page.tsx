import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { COMPANY_INFO } from '@/lib/stackearn-data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Terms and Conditions | StackEarn IT Solutions',
  description:
    'Terms and Conditions governing website access, enquiry and quotation procedures, project scoping, intellectual property, and service disclaimers for StackEarn IT Solutions.',
  alternates: {
    canonical: '/terms-and-conditions',
  },
  openGraph: {
    title: 'Terms and Conditions | StackEarn IT Solutions',
    description:
      'Review website usage terms, enquiry & quotation procedures, and intellectual property guidelines for StackEarn IT Solutions.',
    url: '/terms-and-conditions',
    type: 'website',
  },
};

const TERMS_SECTIONS = [
  {
    number: '1',
    title: 'Introduction',
    paragraphs: [
      `Welcome to ${COMPANY_INFO.name} (stackearn.com). These Terms and Conditions govern your access to our public corporate website, interactive enquiry and hiring forms, and informational resources.`,
      'Notice: This document provides structured general website and project engagement guidelines and does not constitute formal legal advice. StackEarn recommends final review by qualified legal counsel prior to formal commercial reliance.',
    ],
  },
  {
    number: '2',
    title: 'Acceptance of Terms',
    paragraphs: [
      'By browsing this website, submitting an enquiry or consultation request, or interacting with the StackEarn AI Assistant, you agree to comply with these Terms and Conditions and applicable laws.',
    ],
  },
  {
    number: '3',
    title: 'Company Information',
    paragraphs: [
      `Operator: ${COMPANY_INFO.name}`,
      `Leadership: ${COMPANY_INFO.founder} (${COMPANY_INFO.founderTitle})`,
      `Registered / Operations Address: ${COMPANY_INFO.address}`,
      `Support Email: ${COMPANY_INFO.email} | Phone: ${COMPANY_INFO.phoneDisplay}`,
    ],
  },
  {
    number: '4',
    title: 'Website Usage',
    paragraphs: [
      'You agree to use this website solely for legitimate informational evaluation and business enquiry purposes. Automated scraping, brute-force form spam, denial-of-service attempts, prompt injection testing against AI endpoints, or uploading malicious files are strictly prohibited.',
    ],
  },
  {
    number: '5',
    title: 'Services Overview',
    paragraphs: [
      `${COMPANY_INFO.name} offers Website Development, Mobile App Development, Custom Software Development, CRM & ERP Development, E-commerce Development, UI/UX Design, SEO & Digital Marketing, Meta Ads Management, IT Consulting, Cloud & Backend Solutions, and AI Development & Automation.`,
      'Descriptions on service pages explain typical technical capabilities and do not form a binding service contract until mutually scoped and confirmed in writing.',
    ],
  },
  {
    number: '6',
    title: 'Enquiry and Quotation Process',
    paragraphs: [
      'Submitting the Request A Quote form or Hire Consultation form initiates a project evaluation discussion. Selecting an indicative budget band on a web form does not constitute a final fixed-price quote or binding commitment by either party.',
    ],
  },
  {
    number: '7',
    title: 'Project Scope and Requirements',
    paragraphs: [
      'Exact functional deliverables, supported devices/browsers, third-party API integrations, and engineering architecture are established through written requirement analysis and documented in a formal proposal or Statement of Work (SOW).',
    ],
  },
  {
    number: '8',
    title: 'Proposal and Commercial Terms',
    paragraphs: [
      'Written project proposals set out specific deliverables, assumptions, and validity periods. [Pending Company Commercial Confirmation: Standard proposal validity windows and commercial sign-off procedures are confirmed individually inside each issued proposal.]',
    ],
  },
  {
    number: '9',
    title: 'Payments and Invoicing',
    paragraphs: [
      '[Pending Company Commercial Confirmation: StackEarn does not publish fixed milestone payment percentages, advance fee ratios, or generic refund rules on the public website. All invoicing schedules, currency terms, applicable taxes, and payment conditions are defined strictly inside the mutually signed commercial agreement or SOW.]',
    ],
  },
  {
    number: '10',
    title: 'Project Changes and Additional Work',
    paragraphs: [
      'Requests for new modules, design revisions beyond agreed scope, or unscheduled third-party integrations raised after project kickoff are evaluated separately and documented via a mutually approved change request specifying revised cost and delivery schedule.',
    ],
  },
  {
    number: '11',
    title: 'Client Responsibilities',
    paragraphs: [
      'Timely project execution requires client cooperation in providing accurate business content, brand assets, API/merchant credentials, account permissions (such as Google Play Console, Vercel, cloud accounts, or Meta Business Manager), and timely milestone feedback.',
    ],
  },
  {
    number: '12',
    title: 'Intellectual Property',
    paragraphs: [
      `All original website code, text, graphics, and branding on stackearn.com belong to ${COMPANY_INFO.name} unless noted otherwise. Featured client brand names, websites (such as Tirthankara, Rihanta Estates, Jeeva Estates), and mobile apps (such as Beego Live and Bindash Voice) remain the intellectual property of their respective owners.`,
      'Ownership transfer of custom-developed client software and source repositories is governed solely by the executed client agreement upon fulfillment of agreed commercial terms.',
    ],
  },
  {
    number: '13',
    title: 'Third-Party Services and Software',
    paragraphs: [
      'Client applications may incorporate third-party cloud platforms, open-source frameworks, payment gateways, Google Play / App Store distribution rules, Meta advertising policies, or AI model APIs. Fees, policy changes, or outages originating from external third-party platforms remain subject to those providers’ terms.',
    ],
  },
  {
    number: '14',
    title: 'Website Content and Accuracy',
    paragraphs: [
      'StackEarn strives to maintain accurate public information. Testimonial drafts clearly labeled "Proposed Draft · Pending Client Approval" remain illustrative drafts pending formal client sign-off and are not represented as published third-party certifications. Illustrative UI mockups represent conceptual or structural product flows.',
      'Responses generated by the StackEarn AI Assistant are informational guidance only and do not override written company proposals or contracts.',
    ],
  },
  {
    number: '15',
    title: 'Confidentiality',
    paragraphs: [
      'Project briefs and files submitted through our enquiry endpoints are treated with commercial discretion. Where formal confidentiality obligations are needed prior to sharing proprietary documentation, a separate Mutual Non-Disclosure Agreement (NDA) may be executed by both parties.',
    ],
  },
  {
    number: '16',
    title: 'Warranties and Disclaimers',
    paragraphs: [
      'Public website content and AI Assistant guidance are provided "as is" without implied warranties of uninterrupted availability or specific business outcomes (such as guaranteed search rankings or advertising returns).',
      '[Pending Company Commercial Confirmation: Post-launch defect support or warranty periods for custom software deliverables are governed exclusively by each signed client SOW rather than generic website promises.]',
    ],
  },
  {
    number: '17',
    title: 'Limitation of Liability',
    paragraphs: [
      `To the maximum extent permitted by applicable law, ${COMPANY_INFO.name} shall not be liable for indirect, incidental, or consequential damages arising from public website browsing, temporary service downtime, or reliance on non-contractual informational pages.`,
    ],
  },
  {
    number: '18',
    title: 'Service Availability',
    paragraphs: [
      'StackEarn reserves the right to update, modify, or temporarily pause website routes, forms, or AI Assistant features for maintenance, security upgrades, or operational updates without prior notice.',
    ],
  },
  {
    number: '19',
    title: 'External Links',
    paragraphs: [
      'Links to external client websites, Google Play listings, and social platforms are provided for verification and convenience. StackEarn does not control external third-party sites or guarantee their ongoing availability.',
    ],
  },
  {
    number: '20',
    title: 'Termination',
    paragraphs: [
      '[Pending Company Commercial Confirmation: Specific contract termination notice periods, milestone handover terms, and cancellation settlement provisions are established exclusively inside each executed client service agreement.]',
    ],
  },
  {
    number: '21',
    title: 'Governing Law and Jurisdiction',
    paragraphs: [
      `Subject to legal counsel confirmation and any explicit dispute clause inside a signed client contract, these website terms are intended to align with the laws of India with operational headquarters in Jaipur, Rajasthan. [Pending Company Legal Confirmation: Specific formal arbitration or court jurisdiction clauses to be confirmed by legal counsel.]`,
    ],
  },
  {
    number: '22',
    title: 'Changes to These Terms',
    paragraphs: [
      'StackEarn IT Solutions may revise these Terms and Conditions periodically by publishing the updated text on /terms-and-conditions.',
    ],
  },
  {
    number: '23',
    title: 'Contact Information',
    paragraphs: [
      `For questions regarding these Terms and Conditions or formal commercial agreements, please write to ${COMPANY_INFO.email}, call ${COMPANY_INFO.phoneDisplay}, or contact ${COMPANY_INFO.address}`,
    ],
  },
];

export default function TermsAndConditionsPage() {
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
        name: 'Terms & Conditions',
        item: 'https://stackearn.com/terms-and-conditions',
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
              Legal &amp; Engagement Guidelines
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#002060] sm:text-4xl">
              Terms &amp; Conditions
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#4C6285]">
              Applies to {COMPANY_INFO.name} (stackearn.com) · Last updated
              December 11, 2026
            </p>
            <div className="mt-5 rounded-xl border border-[#DCE7F5] bg-white px-4 py-3 text-xs leading-relaxed text-[#4C6285] shadow-xs">
              Note: Commercial terms, payment percentages, refund provisions, and
              warranty periods are not fabricated here and are finalized solely in
              mutually signed client Statements of Work. Review by qualified legal
              counsel is recommended prior to formal reliance.
            </div>
          </div>
        </section>

        <section className="border-b border-[#DCE7F5] bg-white py-14 lg:py-16">
          <div className="mx-auto max-w-4xl space-y-6 px-6">
            {TERMS_SECTIONS.map((sec) => (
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
                href="/privacy-policy"
                className="font-semibold text-[#1274C0] hover:text-[#FF6C00]"
              >
                Read Privacy Policy →
              </Link>
              <Link
                href="/hire-me"
                className="font-semibold text-[#1274C0] hover:text-[#FF6C00]"
              >
                Explore Hire StackEarn →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

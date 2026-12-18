import {
  COMPANY_INFO,
  PORTFOLIO_PROJECTS,
  SERVICES,
} from '@/lib/stackearn-data';
import { INDUSTRIES } from '@/lib/industries-data';

export const HIRE_ENGAGEMENT_MODELS = [
  {
    title: 'Fixed-Scope Project Development',
    summary:
      'Ideal when deliverables, page architecture, and functional scope are mapped upfront with defined milestones.',
  },
  {
    title: 'Custom Software Development',
    summary:
      'Tailored full-stack engineering for web platforms, business portals, and workflow systems aligned to your operations.',
  },
  {
    title: 'Dedicated Development Collaboration',
    summary:
      'Ongoing collaboration with StackEarn engineering, UI/UX, and QA specialists for evolving digital products.',
  },
  {
    title: 'Technical Consultation',
    summary:
      'Architecture planning, technology selection, feasibility review, and phased roadmapping led by Founder & CEO Bhim Singh Saini and team.',
  },
  {
    title: 'Ongoing Maintenance & Support',
    summary:
      'Post-launch updates, mobile SDK compatibility, technical SEO hygiene, and cloud upkeep.',
  },
];

export const APPROVED_PUBLIC_FAQS = [
  {
    q: 'How can I hire StackEarn IT Solutions for a project?',
    a: 'You can share your requirements on /hire-me#hire-form or /contact#quote-section, email sales@stackearn.com, or contact +91 7850972904 (call/WhatsApp).',
  },
  {
    q: 'How much does a business website cost at StackEarn?',
    a: 'Professional business website packages start at ₹9,950* (/website-development) for up to 5 standard pages, mobile responsiveness, WhatsApp & enquiry form integration, Google Maps, social links, basic on-page SEO, and deployment. Final pricing depends on approved project scope; domain, hosting, taxes, e-commerce, and custom features are scoped separately.',
  },
  {
    q: 'Where is StackEarn IT Solutions located?',
    a: COMPANY_INFO.address,
  },
  {
    q: 'Who is the Founder & CEO of StackEarn IT Solutions?',
    a: `${COMPANY_INFO.founder} (${COMPANY_INFO.founderTitle}).`,
  },
];

export function buildAssistantKnowledgeContext(): string {
  const serviceSummary = SERVICES.map(
    (s) =>
      `- ${s.title} (/services/${s.slug}): ${s.summary} Deliverables include: ${s.deliverables.slice(0, 4).join(', ')}. Relevant stack: ${s.technologies.join(', ')}.`
  ).join('\n');

  const industrySummary = INDUSTRIES.map(
    (ind) =>
      `- ${ind.name} (/industries/${ind.slug}): ${ind.shortDescription} Tech stack: ${ind.technologies.join(', ')}.`
  ).join('\n');

  const portfolioSummary = PORTFOLIO_PROJECTS.filter(
    (p) => p.defaultStatus !== 'draft'
  )
    .map(
      (p) =>
        `- ${p.title} (/portfolio/${p.slug}) | Category: ${p.category}${
          p.externalUrl ? ` | Live Link: ${p.externalUrl}` : ''
        } | Summary: ${p.shortSummary}`
    )
    .join('\n');

  const engagementSummary = HIRE_ENGAGEMENT_MODELS.map(
    (m) => `- ${m.title}: ${m.summary}`
  ).join('\n');

  const faqSummary = APPROVED_PUBLIC_FAQS.map(
    (f) => `- Q: ${f.q}\n  A: ${f.a}`
  ).join('\n');

  return `APPROVED STACKEARN PUBLIC KNOWLEDGE BASE

1. COMPANY INFORMATION
- Company Name: ${COMPANY_INFO.name}
- Founder & CEO: ${COMPANY_INFO.founder} (${COMPANY_INFO.founderTitle})
- Support Email: ${COMPANY_INFO.email}
- Phone & WhatsApp: ${COMPANY_INFO.phoneDisplay} (WhatsApp: https://wa.me/917850972904)
- Headquarters Address: ${COMPANY_INFO.address}
- Positioning: ${COMPANY_INFO.positioning}
- Public Website Routes: Home (/), Website Development (/website-development), Services (/services), Industries (/industries), Portfolio (/portfolio), About Us (/about), Hire Me (/hire-me), Blog (/blog), Contact (/contact), Privacy Policy (/privacy-policy), Terms & Conditions (/terms-and-conditions).

2. ALL ${SERVICES.length} SERVICES OFFERED
${serviceSummary}
- Starting Business Website Package (/website-development): Starting at ₹9,950* for up to 5 standard pages (Home, About Us, Services/Products, Contact Us), mobile responsive design, enquiry form, WhatsApp integration, Google Maps, social media links, basic on-page SEO setup, and website deployment (domain, hosting, renewals, taxes, e-commerce, and custom functionality scoped separately).

3. ALL ${INDUSTRIES.length} INDUSTRIES SERVED (/industries)
${industrySummary}

4. REAL PORTFOLIO PROJECTS
${portfolioSummary}

5. ENGAGEMENT MODELS (/hire-me)
${engagementSummary}
Note: Except for the starting business website package (starting at ₹9,950* on /website-development), custom software, mobile app, e-commerce, and enterprise timelines and commercial terms are confirmed only after requirement analysis.

6. APPROVED GENERAL FAQs
${faqSummary}`;
}

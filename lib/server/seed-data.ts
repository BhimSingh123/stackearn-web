import crypto from 'crypto';
import type {
  AiSettingsConfig,
  BlogRecord,
  FeaturedAppConfig,
  FooterConfig,
  IndustryRecord,
  MediaAssetRecord,
  NavigationConfig,
  PageRecord,
  PopupConfig,
  ProjectRecord,
  RoleRecord,
  SeoSettingsConfig,
  ServiceRecord,
  SiteSettingsConfig,
  TeamMemberRecord,
  TestimonialRecord,
} from '@/packages/shared-types/src/index';
import {
  BRAND_COLORS,
  DEFAULT_ROLE_DEFINITIONS,
} from '@/packages/shared-constants/src/index';
import {
  BLOG_ARTICLES,
  COMPANY_INFO,
  PORTFOLIO_PROJECTS,
  SERVICES,
} from '@/lib/stackearn-data';
import { INDUSTRIES } from '@/lib/industries-data';

const nowIso = () => new Date().toISOString();

export function createSeedRoles(): RoleRecord[] {
  const ts = nowIso();
  return DEFAULT_ROLE_DEFINITIONS.map((role) => ({
    id: crypto.randomUUID(),
    name: role.name,
    slug: role.slug,
    description: role.description,
    isSystem: role.isSystem,
    permissions: [...role.permissions],
    createdAt: ts,
    updatedAt: ts,
  }));
}

export function createSeedServices(): ServiceRecord[] {
  const ts = nowIso();
  return SERVICES.map((s, idx) => ({
    id: crypto.randomUUID(),
    slug: s.slug,
    index: s.index,
    title: s.title,
    shortTitle: s.shortTitle,
    iconName: s.iconName,
    accentVariant: s.accentVariant,
    tagline: s.tagline,
    summary: s.summary,
    overview: s.overview,
    featuredImageUrl:
      s.slug === 'website-development'
        ? '/assets/aistudio/image_9bbb4f97.png'
        : '/images/stackearn-ai-it-solutions-hero.jpg',
    deliverables: [...s.deliverables],
    technologies: [...s.technologies],
    pricingLabel: s.slug === 'website-development' ? 'Starting at ₹9,950' : s.engagementModel,
    ctaText: 'Get a Quote',
    ctaUrl: '/contact#quote-section',
    relatedProjectSlugs: [...s.relatedProjectSlugs],
    seoTitle: s.seoTitle,
    metaDescription: s.metaDescription,
    keywords: [...s.keywords],
    featured: idx < 6,
    order: idx + 1,
    status: 'published',
    createdAt: ts,
    updatedAt: ts,
  }));
}

export function createSeedIndustries(): IndustryRecord[] {
  const ts = nowIso();
  return INDUSTRIES.map((ind, idx) => ({
    id: crypto.randomUUID(),
    slug: ind.slug,
    name: ind.name,
    shortDescription: ind.shortDescription,
    iconName: ind.iconName,
    accentVariant: ind.accentVariant,
    heroImageUrl: ind.heroImage.src,
    heroHeadline: ind.heroHeadline,
    heroSummary: ind.heroSummary,
    overview: [...ind.overview],
    businessChallenges: [...ind.businessChallenges],
    solutionSummary: ind.solutionSummary,
    digitalSolutions: ind.digitalSolutions.map((d) => ({ ...d })),
    keyDeliverables: [...ind.keyDeliverables],
    technologies: [...ind.technologies],
    relatedProjectSlugs: [...ind.relatedProjectSlugs],
    relatedServiceSlugs: [...ind.relatedServiceSlugs],
    seoTitle: ind.seoTitle,
    metaDescription: ind.metaDescription,
    keywords: [...ind.keywords],
    order: idx + 1,
    status: 'published',
    createdAt: ts,
    updatedAt: ts,
  }));
}

export function createSeedProjects(): ProjectRecord[] {
  const ts = nowIso();
  return PORTFOLIO_PROJECTS.map((p, idx) => ({
    id: crypto.randomUUID(),
    slug: p.slug,
    title: p.title,
    category: p.category,
    frameType: p.frameType,
    iconUrl: p.iconUrl,
    platform:
      p.platform ||
      (p.linkType === 'google-play' || p.slug === 'property-visitor-management'
        ? 'Android'
        : 'Web'),
    tagline: p.solutionDelivered || p.shortSummary,
    shortSummary: p.shortSummary,
    overview: p.overview,
    clientDetails: p.client || p.association || `${p.title} Production Platform`,
    association: p.association,
    industry: p.industry,
    featuredImageUrl: p.heroImage?.src || '/assets/aistudio/image_93978ed1.png',
    galleryImages: (p.galleryItems || [])
      .filter((g) => Boolean(g.image?.src))
      .map((g) => ({
        url: g.image!.src,
        caption: g.caption,
      })),
    technologies: [...p.verifiedTechnologies],
    features: [...p.keyFeatures],
    requirements: [...p.requirements],
    objectives: [...p.objectives],
    challengesList: [...p.challengesList],
    challengesNote: p.challengesNote,
    solutionApproach: [...p.solutionApproach],
    outcomesNote: p.outcomesNote,
    websiteUrl: p.websiteUrl || (p.linkType === 'website' ? (p.externalUrl || '') : ''),
    googlePlayUrl:
      p.googlePlayUrl || (p.linkType === 'google-play' ? (p.externalUrl || '') : ''),
    appStoreUrl: p.appStoreUrl || '',
    featured: idx < 6 && p.defaultStatus !== 'draft',
    order: idx + 1,
    status: p.defaultStatus === 'draft' ? 'draft' : 'published',
    seoTitle: `${p.title} | StackEarn IT Solutions Portfolio`,
    metaDescription: p.shortSummary,
    createdAt: ts,
    updatedAt: ts,
  }));
}

export function createSeedBlogs(): BlogRecord[] {
  const ts = nowIso();
  return BLOG_ARTICLES.map((b) => ({
    id: crypto.randomUUID(),
    slug: b.slug,
    title: b.title,
    category: b.category,
    tags: [b.category, 'StackEarn'],
    author: b.author,
    excerpt: b.excerpt,
    contentHtmlOrMarkdown: b.sections
      .map((sec) => {
        const subsectionsMd = sec.subsections?.length
          ? `\n\n${sec.subsections
              .map(
                (sub) =>
                  `### ${sub.subheading}\n\n${sub.paragraphs.join('\n\n')}`
              )
              .join('\n\n')}`
          : '';
        return `## ${sec.heading}\n\n${sec.paragraphs.join('\n\n')}${subsectionsMd}`;
      })
      .join('\n\n'),
    featuredImageUrl:
      b.featuredImage?.src || '/assets/aistudio/image_9bbb4f97.png',
    ogImageUrl: b.featuredImage?.src || '/assets/aistudio/image_9bbb4f97.png',
    canonicalUrl: `/blog/${b.slug}`,
    seoTitle: b.seoTitle,
    metaDescription: b.metaDescription,
    relatedSlugs: [],
    views: 0,
    status: 'published',
    publishedAt: b.publishedAt,
    createdAt: ts,
    updatedAt: ts,
  }));
}

export function createSeedTeamMembers(): TeamMemberRecord[] {
  const ts = nowIso();
  return [
    {
      id: crypto.randomUUID(),
      name: COMPANY_INFO.founder,
      designation: 'Founder & CEO',
      photoUrl: '/assets/aistudio/founder-bhim.jpg',
      bio: 'Leads engineering strategy, product architecture, mobile/web platforms, and client delivery at StackEarn IT Solutions in Jaipur, India.',
      email: COMPANY_INFO.email,
      linkedinUrl: 'https://www.linkedin.com/company/stackearn/',
      githubUrl: '',
      order: 1,
      status: 'published',
      createdAt: ts,
      updatedAt: ts,
    },
  ];
}

export function createSeedTestimonials(): TestimonialRecord[] {
  const ts = nowIso();
  return [
    {
      id: crypto.randomUUID(),
      clientName: 'Tirthankara Leadership',
      role: 'Commerce Operations',
      company: 'Tirthankara Shop',
      quote:
        'StackEarn built a fast, clean e-commerce storefront with straightforward product discovery and reliable checkout handling.',
      rating: 5,
      projectTitle: 'Tirthankara',
      featured: true,
      status: 'published',
      order: 1,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: crypto.randomUUID(),
      clientName: 'Rihanta Estates Team',
      role: 'Real Estate Advisory',
      company: 'Rihanta Estates',
      quote:
        'Our property portal now showcases residential and commercial inventory cleanly across phones and desktops with direct enquiry tracking.',
      rating: 5,
      projectTitle: 'Rihanta Estates',
      featured: true,
      status: 'published',
      order: 2,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: crypto.randomUUID(),
      clientName: 'Jeeva Estates Management',
      role: 'Property Consultants',
      company: 'Jeeva Estates',
      quote:
        'Responsive design, fast search filtering, and transparent communication throughout design and launch.',
      rating: 5,
      projectTitle: 'Jeeva Estates',
      featured: true,
      status: 'published',
      order: 3,
      createdAt: ts,
      updatedAt: ts,
    },
  ];
}

export function createSeedMedia(): MediaAssetRecord[] {
  const ts = nowIso();
  const initialAssets: Array<{
    filename: string;
    url: string;
    altText: string;
  }> = [
    {
      filename: 'stackearn-hero-showcase.png',
      url: '/assets/aistudio/image_9bbb4f97.png',
      altText: 'StackEarn IT Solutions Homepage Hero Laptop and Mobile Visual',
    },
    {
      filename: 'stackearn-logo.png',
      url: '/assets/aistudio/image_771d8fc6.png',
      altText: 'StackEarn IT Solutions Official Logo',
    },
    {
      filename: 'founder-bhim.jpg',
      url: '/assets/aistudio/founder-bhim.jpg',
      altText: 'Bhim Singh Saini - Founder & CEO, StackEarn IT Solutions',
    },
    {
      filename: 'beego-live-icon.png',
      url: '/images/beego-live-icon.png',
      altText: 'Beego Live App Official Icon',
    },
    {
      filename: 'beego-live-preview.png',
      url: '/assets/aistudio/image_93978ed1.png',
      altText: 'Beego Live Streaming Mobile App Screens',
    },
    {
      filename: 'tirthankara-showcase.jpg',
      url: '/images/tirthankara-ecommerce-platform-showcase.jpg',
      altText: 'Tirthankara E-commerce Web Platform Showcase',
    },
    {
      filename: 'rihanta-estates-web.jpg',
      url: '/images/rihanta-estates-real-estate-website.jpg',
      altText: 'Rihanta Estates Real Estate Portal Preview',
    },
    {
      filename: 'property-visitor-showcase.jpg',
      url: '/images/property-visitor-management-showcase.jpg',
      altText: 'Property & Visitor Management System Preview',
    },
    {
      filename: 'real-estate-platform.jpg',
      url: '/images/industry-real-estate-software.jpg',
      altText: 'Real Estate Software Portal Showcase',
    },
    {
      filename: 'ecommerce-platform.jpg',
      url: '/images/industry-ecommerce-platform.jpg',
      altText: 'E-Commerce Storefront and Marketplace Visual',
    },
    {
      filename: 'live-streaming-apps.jpg',
      url: '/images/industry-live-streaming-apps.jpg',
      altText: 'Live Streaming Platform Suite Visual',
    },
    {
      filename: 'healthcare-industry.jpg',
      url: '/images/industry-healthcare-software.jpg',
      altText: 'Healthcare & Inspection Software Dashboard Showcase',
    },
    {
      filename: 'tenniskhelo-icon.webp',
      url: '/images/portfolio/tenniskhelo/icon.webp',
      altText: 'TennisKhelo Play Store App Icon',
    },
    {
      filename: 'tenniskhelo-screen-1.webp',
      url: '/images/portfolio/tenniskhelo/screen-1.webp',
      altText: 'TennisKhelo Google Play Screenshot 1',
    },
    {
      filename: 'tenniskhelo-screen-2.webp',
      url: '/images/portfolio/tenniskhelo/screen-2.webp',
      altText: 'TennisKhelo Google Play Screenshot 2',
    },
    {
      filename: 'zigo-live-icon.webp',
      url: '/images/portfolio/zigo-live/icon.webp',
      altText: 'ZIGO Live Play Store App Icon',
    },
    {
      filename: 'zigo-live-screen-1.webp',
      url: '/images/portfolio/zigo-live/screen-1.webp',
      altText: 'ZIGO Live Google Play Screenshot 1',
    },
    {
      filename: 'zigo-live-screen-2.webp',
      url: '/images/portfolio/zigo-live/screen-2.webp',
      altText: 'ZIGO Live Google Play Screenshot 2',
    },
    {
      filename: 'bindash-voice-icon.webp',
      url: '/images/portfolio/bindash-voice/icon.webp',
      altText: 'Bindas Audio Chat Room Play Store App Icon',
    },
    {
      filename: 'bindash-voice-screen-1.webp',
      url: '/images/portfolio/bindash-voice/screen-1.webp',
      altText: 'Bindas Audio Chat Room Google Play Screenshot 1',
    },
    {
      filename: 'bindash-voice-screen-2.webp',
      url: '/images/portfolio/bindash-voice/screen-2.webp',
      altText: 'Bindas Audio Chat Room Google Play Screenshot 2',
    },
    {
      filename: 'taximo-dispatch-icon.webp',
      url: '/images/portfolio/taximo-dispatch/icon.webp',
      altText: 'Taximo Dispatch Play Store App Icon',
    },
    {
      filename: 'taximo-dispatch-screen-1.webp',
      url: '/images/portfolio/taximo-dispatch/screen-1.webp',
      altText: 'Taximo Dispatch Google Play Screenshot 1',
    },
    {
      filename: 'taximo-icon.webp',
      url: '/images/portfolio/taximo/icon.webp',
      altText: 'Taximo Passenger App Play Store Icon',
    },
    {
      filename: 'taximo-screen-1.webp',
      url: '/images/portfolio/taximo/screen-1.webp',
      altText: 'Taximo Passenger App Google Play Screenshot 1',
    },
    {
      filename: 'tradezeeni-icon.webp',
      url: '/images/portfolio/tradezeeni/icon.webp',
      altText: 'TradeZeeni Trading App Play Store Icon',
    },
    {
      filename: 'tradezeeni-screen-1.webp',
      url: '/images/portfolio/tradezeeni/screen-1.webp',
      altText: 'TradeZeeni Google Play Screenshot 1',
    },
    {
      filename: 'shorts-downloader-icon.webp',
      url: '/images/portfolio/shorts-downloader/icon.webp',
      altText: 'Shorts Downloader Play Store App Icon',
    },
    {
      filename: 'shorts-downloader-screen-1.webp',
      url: '/images/portfolio/shorts-downloader/screen-1.webp',
      altText: 'Shorts Downloader Google Play Screenshot 1',
    },
  ];

  return initialAssets.map((a) => ({
    id: crypto.randomUUID(),
    filename: a.filename,
    originalName: a.filename,
    url: a.url,
    mimeType: a.url.endsWith('.jpg')
      ? 'image/jpeg'
      : a.url.endsWith('.webp')
        ? 'image/webp'
        : 'image/png',
    sizeBytes: 0,
    mediaType: 'image',
    altText: a.altText,
    uploadedBy: 'System Seed',
    createdAt: ts,
  }));
}

export function createSeedPages(): PageRecord[] {
  const ts = nowIso();
  return [
    {
      id: crypto.randomUUID(),
      slug: 'home',
      title: 'Home',
      subtitle: 'StackEarn IT Solutions Homepage',
      status: 'published',
      seoTitle: 'StackEarn IT Solutions | Software, Mobile Apps & Digital Growth',
      metaDescription:
        'StackEarn IT Solutions builds scalable digital products, mobile applications, websites starting at ₹9,950, CRM/ERP platforms, and e-commerce solutions.',
      canonicalUrl: '/',
      ogImageUrl: '/assets/aistudio/image_9bbb4f97.png',
      homeHero: {
        badgeText: 'StackEarn IT Solutions · Jaipur, India',
        headlineLine1: 'Build Digital',
        headlineLine2: 'Experiences That',
        headlineHighlight: 'Grow Your',
        headlineEnd: 'Business',
        subheadline:
          'Get a modern, mobile-responsive business website starting at ₹9,950 — engineered with fast performance, WhatsApp connectivity, lead capture, and technical SEO.',
        startingPriceLabel: 'Starting at',
        startingPriceValue: '₹9,950',
        primaryCtaText: 'Get Your Website Today',
        primaryCtaUrl: '/website-development#quote-section',
        secondaryCtaText: 'Chat on WhatsApp',
        secondaryCtaUrl: COMPANY_INFO.whatsappUrl,
        heroImageUrl: '/assets/aistudio/image_9bbb4f97.png',
      },
      homeStats: [
        { label: 'Core Services', value: '11+' },
        { label: 'Delivered Projects', value: '18+' },
        { label: 'Industries Served', value: '5+' },
        { label: 'Starting Website', value: '₹9,950' },
      ],
      sections: [
        { id: 'sec-hero', key: 'hero', label: 'Hero Banner & Service Strip', enabled: true, order: 1 },
        { id: 'sec-services', key: 'featured_services', label: 'Featured Services', enabled: true, order: 2 },
        { id: 'sec-portfolio', key: 'portfolio', label: 'Portfolio Showcase', enabled: true, order: 3 },
        { id: 'sec-industries', key: 'industries', label: 'Industries Served', enabled: true, order: 4 },
        { id: 'sec-tech', key: 'tech_stack', label: 'Technology Capabilities', enabled: true, order: 5 },
        { id: 'sec-process', key: 'process', label: 'Engineering Process', enabled: true, order: 6 },
        { id: 'sec-testimonials', key: 'testimonials', label: 'Client Testimonials', enabled: true, order: 7 },
        { id: 'sec-blogs', key: 'blogs', label: 'Latest Blog Insights', enabled: true, order: 8 },
        { id: 'sec-quote', key: 'quote', label: 'Request A Quote Form', enabled: true, order: 9 },
      ],
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: crypto.randomUUID(),
      slug: 'about',
      title: 'About Us',
      subtitle: 'Company Overview, Mission, Vision & Leadership',
      status: 'published',
      seoTitle: 'About Us | StackEarn IT Solutions',
      metaDescription:
        'Learn about StackEarn IT Solutions, founded by Bhim Singh Saini in Jaipur, Rajasthan, India.',
      canonicalUrl: '/about',
      aboutContent: {
        heroBadge: 'About StackEarn IT Solutions',
        heroHeadline: 'Engineering Practical Digital Products Built to Scale',
        heroSummary:
          'Founded in Jaipur, Rajasthan, StackEarn IT Solutions partners with businesses to design, build, and launch dependable websites, mobile apps, CRM/ERP portals, and automated workflows.',
        overviewTitle: 'Company Overview',
        overviewBody: [
          'StackEarn IT Solutions is a technology engineering company delivering websites, Android/iOS mobile applications, CRM/ERP portals, e-commerce platforms, and digital growth systems.',
          'Every product we build emphasizes clarity, performance, mobile responsiveness, maintainable architecture, and measurable business utility.',
        ],
        snapshotItems: [
          { label: 'Headquarters', value: 'Jaipur, Rajasthan, India' },
          { label: 'Founder & CEO', value: 'Bhim Singh Saini' },
          { label: 'Core Focus', value: 'Web, Mobile, CRM/ERP & AI' },
          { label: 'Engagement', value: 'Fixed Scope & Dedicated' },
        ],
        missionTitle: 'Our Mission',
        missionText:
          'Empower startups, SMEs, and growing enterprises with reliable software and digital platforms built with engineering discipline and transparent execution.',
        visionTitle: 'Our Vision',
        visionText:
          'Become a trusted long-term technology partner for businesses transforming customer acquisition, operations, and digital commerce.',
        founderName: 'Bhim Singh Saini',
        founderTitle: 'Founder & CEO, StackEarn IT Solutions',
        founderBio: [
          'Bhim Singh Saini leads architecture, full-stack product delivery, and client strategy at StackEarn IT Solutions.',
          'With hands-on experience shipping live streaming platforms, e-commerce systems, real estate portals, and custom business software, he ensures every engagement aligns closely with real operational needs.',
        ],
        founderPhotoUrl: '/assets/aistudio/founder-bhim.jpg',
        approachTitle: 'Our Engineering Approach',
        approachSummary:
          'From scoping and UI/UX wireframing to full-stack development, QA testing, and post-launch maintenance.',
        corePrinciples: [
          {
            title: 'Engineering Clarity',
            description:
              'Practical, maintainable technology stacks fitted directly to your business scope.',
          },
          {
            title: 'Structured Execution',
            description:
              'Clear requirement scoping, responsive verification, and transparent checkpoints.',
          },
          {
            title: 'User-First Craft',
            description:
              'Accessible typography, cohesive hierarchies, and dependable cross-device performance.',
          },
          {
            title: 'Long-Term Partnership',
            description:
              'Direct communication from discovery through deployment and ongoing support.',
          },
        ],
        capabilitiesSummary:
          'Modern full-stack engineering across Next.js, React, Flutter, Node.js, MongoDB, PostgreSQL, AWS, and Google Gemini integrations.',
        teamSummary:
          'A dedicated team of engineers, UI/UX designers, mobile developers, and digital growth specialists collaborating from Jaipur.',
      },
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: crypto.randomUUID(),
      slug: 'website-development',
      title: 'Website Development',
      subtitle: 'Business Website Packages Starting at ₹9,950',
      status: 'published',
      heroBadge: 'Website Development Company',
      heroHeadline: 'Get Your Professional Business Website Starting at Just ₹9,950!',
      heroDescription:
        'Mobile responsive design, WhatsApp integration, enquiry forms and basic on-page SEO tailored for your business.',
      ctaText: 'Get Your Website Today',
      ctaUrl: '#quote-section',
      seoTitle: 'Professional Website Development Company | StackEarn IT Solutions',
      metaDescription:
        'Get a professional business website starting at ₹9,950. Mobile responsive design, WhatsApp integration, enquiry forms and basic SEO.',
      canonicalUrl: '/website-development',
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: crypto.randomUUID(),
      slug: 'services',
      title: 'Services',
      subtitle: 'Full-Cycle Software, Mobile, CRM, AI & Digital Marketing',
      status: 'published',
      heroBadge: 'StackEarn Services',
      heroHeadline: 'Software, Web, Mobile & AI Engineering Solutions',
      heroDescription:
        'Explore 11 specialized technology capabilities built for startups, agencies, and growing organizations.',
      seoTitle: 'Services | StackEarn IT Solutions',
      metaDescription:
        'Website development, mobile apps, CRM & ERP solutions, custom software, UI/UX design, e-commerce, AI automation, and digital marketing.',
      canonicalUrl: '/services',
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: crypto.randomUUID(),
      slug: 'industries',
      title: 'Industries',
      subtitle: 'Sector-Specific Digital Platforms',
      status: 'published',
      heroBadge: 'Industries We Serve',
      heroHeadline: 'Domain-Tailored Digital Solutions Across Core Industries',
      heroDescription:
        'Dedicated digital ecosystems for Healthcare, E-commerce, Real Estate, Live Streaming, and Education.',
      seoTitle: 'Industries | StackEarn IT Solutions',
      metaDescription:
        'Industry-tailored software and digital solutions for Healthcare, E-commerce, Real Estate, Live Streaming, and Education.',
      canonicalUrl: '/industries',
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: crypto.randomUUID(),
      slug: 'portfolio',
      title: 'Portfolio',
      subtitle: 'Verified Websites & Mobile Applications',
      status: 'published',
      heroBadge: 'Our Portfolio',
      heroHeadline: 'Our Mobile Apps & Websites Portfolio',
      heroDescription:
        'A showcase of real-world mobile applications, web platforms, enterprise software, and digital solutions built by StackEarn IT Solutions.',
      seoTitle: 'Portfolio | StackEarn IT Solutions',
      metaDescription:
        'Explore StackEarn IT Solutions portfolio: TennisKhelo, ZIGO Live, Bindash Voice, GHP Society Management, Taximo, TradeZeeni, Shorts Downloader, Tirthankara, Ethno Shop, and custom software.',
      canonicalUrl: '/portfolio',
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: crypto.randomUUID(),
      slug: 'blog',
      title: 'Blog / News',
      subtitle: 'Engineering Guides & Project Spotlights',
      status: 'published',
      heroBadge: 'Blog & Project Spotlights',
      heroHeadline: 'Practical Guides on Software, Mobile & Digital Growth',
      heroDescription:
        'Technical architecture notes, Flutter guides, CRM automation insights, and project spotlights.',
      seoTitle: 'Blog & Insights | StackEarn IT Solutions',
      metaDescription:
        'Technical guides, mobile & Flutter engineering notes, CRM automation insights, SEO, and project spotlights.',
      canonicalUrl: '/blog',
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: crypto.randomUUID(),
      slug: 'contact',
      title: 'Contact Us',
      subtitle: 'Connect with Our Jaipur Engineering Team',
      status: 'published',
      heroBadge: 'Contact StackEarn IT Solutions',
      heroHeadline: "Let's Build Your Next Digital Solution Together",
      heroDescription:
        'Submit your project requirements, schedule a consultation, or reach us directly via phone, WhatsApp, or email.',
      seoTitle: 'Contact Us | StackEarn IT Solutions',
      metaDescription:
        'Contact StackEarn IT Solutions in Jaipur, Rajasthan, India. Email sales@stackearn.com or call +91 7850972904.',
      canonicalUrl: '/contact',
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: crypto.randomUUID(),
      slug: 'hire-me',
      title: 'Hire Us',
      subtitle: 'Dedicated Software & Digital Collaboration',
      status: 'published',
      heroBadge: 'Hire StackEarn IT Solutions',
      heroHeadline: 'Partner Directly With Our Engineering & Product Team',
      heroDescription:
        'Flexible fixed-scope milestones, retainers, and full-cycle development led by Bhim Singh Saini.',
      seoTitle: 'Hire StackEarn IT Solutions | Software & Digital Engineering',
      metaDescription:
        'Hire StackEarn IT Solutions led by Founder & CEO Bhim Singh Saini for web, mobile, CRM/ERP, e-commerce, and AI automation.',
      canonicalUrl: '/hire-me',
      createdAt: ts,
      updatedAt: ts,
    },
  ];
}

export function createSeedFeaturedApp(): FeaturedAppConfig {
  return {
    id: 'featured-app-beego-live',
    appName: 'Beego Live App',
    badgeText: 'Featured App',
    verified: true,
    iconUrl: '/images/beego-live-icon.png',
    previewImageUrl: '/assets/aistudio/image_93978ed1.png',
    bannerImageUrl: '/assets/aistudio/image_93978ed1.png',
    shortDescription:
      'A live streaming mobile application for real-time video, audio, and interactive live sessions.',
    highlights: ['Live Streaming', 'Live Rooms', 'Virtual Gifts'],
    screenshots: ['/assets/aistudio/image_93978ed1.png'],
    googlePlayUrl:
      'https://play.google.com/store/apps/details?id=com.stackearn.beego.live&hl=en_IN',
    ctaText: 'Open App',
    caseStudyUrl: '/portfolio/beego-live',
    visible: true,
    position: 'footer-column',
    updatedAt: nowIso(),
  };
}

export function createSeedFooter(): FooterConfig {
  return {
    companyName: COMPANY_INFO.name,
    description:
      'Innovative IT solutions to help your business grow digitally with dependable software, websites, and mobile apps.',
    logoUrl: '/assets/aistudio/image_771d8fc6.png',
    address: COMPANY_INFO.address,
    phoneDisplay: COMPANY_INFO.phoneDisplay,
    email: COMPANY_INFO.email,
    quickLinks: [
      { label: 'Home', href: '/' },
      { label: 'Services', href: '/services' },
      { label: 'Portfolio', href: '/portfolio' },
      { label: 'About Us', href: '/about' },
      { label: 'Hire Me', href: '/hire-me' },
      { label: 'Blog', href: '/blog' },
      { label: 'Contact', href: '/contact' },
    ],
    serviceLinks: [
      { label: 'Website Development', href: '/website-development' },
      { label: 'Mobile App Development', href: '/services/mobile-app-development' },
      { label: 'CRM & ERP Solutions', href: '/services/crm-erp-development' },
      { label: 'UI/UX Design', href: '/services/ui-ux-design' },
      { label: 'Digital Marketing', href: '/services/seo-digital-marketing' },
      { label: 'E-commerce Solutions', href: '/services/ecommerce-development' },
    ],
    solutionLinks: [
      { label: 'E-commerce Platforms', href: '/industries/ecommerce' },
      { label: 'Healthcare Systems', href: '/industries/healthcare' },
      { label: 'Real Estate Portals', href: '/industries/real-estate' },
      { label: 'Live Streaming Apps', href: '/industries/live-streaming' },
      { label: 'Education & LMS', href: '/industries/education' },
      { label: 'AI & Automation', href: '/services/ai-development-automation' },
    ],
    socialLinks: [
      { platform: 'YouTube', url: 'https://www.youtube.com/@stackearn', enabled: true },
      { platform: 'Facebook', url: 'https://www.facebook.com/stackearn', enabled: true },
      { platform: 'Instagram', url: 'https://www.instagram.com/stackearn/', enabled: true },
      { platform: 'LinkedIn', url: 'https://www.linkedin.com/company/stackearn/', enabled: true },
    ],
    showFeaturedApp: true,
    copyrightText: '© 2026 StackEarn IT Solutions. All Rights Reserved.',
    privacyPolicyUrl: '/privacy-policy',
    termsUrl: '/terms-and-conditions',
    sitemapUrl: '/sitemap.xml',
    updatedAt: nowIso(),
  };
}

export function createSeedNavigation(): NavigationConfig {
  return {
    headerLinks: [
      { id: 'nav-home', label: 'Home', href: '/', enabled: true, order: 1 },
      { id: 'nav-services', label: 'Services', href: '/services', hasDropdown: 'services', enabled: true, order: 2 },
      { id: 'nav-industries', label: 'Industries', href: '/industries', hasDropdown: 'industries', enabled: true, order: 3 },
      { id: 'nav-portfolio', label: 'Portfolio', href: '/portfolio', enabled: true, order: 4 },
      { id: 'nav-about', label: 'About Us', href: '/about', enabled: true, order: 5 },
      { id: 'nav-hire', label: 'Hire Me', href: '/hire-me', enabled: true, order: 6 },
      { id: 'nav-blog', label: 'Blog', href: '/blog', enabled: true, order: 7 },
      { id: 'nav-contact', label: 'Contact', href: '/contact', enabled: true, order: 8 },
    ],
    primaryCtaLabel: 'Get a Quote',
    primaryCtaHref: '/contact#quote-section',
    showServicesDropdown: true,
    showIndustriesDropdown: true,
    updatedAt: nowIso(),
  };
}

export function createSeedPopup(): PopupConfig {
  return {
    id: 'promo-9950',
    enabled: true,
    badgeText: 'Limited Offer',
    headline: 'Get Your Professional Business Website',
    priceHighlight: 'Starting at Just ₹9,950',
    description:
      'Launch a modern, mobile-responsive website with WhatsApp integration, enquiry capture, and foundational on-page SEO.',
    highlights: [
      'Professional Design',
      'Mobile Responsive',
      'Basic SEO Setup',
      'Quick Delivery',
    ],
    primaryCtaText: 'Get Started Now',
    primaryCtaUrl: '/website-development#quote-section',
    whatsappCtaText: 'Chat on WhatsApp',
    whatsappUrl: COMPANY_INFO.whatsappUrl,
    delayMs: 350,
    updatedAt: nowIso(),
  };
}

export function createSeedSiteSettings(): SiteSettingsConfig {
  return {
    siteName: COMPANY_INFO.name,
    tagline: 'Software, Mobile Apps & Digital Growth',
    logoUrl: '/assets/aistudio/image_771d8fc6.png',
    faviconUrl: '/assets/aistudio/image_771d8fc6.png',
    contactEmail: COMPANY_INFO.email,
    phoneDisplay: COMPANY_INFO.phoneDisplay,
    whatsappNumber: '917850972904',
    whatsappUrl: COMPANY_INFO.whatsappUrl,
    address: COMPANY_INFO.address,
    primaryColor: BRAND_COLORS.primaryBlue,
    secondaryColor: BRAND_COLORS.navy,
    accentColor: BRAND_COLORS.orange,
    announcementEnabled: false,
    announcementText: 'Launch your business website starting at ₹9,950 — Talk to our team today!',
    announcementUrl: '/website-development',
    cookieNoticeEnabled: false,
    cookieNoticeText:
      'We use essential session cookies to deliver secure forms and site performance.',
    maintenanceMode: false,
    maintenanceMessage:
      'StackEarn IT Solutions is performing scheduled updates. Please check back shortly or contact +91 7850972904.',
    forms: [
      {
        key: 'get-a-quote',
        name: 'Get a Quote Form',
        enabled: true,
        captchaProtected: true,
        notifyAdmins: true,
        successMessage: 'Your project enquiry has been logged by our solutions team.',
      },
      {
        key: 'contact-us',
        name: 'Contact Us Form',
        enabled: true,
        captchaProtected: true,
        notifyAdmins: true,
        successMessage: 'Thank you for contacting StackEarn IT Solutions.',
      },
      {
        key: 'hire-stackearn',
        name: 'Hire Consultation Form',
        enabled: true,
        captchaProtected: true,
        notifyAdmins: true,
        successMessage: 'Your collaboration request has been assigned to our team.',
      },
      {
        key: 'website-development',
        name: 'Website Development Offer Form',
        enabled: true,
        captchaProtected: true,
        notifyAdmins: true,
        successMessage: 'Your ₹9,950 website enquiry has been received.',
      },
    ],
    emailSettings: {
      provider: process.env.SMTP_HOST ? 'smtp' : 'disabled',
      smtpHost: process.env.SMTP_HOST || '',
      smtpPort: Number(process.env.SMTP_PORT || 587),
      fromEmail: process.env.SMTP_FROM_EMAIL || COMPANY_INFO.email,
      fromName: COMPANY_INFO.name,
      notifyRecipients: [COMPANY_INFO.email],
      configured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER),
    },
    securitySettings: {
      captchaMode: process.env.TURNSTILE_SECRET_KEY ? 'turnstile' : 'svg-captcha',
      turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '',
      hasTurnstileSecret: Boolean(process.env.TURNSTILE_SECRET_KEY),
      rateLimitPer5Min: 20,
      maxUploadMb: 10,
      corsAllowlist: [
        process.env.APP_URL || 'http://localhost:3000',
        'https://stackearn.com',
        'https://admin.stackearn.com',
      ].filter(Boolean),
    },
    updatedAt: nowIso(),
  };
}

export function createSeedSeoSettings(): SeoSettingsConfig {
  return {
    defaultTitle: 'StackEarn IT Solutions | Software, Mobile Apps & Digital Growth',
    titleTemplate: '%s | StackEarn IT Solutions',
    defaultDescription:
      'StackEarn IT Solutions builds scalable digital products, mobile applications, websites, CRM/ERP platforms, and e-commerce solutions from Jaipur, India.',
    defaultKeywords: [
      'StackEarn IT Solutions',
      'Website Development Company Jaipur',
      'Mobile App Development India',
      'CRM ERP Software Development',
      'Flutter App Development',
    ],
    defaultOgImage: '/assets/aistudio/image_9bbb4f97.png',
    googleAnalyticsId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '',
    googleSearchConsoleTag: process.env.NEXT_PUBLIC_GSC_VERIFICATION || '',
    robotsDisallowPaths: ['/api/', '/admin/'],
    updatedAt: nowIso(),
  };
}

export function createSeedAiSettings(): AiSettingsConfig {
  return {
    enabled: true,
    provider: 'gemini',
    model: 'gemini-4-hydrogen',
    welcomeMessage:
      "Hi! Welcome to StackEarn IT Solutions. I'm here to help you explore our services, projects and development solutions. What would you like to know?",
    systemInstructions:
      'Ground every answer strictly in approved StackEarn IT Solutions services, portfolio projects, and contact paths. Understand English, Hindi, and Hinglish naturally.',
    businessKnowledge:
      'StackEarn IT Solutions (Jaipur, India) led by Bhim Singh Saini builds custom websites (starting at ₹9,950), Android/iOS mobile apps (Beego Live, Bindash Voice), e-commerce platforms (Tirthankara), real estate portals (Rihanta Estates, Jeeva Estates), CRM/ERP tools, and AI automation.',
    rateLimitPer5Min: 20,
    hasEnvKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
    hasManagedKey: false,
    updatedAt: nowIso(),
  };
}

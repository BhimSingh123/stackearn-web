export const COMPANY_INFO = {
  name: 'StackEarn IT Solutions',
  founder: 'Bhim Singh Saini',
  founderTitle: 'Founder & CEO, StackEarn IT Solutions',
  email: 'sales@stackearn.com',
  phoneDisplay: '+91 7850972904',
  phoneHref: 'tel:+917850972904',
  whatsappUrl:
    'https://wa.me/917850972904?text=Hello%20StackEarn%20IT%20Solutions%2C%20I%20want%20to%20discuss%20a%20project.',
  address:
    '3rd Floor, Monika Vihar, 50-51, Shiv Choudhary Nagar, Manyawas, Mohru Nagar, Jaipur, Rajasthan 302020, India.',
  positioning:
    'A professional technology company delivering scalable digital products, mobile applications, web platforms and business automation solutions.',
};

export const SERVICE_SLUG_ALIASES: Record<string, string> = {
  'web-development': 'website-development',
  'meta-ads': 'meta-ads-management',
};

export interface ServiceProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface ServiceOverviewDetails {
  whatItIs: string;
  whyBusinessesNeedIt: string;
  problemsSolved: string;
  howStackEarnDelivers: string;
  idealClients: string[];
}

export interface ServiceItem {
  slug: string;
  index: string;
  title: string;
  shortTitle: string;
  seoTitle: string;
  metaDescription: string;
  keywords: string[];
  iconName:
    | 'Code2'
    | 'Smartphone'
    | 'Terminal'
    | 'GitBranch'
    | 'ShoppingBag'
    | 'PenTool'
    | 'TrendingUp'
    | 'Megaphone'
    | 'Briefcase'
    | 'Cloud'
    | 'Bot';
  accentVariant: 'blue' | 'cyan';
  tagline: string;
  summary: string;
  overview: string;
  overviewDetails: ServiceOverviewDetails;
  deliverables: string[];
  processSteps: ServiceProcessStep[];
  technologies: string[];
  relatedProjectSlugs: string[];
  engagementModel: string;
  faqs: { q: string; a: string }[];
}

function createServiceProcess(focus: {
  analysis: string;
  planning: string;
  design: string;
  development: string;
  qa: string;
  deployment: string;
  support: string;
}): ServiceProcessStep[] {
  return [
    { step: '01', title: 'Requirement Analysis', description: focus.analysis },
    { step: '02', title: 'Project Planning', description: focus.planning },
    { step: '03', title: 'UI/UX Design', description: focus.design },
    { step: '04', title: 'Development', description: focus.development },
    { step: '05', title: 'Testing & Quality Assurance', description: focus.qa },
    { step: '06', title: 'Deployment', description: focus.deployment },
    { step: '07', title: 'Support & Maintenance', description: focus.support },
  ];
}

export const SERVICES: ServiceItem[] = [
  {
    slug: 'website-development',
    index: '01',
    title: 'Website Development',
    shortTitle: 'Website Development',
    seoTitle: 'Custom Website Development Services | StackEarn IT Solutions',
    metaDescription:
      'Responsive corporate websites, landing portals, admin dashboards, and Next.js web applications built for performance and technical SEO by StackEarn IT Solutions.',
    keywords: [
      'Website Development',
      'Custom Web Application Development',
      'Next.js Development Company Jaipur',
      'Corporate Website Design India',
      'StackEarn IT Solutions',
    ],
    iconName: 'Code2',
    accentVariant: 'blue',
    tagline: 'Responsive business websites and modern web platforms',
    summary:
      'Custom corporate websites, landing portals, and full-stack web applications built for fast load speeds, technical SEO, and clean responsiveness.',
    overview:
      'We design and engineer structured web platforms tailored to your brand identity and business workflows—combining semantic HTML, Next.js App Router performance, and maintainable content architecture.',
    overviewDetails: {
      whatItIs:
        'Website development at StackEarn covers the complete engineering lifecycle of business websites, brand portals, e-commerce platforms, custom web applications, and internal web dashboards.',
      whyBusinessesNeedIt:
        'Your website is often the first touchpoint for buyers, partners, and enterprise decision-makers. Slow pages, outdated mobile layouts, or unclear navigation weaken trust before a conversation ever starts.',
      problemsSolved:
        'Replaces slow template-bound sites, fragmented landing pages, weak search indexability, and unvalidated contact forms with a cohesive, fast, and maintainable web platform.',
      howStackEarnDelivers:
        'Our engineers pair component-driven React and Next.js architecture with clean server-side validation, technical SEO schemas, and cross-viewport testing from 375px smartphones to 1920px monitors.',
      idealClients: [
        'Growing B2B and B2C businesses modernizing their digital presence',
        'Real estate companies, agencies, and specialty retail brands',
        'Startups launching product websites and web portals',
        'Organizations requiring custom admin dashboards and API integrations',
      ],
    },
    deliverables: [
      'Business websites and multi-page corporate platforms',
      'E-commerce platforms and curated catalog storefronts',
      'Custom web applications and client portals',
      'Role-based admin dashboards for content and enquiry oversight',
      'REST API, payment gateway, CRM, and third-party tool integrations',
      'Responsive interfaces verified across mobile, tablet, and desktop screens',
      'Performance optimization and clean server-rendered routing',
      'Technical SEO foundations including metadata, canonicals, sitemaps, and Schema.org JSON-LD',
    ],
    processSteps: createServiceProcess({
      analysis:
        'Audit business goals, target audience journeys, content hierarchy, and integration needs.',
      planning:
        'Map sitemap routes, URL architecture, technical stack, and milestone deliverables.',
      design:
        'Craft responsive wireframes and high-contrast visual interfaces tailored to your brand.',
      development:
        'Build clean, modular Next.js/React interfaces, server API routes, and validated enquiry forms.',
      qa:
        'Verify responsive layout integrity, form validation, accessibility, and SEO metadata across devices.',
      deployment:
        'Configure custom domains, SSL, environment variables, sitemaps, and cloud production hosting.',
      support:
        'Provide post-launch monitoring, content updates, feature additions, and security upkeep.',
    }),
    technologies: [
      'Next.js',
      'React.js',
      'TypeScript',
      'Tailwind CSS',
      'Node.js',
      'REST APIs',
      'PostgreSQL',
    ],
    relatedProjectSlugs: ['rihanta-estates', 'jeeva-estates', 'tirthankara'],
    engagementModel: 'Fixed-Scope Milestone or Dedicated Engineering',
    faqs: [
      {
        q: 'How does StackEarn approach website architecture and performance?',
        a: 'We build modular Next.js and React applications with server-side rendering, semantic HTML structure, and optimized asset loading so pages respond cleanly across both desktop and mobile networks.',
      },
      {
        q: 'What details should we prepare before starting a website project?',
        a: 'Sharing your core business goals, target pages, sample references, and any required third-party integrations (such as payment gateways, WhatsApp links, or CRM tools) helps us scope accurately.',
      },
      {
        q: 'Can you integrate contact forms, CRM tools, or payment APIs into the site?',
        a: 'Yes. We implement validated server-side API endpoints that connect enquiries, uploaded briefs, or storefront orders directly to your required tools.',
      },
      {
        q: 'Are StackEarn websites structured for search engines?',
        a: 'Yes. Unique page metadata, clean heading hierarchy, canonical tags, XML sitemaps, robots.txt configuration, and Schema.org JSON-LD are built directly into the codebase.',
      },
      {
        q: 'How are website project cost and delivery schedule determined?',
        a: 'Scope, custom functionality, number of templates, and integration complexity vary per business. We confirm clear milestones and commercial terms only after requirement analysis.',
      },
      {
        q: 'Do you provide ongoing website maintenance and updates after launch?',
        a: 'Yes. Clients can continue with ongoing maintenance, content enhancements, performance checks, and security updates once the website is live.',
      },
    ],
  },
  {
    slug: 'mobile-app-development',
    index: '02',
    title: 'Mobile App Development',
    shortTitle: 'Mobile Apps',
    seoTitle: 'Android, iOS & Flutter Mobile App Development | StackEarn',
    metaDescription:
      'Android, iOS, and cross-platform Flutter mobile applications engineered with authentication, push notifications, APIs, and Google Play release support.',
    keywords: [
      'Mobile App Development',
      'Flutter App Development Jaipur',
      'Android App Development India',
      'Live Streaming & Social Mobile Apps',
      'StackEarn Mobile Engineering',
    ],
    iconName: 'Smartphone',
    accentVariant: 'cyan',
    tagline: 'Android & cross-platform mobile applications engineered for reliability',
    summary:
      'Consumer and business mobile applications built for smooth interaction, real-time connectivity, and Google Play / App Store readiness.',
    overview:
      'From live streaming and voice-based social applications to operational property and visitor tools, StackEarn delivers mobile applications backed by resilient APIs and clean mobile UI.',
    overviewDetails: {
      whatItIs:
        'Full-cycle mobile engineering covering native Android and cross-platform Flutter or React Native applications, backend APIs, real-time audio/video workflows, and store publishing.',
      whyBusinessesNeedIt:
        'Customers and field teams increasingly interact primarily through smartphones. Dedicated mobile applications unlock smoother session persistence, instant push notifications, and real-time community or operational workflows.',
      problemsSolved:
        'Eliminates sluggish mobile web wrappers, unstable real-time streams, disconnected backend data, and Play Store release rejections.',
      howStackEarnDelivers:
        'We design mobile ergonomics first, connect apps to cleanly documented REST and WebSocket APIs, test thoroughly across varied Android screen dimensions, and handle production release packaging.',
      idealClients: [
        'Consumer entertainment, live streaming, and voice community brands',
        'Businesses digitizing field operations, property, or visitor check-ins',
        'E-commerce and service startups launching Android & iOS companion apps',
        'Organizations scaling existing Play Store applications',
      ],
    },
    deliverables: [
      'Android applications tailored for smooth handset performance',
      'iOS and cross-platform mobile applications using unified codebases',
      'Flutter and Dart cross-platform UI engineering',
      'Secure user authentication and session token flows',
      'Real-time push notifications and in-app activity alerts',
      'Payment gateway integration for digital goods or commerce',
      'REST API, Firebase, and WebSocket backend integration',
      'Google Play Store & App Store build preparation and publishing support',
      'Post-launch app maintenance, SDK upgrades, and compatibility fixes',
    ],
    processSteps: createServiceProcess({
      analysis:
        'Define mobile user roles, platform targets (Android, iOS, or cross-platform), and media or API needs.',
      planning:
        'Establish screen flow architecture, backend endpoints, notification logic, and milestone schedule.',
      design:
        'Design thumb-friendly mobile navigation, dark/light surfaces, and interactive states.',
      development:
        'Implement Flutter/React Native/Android screens alongside authenticated backend APIs.',
      qa:
        'Test across screen resolutions, network interruptions, permissions, and media streams.',
      deployment:
        'Prepare signed production bundles, store metadata, and Google Play / App Store submission.',
      support:
        'Maintain OS version compatibility, resolve edge-case issues, and release iterative updates.',
    }),
    technologies: [
      'Flutter',
      'Dart',
      'React Native',
      'Android',
      'Firebase',
      'Node.js',
      'REST APIs',
      'WebSockets',
    ],
    relatedProjectSlugs: [
      'beego-live',
      'bindash-voice',
      'property-visitor-management',
    ],
    engagementModel: 'Milestone Delivery or Dedicated Mobile Team',
    faqs: [
      {
        q: 'Should we choose Flutter cross-platform or native Android development?',
        a: 'Flutter works exceptionally well when you want unified Android and iOS delivery from a single codebase, while native Android integrations are tailored when hardware or media SDK requirements demand them. We recommend the right fit after reviewing your scope.',
      },
      {
        q: 'Can StackEarn build real-time social audio, chat, or live streaming apps?',
        a: 'Yes. Our portfolio includes published Android applications on Google Play such as Beego Live (live streaming) and Bindash Voice (multi-seat voice party rooms).',
      },
      {
        q: 'Do you assist with Google Play Store publishing and compliance?',
        a: 'Yes. We prepare signed release builds, package naming, privacy policy disclosures, and store listing coordination for Google Play submission.',
      },
      {
        q: 'Can you integrate push notifications, authentication, and payment gateways?',
        a: 'Yes. User login flows, Firebase/cloud push notifications, and supported payment gateways are integrated cleanly into the mobile workflow.',
      },
      {
        q: 'How are mobile app pricing and timeline estimated?',
        a: 'Mobile complexity depends on screen count, real-time media/socket requirements, admin panels, and target platforms. We provide a structured proposal after requirement analysis.',
      },
      {
        q: 'What ongoing maintenance does a published mobile app need?',
        a: 'Operating system updates, Google Play target SDK policies, dependency patches, and new user features are supported under ongoing maintenance.',
      },
    ],
  },
  {
    slug: 'custom-software-development',
    index: '03',
    title: 'Custom Software Development',
    shortTitle: 'Custom Software',
    seoTitle: 'Custom Software Development Company | StackEarn IT Solutions',
    metaDescription:
      'Purpose-built web and enterprise software systems designed around internal workflows, role-based permissions, APIs, and business automation.',
    keywords: [
      'Custom Software Development',
      'Bespoke Business Software India',
      'Internal Operations Portals',
      'StackEarn Software Engineering',
    ],
    iconName: 'Terminal',
    accentVariant: 'blue',
    tagline: 'Bespoke software platforms tailored to internal business operations',
    summary:
      'Purpose-built software systems designed to digitize manual processes, unify scattered records, and support role-based operational workflows.',
    overview:
      'When generic off-the-shelf software forces your staff into manual workarounds, we build custom web and backend systems engineered specifically around your team structure and data rules.',
    overviewDetails: {
      whatItIs:
        'Custom software development delivers tailored operational applications, multi-role web portals, internal automation platforms, and API middleware engineered exclusively for your organization.',
      whyBusinessesNeedIt:
        'Off-the-shelf SaaS tools often miss industry-specific approval steps or charge steep per-seat fees for features teams never use while leaving critical spreadsheets outside the system.',
      problemsSolved:
        'Consolidates fragmented spreadsheets, repetitive manual data entry, disconnected tools, and unclear permission boundaries into one auditable system.',
      howStackEarnDelivers:
        'We start with workflow mapping and relational data modeling, then engineer modular TypeScript, Node.js, and PostgreSQL/MongoDB software backed by clear access controls.',
      idealClients: [
        'Operations-heavy service businesses moving off manual spreadsheets',
        'Agencies and enterprises needing proprietary client or vendor portals',
        'Multi-team organizations requiring role-specific dashboards and approvals',
        'Companies building software products for SaaS or B2B distribution',
      ],
    },
    deliverables: [
      'End-to-end requirements analysis and relational database design',
      'Custom multi-role portals for admins, managers, staff, and clients',
      'Automated validation rules, approval workflows, and notification triggers',
      'Third-party REST API, payment, messaging, and reporting integrations',
      'Clean administrative dashboards and searchable operational directories',
      'Documented source code and production cloud deployment setup',
    ],
    processSteps: createServiceProcess({
      analysis:
        'Document existing manual workflows, pain points, user roles, and compliance expectations.',
      planning:
        'Architect relational data schemas, API contracts, security boundaries, and delivery phases.',
      design:
        'Design high-clarity administrative interfaces and distraction-free operator workflows.',
      development:
        'Engineer full-stack application modules with TypeScript, Node.js, and PostgreSQL/MongoDB.',
      qa:
        'Validate business logic, role permissions, edge-case inputs, and data integrity.',
      deployment:
        'Deploy into isolated cloud environments with secure secret configuration.',
      support:
        'Provide continuous feature evolution, performance tuning, and operational assistance.',
    }),
    technologies: [
      'TypeScript',
      'Next.js',
      'React.js',
      'Node.js',
      'PostgreSQL',
      'MongoDB',
      'REST APIs',
      'AI APIs',
    ],
    relatedProjectSlugs: [
      'property-visitor-management',
      'beego-live',
      'tirthankara',
    ],
    engagementModel: 'Scoped Build or Ongoing Engineering Partner',
    faqs: [
      {
        q: 'When should a business build custom software instead of buying SaaS?',
        a: 'Custom software is ideal when your operational rules, multi-role approvals, or client-facing workflows do not fit off-the-shelf SaaS templates without heavy manual workarounds.',
      },
      {
        q: 'Who owns the custom software source code?',
        a: 'Intellectual property and source code ownership terms are defined clearly in your signed project agreement / Statement of Work.',
      },
      {
        q: 'Can you integrate custom software with our existing tools or APIs?',
        a: 'Yes. We design clean REST API adapters to exchange data with billing systems, messaging gateways, cloud storage, or analytics tools.',
      },
      {
        q: 'How do you handle user roles and data privacy inside internal tools?',
        a: 'We implement server-side authentication checks, role-based access rules, and strict input validation so staff only see authorized records.',
      },
      {
        q: 'Do you support phased delivery (MVP first, then expansion)?',
        a: 'Yes. We routinely prioritize core operational modules in phase one so teams gain value early, followed by structured enhancements.',
      },
    ],
  },
  {
    slug: 'crm-erp-development',
    index: '04',
    title: 'CRM & ERP Development',
    shortTitle: 'CRM & ERP',
    seoTitle: 'Custom CRM & ERP Software Development | StackEarn IT Solutions',
    metaDescription:
      'Tailored CRM and ERP development featuring lead management, customer pipelines, role-based access, reports, notifications, and business automation.',
    keywords: [
      'CRM Development',
      'ERP Software Development',
      'Custom Lead Management System',
      'Multi-Organization CRM Architecture',
      'StackEarn CRM ERP',
    ],
    iconName: 'GitBranch',
    accentVariant: 'cyan',
    tagline: 'Centralized lead pipelines, inventory tracking, and team governance',
    summary:
      'Custom CRM and ERP platforms built to organize customer enquiries, team follow-ups, billing records, and operational reporting.',
    overview:
      'We develop tailored CRM and business management portals that bring sales leads, property or order records, staff permissions, and follow-up schedules into one secure dashboard.',
    overviewDetails: {
      whatItIs:
        'Bespoke Customer Relationship Management (CRM) and Enterprise Resource Planning (ERP) platforms engineered around your exact lead funnel, inventory, staff hierarchy, and reporting needs.',
      whyBusinessesNeedIt:
        'Missed website enquiries, scattered WhatsApp follow-ups, and disconnected billing sheets directly cost revenue and weaken management visibility.',
      problemsSolved:
        'Replaces siloed lead trackers and disconnected department tools with unified enquiry routing, role-governed records, and automated operational status updates.',
      howStackEarnDelivers:
        'We model your sales stages, team roles, and multi-branch or multi-organization boundaries first, then build fast Next.js + Node.js + PostgreSQL dashboards.',
      idealClients: [
        'Real estate brokerages and property developers managing site visits and leads',
        'Agencies and B2B service firms tracking enquiries through proposals',
        'Distributors, manufacturers, and multi-branch teams needing unified inventory and sales workflows',
      ],
    },
    deliverables: [
      'Lead management and automated enquiry capture pipelines',
      'Centralized customer management, interaction history, and notes',
      'Role-based access control (Admin, Manager, Sales, Operations)',
      'Structured sales workflows, follow-up reminders, and deal stages',
      'Operational reports, pipeline summaries, and exportable analytics',
      'Real-time notifications and status alerts for assigned team members',
      'Business automation rules for assignment and recurring tasks',
      'Multi-organization / multi-branch architecture where required',
    ],
    processSteps: createServiceProcess({
      analysis:
        'Map lead sources, sales funnel stages, approval hierarchies, and reporting requirements.',
      planning:
        'Design multi-tenant/multi-role database schemas, permission matrices, and integration hooks.',
      design:
        'Create structured CRM tables, pipeline views, and uncluttered daily operator screens.',
      development:
        'Implement lead workflows, RBAC middleware, reporting endpoints, and automated notifications.',
      qa:
        'Test permission isolation, pipeline transitions, search filters, and export accuracy.',
      deployment:
        'Launch secure production instances with role onboarding and configuration documentation.',
      support:
        'Refine custom workflows, add new report modules, and support growing team onboarding.',
    }),
    technologies: [
      'Next.js',
      'React.js',
      'TypeScript',
      'Node.js',
      'PostgreSQL',
      'MongoDB',
      'REST APIs',
    ],
    relatedProjectSlugs: [
      'rihanta-estates',
      'jeeva-estates',
      'property-visitor-management',
    ],
    engagementModel: 'Enterprise Milestone or Dedicated Pod',
    faqs: [
      {
        q: 'Can you connect our website and Meta Ads enquiries directly into a custom CRM?',
        a: 'Yes. Form submissions and landing page leads can route directly into your CRM inbox with source tags and automatic team assignment.',
      },
      {
        q: 'Do you build multi-organization or multi-branch CRM architectures?',
        a: 'Yes. Where businesses operate across multiple branches, agencies, or client organizations, we structure data isolation and branch-level permissions cleanly.',
      },
      {
        q: 'Can roles be restricted so sales executives only view their assigned leads?',
        a: 'Yes. Role-based access control ensures admins, team leads, and executives only access and modify data authorized for their role.',
      },
      {
        q: 'What reporting capabilities can be included in a custom CRM or ERP?',
        a: 'We build pipeline stage breakdowns, team follow-up logs, lead source summaries, and structured CSV/report exports based on your operational KPIs.',
      },
      {
        q: 'How is CRM/ERP development scoped and priced?',
        a: 'Because module breadth varies significantly across organizations, we estimate timeline and pricing transparently after mapping your workflow requirements.',
      },
    ],
  },
  {
    slug: 'ecommerce-development',
    index: '05',
    title: 'E-commerce Development',
    shortTitle: 'E-commerce',
    seoTitle: 'Custom E-Commerce Website & Storefront Development | StackEarn',
    metaDescription:
      'Branded online stores and product catalogs designed for product discovery, category merchandising, mobile checkout, and order management.',
    keywords: [
      'E-commerce Development',
      'Online Store Development India',
      'Food & Lifestyle Storefront Design',
      'Tirthankara E-commerce',
      'StackEarn E-commerce',
    ],
    iconName: 'ShoppingBag',
    accentVariant: 'blue',
    tagline: 'Branded online storefronts designed for product discovery & checkout',
    summary:
      'Bespoke online stores and product catalogs crafted to showcase handcrafted goods, specialty foods, and retail collections with clear navigation.',
    overview:
      'From category merchandising and product storytelling to secure cart and checkout flows, we create e-commerce platforms that reflect your brand quality and simplify online shopping.',
    overviewDetails: {
      whatItIs:
        'Complete online storefront design and engineering covering catalog architecture, branded product detail pages, cart and checkout integration, customer accounts, and order administration.',
      whyBusinessesNeedIt:
        'Specialty brands—such as gourmet food, natural skincare, and curated lifestyle makers—need storefronts that communicate authenticity and trust rather than looking like generic bargain templates.',
      problemsSolved:
        'Fixes confusing category trees, high mobile cart abandonment, inconsistent product storytelling, and slow catalog filtering.',
      howStackEarnDelivers:
        'As demonstrated with Tirthankara (tirthankara.shop), we organize distinct product verticals cleanly, craft responsive mobile-first shopping journeys, and connect reliable payment and order tools.',
      idealClients: [
        'Artisanal food, gourmet, and natural lifestyle brands',
        'D2C retail brands launching branded online storefronts',
        'Wholesale and B2B catalog sellers adding online ordering',
      ],
    },
    deliverables: [
      'Branded storefront design aligned with your packaging and identity',
      'Structured product categories, variants, and curated collections',
      'Mobile-first product detail pages with crisp merchandising layouts',
      'Shopping cart, checkout workflow, and payment gateway integration',
      'Customer account views, order tracking, and shipping zone setup',
      'Admin catalog management and order fulfillment dashboards',
      'SEO-friendly product URLs, Open Graph tags, and image optimization',
    ],
    processSteps: createServiceProcess({
      analysis:
        'Review product catalog structure, SKU variants, shipping rules, and payment requirements.',
      planning:
        'Plan storefront category hierarchy, checkout flow, and back-office inventory tools.',
      design:
        'Design high-clarity product grids, merchandising sections, and smooth mobile cart drawers.',
      development:
        'Build storefront templates, catalog filtering, payment webhooks, and admin order views.',
      qa:
        'Verify cart calculations, responsive mobile checkout, promo handling, and image loading.',
      deployment:
        'Launch store domain with SSL, payment production keys, and search sitemap indexing.',
      support:
        'Support seasonal catalog launches, speed optimization, and promotional landing pages.',
    }),
    technologies: [
      'Next.js',
      'React.js',
      'Node.js',
      'PostgreSQL',
      'REST APIs',
      'Payment Gateways',
    ],
    relatedProjectSlugs: ['tirthankara'],
    engagementModel: 'End-to-End Storefront Launch',
    faqs: [
      {
        q: 'Can you design an e-commerce store tailored to food, wellness, or specialty brands?',
        a: 'Yes. Our work for Tirthankara (tirthankara.shop) showcases gourmet delicacies, artisan chocolates, pure desi ghee, and natural handmade soaps in a cohesive branded shopping experience.',
      },
      {
        q: 'Which payment gateways and checkout options can be integrated?',
        a: 'We integrate supported regional and international payment gateways via secure server-side verification based on your merchant accounts.',
      },
      {
        q: 'Will customers be able to browse and order comfortably on smartphones?',
        a: 'Yes. All product listings, filters, cart drawers, and checkout forms are designed mobile-first and tested across narrow phone viewports.',
      },
      {
        q: 'Can we manage product categories, descriptions, and orders internally?',
        a: 'Yes. We provide structured catalog and order management workflows so your team can update products and fulfill orders smoothly.',
      },
      {
        q: 'Do you optimize product pages for search engines?',
        a: 'Yes. Clean product URLs, structured titles, descriptions, alt text, and sitemap entries are included so search engines can index your catalog properly.',
      },
    ],
  },
  {
    slug: 'ui-ux-design',
    index: '06',
    title: 'UI/UX Design',
    shortTitle: 'UI/UX Design',
    seoTitle: 'UI/UX Design Services for Web & Mobile Apps | StackEarn',
    metaDescription:
      'Human-centered web, dashboard, and mobile UI/UX design featuring wireframes, dark/light design systems, and WCAG-conscious component libraries.',
    keywords: [
      'UI UX Design Services',
      'Mobile App UI Design',
      'SaaS Dashboard UX Design',
      'Design Systems StackEarn',
    ],
    iconName: 'PenTool',
    accentVariant: 'cyan',
    tagline: 'Clean product interfaces, wireframes, and responsive design systems',
    summary:
      'Human-centered web and mobile interface design focused on visual clarity, accessible contrast, and intuitive user journeys.',
    overview:
      'We translate complex product requirements into structured wireframes, dark or light design systems, and responsive component specifications ready for clean frontend implementation.',
    overviewDetails: {
      whatItIs:
        'Product interface and experience design covering user research mapping, wireframes, design systems, interactive prototypes, and engineering-ready UI specifications.',
      whyBusinessesNeedIt:
        'Even strong backend software fails when users feel overwhelmed by cluttered forms, inconsistent buttons, or confusing navigation across devices.',
      problemsSolved:
        'Reduces user drop-off, cuts onboarding friction inside dashboards and mobile apps, and eliminates guesswork during frontend development.',
      howStackEarnDelivers:
        'Our UI/UX team designs directly around real content hierarchy, accessible contrast ratios, and component reuse—as seen across web portals and voice/video mobile screens.',
      idealClients: [
        'Founders validating a new web or mobile product layout prior to coding',
        'Companies redesigning outdated websites into modern dark or light systems',
        'Product teams needing consistent dashboard and mobile component specs',
      ],
    },
    deliverables: [
      'User flow diagrams and information architecture mapping',
      'Low- and high-fidelity wireframes for key desktop and mobile screens',
      'Visual design systems covering typography, color tokens, and spacing',
      'Responsive UI layouts for desktop, tablet, and smartphone viewports',
      'Interactive component states (hover, focus, validation, loading, empty states)',
      'Accessible contrast and readable typographic hierarchy checks',
      'Clean component specifications ready for Next.js or Flutter handoff',
    ],
    processSteps: createServiceProcess({
      analysis:
        'Understand user personas, primary tasks, accessibility goals, and brand tone.',
      planning:
        'Structure screen inventories, navigation trees, and layout grids.',
      design:
        'Produce visual design systems, high-contrast components, and key screen mockups.',
      development:
        'Coordinate closely with frontend and mobile engineers for pixel-accurate translation.',
      qa:
        'Review implemented interfaces for responsive alignment, contrast, and interaction polish.',
      deployment:
        'Finalize living design tokens and reusable UI library documentation.',
      support:
        'Extend design systems cleanly as new product features and pages launch.',
    }),
    technologies: [
      'Design Systems',
      'Responsive UI',
      'Wireframing',
      'WCAG Accessibility',
      'Tailwind CSS Tokens',
    ],
    relatedProjectSlugs: ['bindash-voice', 'tirthankara', 'rihanta-estates'],
    engagementModel: 'Design Sprint or Integrated Product Delivery',
    faqs: [
      {
        q: 'Do you design both web platforms and mobile applications?',
        a: 'Yes. We design responsive websites, enterprise dashboards, e-commerce storefronts, and Android/iOS mobile screens.',
      },
      {
        q: 'Can StackEarn redesign an existing product without losing existing content?',
        a: 'Yes. We audit current user journeys, simplify navigation, and preserve essential brand and SEO content within an upgraded visual system.',
      },
      {
        q: 'How do UI/UX designs transition smoothly into engineering?',
        a: 'Because our designers collaborate directly with StackEarn Next.js and Flutter engineers, layout grids, states, and breakpoints map cleanly to production components.',
      },
      {
        q: 'Do you design both dark-mode technology themes and clean light interfaces?',
        a: 'Yes. Visual direction is tailored to your industry—from dark technology platforms to warm lifestyle e-commerce and real estate portals.',
      },
      {
        q: 'Are mobile and tablet layouts included in UI/UX deliverables?',
        a: 'Yes. We structure layouts specifically for mobile, tablet, and widescreen desktop usage rather than shrinking desktop views.',
      },
    ],
  },
  {
    slug: 'seo-digital-marketing',
    index: '07',
    title: 'SEO & Digital Marketing',
    shortTitle: 'SEO & Marketing',
    seoTitle: 'Technical SEO & Digital Marketing Services | StackEarn',
    metaDescription:
      'Technical SEO engineering, Schema.org structured data, on-page optimization, local Jaipur & national search strategy, and conversion content architecture.',
    keywords: [
      'Technical SEO Services',
      'SEO Agency Jaipur India',
      'Schema.org JSON-LD Optimization',
      'Digital Marketing StackEarn',
    ],
    iconName: 'TrendingUp',
    accentVariant: 'blue',
    tagline: 'Technical SEO architecture, on-page optimization, and organic growth',
    summary:
      'Technical search optimization, structured data, local Jaipur & national SEO, and content architecture built to strengthen organic visibility.',
    overview:
      'We align technical website performance—clean URLs, Schema.org graphs, canonical metadata, and fast page rendering—with structured digital marketing execution.',
    overviewDetails: {
      whatItIs:
        'Combined technical SEO engineering and organic digital growth focused on clean crawlability, structured semantic content, metadata precision, and search-aligned landing pages.',
      whyBusinessesNeedIt:
        'Even well-designed websites remain invisible if search engines encounter duplicate titles, broken canonical links, slow client bundles, or thin service pages.',
      problemsSolved:
        'Resolves crawl errors, weak local search presence, unindexed service pages, and disconnected content funnels without relying on spammy backlink schemes.',
      howStackEarnDelivers:
        'Because StackEarn unites web engineering with SEO strategy, we implement clean SSR rendering, JSON-LD schemas, XML sitemaps, and structured headings directly in code.',
      idealClients: [
        'B2B software, IT, and service companies targeting organic inbound enquiries',
        'Regional businesses strengthening local Jaipur and India search visibility',
        'E-commerce and real estate portals optimizing category and listing pages',
      ],
    },
    deliverables: [
      'Comprehensive technical SEO audit and crawlability review',
      'Clean URL architecture, canonical tags, dynamic sitemap.xml, and robots.txt',
      'Unique SEO titles, meta descriptions, and Open Graph tags across routes',
      'Schema.org JSON-LD implementation (Organization, Service, BlogPosting, BreadcrumbList, FAQPage)',
      'Semantic H1/H2/H3 heading hierarchy and internal linking strategy',
      'Service-specific landing page and educational blog content structure',
      'Local Jaipur & regional business profile consistency guidance',
    ],
    processSteps: createServiceProcess({
      analysis:
        'Audit current site indexation, metadata hygiene, page speed, and search intent gaps.',
      planning:
        'Map keyword themes cleanly to dedicated service, portfolio, and article URLs.',
      design:
        'Structure scannable, conversion-friendly landing page layouts and internal links.',
      development:
        'Implement canonical tags, sitemaps, SSR metadata, and Schema.org JSON-LD directly in code.',
      qa:
        'Verify structured data validity, heading order, link integrity, and mobile responsiveness.',
      deployment:
        'Publish updates cleanly and verify Search Console sitemap submission.',
      support:
        'Publish ongoing technical guides, monitor indexation health, and refine on-page clarity.',
    }),
    technologies: [
      'Technical SEO',
      'Schema.org JSON-LD',
      'Next.js SSR',
      'Sitemap & Robots',
      'Search Analytics',
    ],
    relatedProjectSlugs: ['rihanta-estates', 'jeeva-estates', 'tirthankara'],
    engagementModel: 'Technical Audit or Monthly Growth Retainer',
    faqs: [
      {
        q: 'Why combine technical SEO with Next.js engineering at StackEarn?',
        a: 'Search engines reward fast rendering, semantic HTML, clean URLs, and valid structured data. Implementing SEO inside the codebase ensures structural improvements last.',
      },
      {
        q: 'Do you guarantee #1 rankings in a fixed number of days?',
        a: 'No honest SEO partner guarantees specific third-party search rankings. We focus on verifiable technical hygiene, structured content, and best-practice execution.',
      },
      {
        q: 'What Schema.org types do you implement for corporate websites?',
        a: 'Depending on the site, we configure Organization, ProfessionalService, Service, FAQPage, BlogPosting, SoftwareApplication, and BreadcrumbList JSON-LD.',
      },
      {
        q: 'Can you optimize our existing website without rebuilding it from scratch?',
        a: 'Yes. We routinely audit live websites to upgrade titles, meta descriptions, canonical tags, sitemaps, internal links, and page speed.',
      },
      {
        q: 'How does SEO work alongside Meta Ads campaigns?',
        a: 'Dedicated, fast-loading service pages improve both organic search visibility and paid campaign landing page conversion relevance.',
      },
    ],
  },
  {
    slug: 'meta-ads-management',
    index: '08',
    title: 'Meta Ads Management',
    shortTitle: 'Meta Ads',
    seoTitle: 'Meta Ads (Facebook & Instagram) Management | StackEarn',
    metaDescription:
      'Targeted Facebook and Instagram Meta Ads campaign management aligned with conversion-focused landing pages and enquiry pipelines.',
    keywords: [
      'Meta Ads Management',
      'Facebook & Instagram Advertising',
      'Lead Generation Funnel Landing Pages',
      'StackEarn Digital Marketing',
    ],
    iconName: 'Megaphone',
    accentVariant: 'cyan',
    tagline: 'Structured Facebook & Instagram campaign setup and lead funnel alignment',
    summary:
      'Targeted Meta advertising campaigns across Facebook and Instagram aligned with conversion-focused landing pages and lead capture workflows.',
    overview:
      'We help businesses connect Meta Ads creative and audience structuring directly to high-clarity landing pages and CRM enquiry pipelines so ad spend translates into organized follow-ups.',
    overviewDetails: {
      whatItIs:
        'Strategic campaign planning, audience structuring, pixel/event tracking alignment, and landing-page coordination for Facebook and Instagram advertising.',
      whyBusinessesNeedIt:
        'Boosting posts without audience structure, conversion event tracking, or clear landing pages leads to unorganized leads and wasted budget.',
      problemsSolved:
        'Bridges the gap between social ad clicks and qualified website enquiries by aligning ad messaging with dedicated landing pages and CRM routing.',
      howStackEarnDelivers:
        'We structure campaign objectives inside Meta Ads Manager, verify conversion pixels cleanly, and coordinate fast landing pages or instant lead forms.',
      idealClients: [
        'E-commerce brands showcasing catalogs across Instagram and Facebook',
        'Real estate developers and local service businesses capturing enquiries',
        'B2B and education teams running structured lead generation campaigns',
      ],
    },
    deliverables: [
      'Campaign objective structuring across Facebook and Instagram placements',
      'Audience segmentation and retargeting funnel architecture',
      'Meta Pixel and conversion event verification on website routes',
      'Dedicated landing page coordination matched to campaign messaging',
      'Lead form routing into email, WhatsApp, or CRM follow-up tools',
      'Transparent performance reporting grounded in actual platform data',
    ],
    processSteps: createServiceProcess({
      analysis:
        'Review product offers, target geography, historical ad account data, and lead goals.',
      planning:
        'Map campaign funnels, audience layers, creative angles, and landing URLs.',
      design:
        'Align ad visual direction with crisp, distraction-free mobile landing pages.',
      development:
        'Configure Meta Pixel events, UTM parameters, and validated lead capture forms.',
      qa:
        'Verify conversion tracking triggers, form submissions, and mobile landing speed.',
      deployment:
        'Launch structured test campaigns with clear budget pacing and tracking.',
      support:
        'Monitor real platform metrics, refine audience sets, and iterate creatives regularly.',
    }),
    technologies: [
      'Meta Ads Manager',
      'Meta Pixel',
      'Landing Page Funnels',
      'CRM Lead Sync',
      'Conversion Tracking',
    ],
    relatedProjectSlugs: ['tirthankara', 'rihanta-estates'],
    engagementModel: 'Monthly Campaign Management',
    faqs: [
      {
        q: 'Can Meta lead ads connect directly to our CRM or website team workflow?',
        a: 'Yes. We align website landing page enquiries and Meta lead workflows so your sales team receives clean, actionable contact details promptly.',
      },
      {
        q: 'Do you build dedicated landing pages alongside Meta Ads management?',
        a: 'Yes. Because StackEarn builds custom web platforms in-house, we can craft fast, campaign-matched landing pages that convert social clicks cleanly.',
      },
      {
        q: 'Is ad spend paid to Meta separately from StackEarn management fees?',
        a: 'Yes. Your advertising budget is billed directly by Meta inside your own ad account for complete financial transparency.',
      },
      {
        q: 'Do you promise fixed cost-per-lead or guaranteed ROAS upfront?',
        a: 'No. Ad costs depend on industry competition, offer strength, creative resonance, and market geography. We focus on clean tracking and disciplined iteration.',
      },
      {
        q: 'Can you manage both awareness/catalog ads and lead generation campaigns?',
        a: 'Yes. We structure funnel stages from catalog discovery and traffic campaigns through retargeting and lead capture.',
      },
    ],
  },
  {
    slug: 'it-consulting',
    index: '09',
    title: 'IT Consulting',
    shortTitle: 'IT Consulting',
    seoTitle: 'IT Consulting & Software Architecture Advisory | StackEarn',
    metaDescription:
      'Practical IT consulting, technology stack selection, system architecture planning, and digital transformation roadmaps from StackEarn IT Solutions.',
    keywords: [
      'IT Consulting Services',
      'Software Architecture Advisory',
      'MVP Technical Scoping',
      'StackEarn Consulting Jaipur',
    ],
    iconName: 'Briefcase',
    accentVariant: 'blue',
    tagline: 'Practical technology roadmaps, stack selection, and architecture guidance',
    summary:
      'Clear technical advisory for founders and businesses planning new software builds, platform modernizations, or vendor evaluations.',
    overview:
      'Before writing production code, choosing the right architecture saves months of rework. We help organizations scope requirements, select maintainable stacks, and plan realistic delivery phases.',
    overviewDetails: {
      whatItIs:
        'Senior technical advisory covering product scoping, architecture design, database and stack evaluation, security hygiene review, and phased build planning.',
      whyBusinessesNeedIt:
        'Jumping straight into development without validated requirements or a cohesive technical architecture often results in costly rewrites and fragile integrations.',
      problemsSolved:
        'Clarifies build-vs-buy decisions, uncovers hidden integration bottlenecks early, and establishes clear technical documentation before full engineering spend.',
      howStackEarnDelivers:
        'Founder Bhim Singh Saini and StackEarn’s engineering leads work directly with stakeholders to evaluate constraints and produce practical, actionable roadmaps.',
      idealClients: [
        'Founders planning an MVP web, mobile, or AI software product',
        'Businesses modernizing legacy systems and disconnected workflows',
        'Organizations seeking an objective technical architecture review',
      ],
    },
    deliverables: [
      'Technical feasibility and system architecture blueprint',
      'Frontend, mobile, backend, and database stack recommendations',
      'Phased MVP vs. full-scale implementation roadmap',
      'API integration, authentication, and data security review checklist',
      'Clear scope specification document ready for engineering execution',
    ],
    processSteps: createServiceProcess({
      analysis:
        'Interview key business and technical stakeholders to uncover goals and constraints.',
      planning:
        'Evaluate architectural options, third-party tools, and phased delivery priorities.',
      design:
        'Draft system architecture diagrams, data models, and core user journey maps.',
      development:
        'Validate proof-of-concept integrations or API contracts where technical risk exists.',
      qa:
        'Review security boundaries, scalability assumptions, and compliance needs.',
      deployment:
        'Deliver a prioritized technical roadmap and implementation estimation.',
      support:
        'Provide ongoing fractional technical advisory or transition seamlessly into engineering delivery.',
    }),
    technologies: [
      'System Architecture',
      'Product Scoping',
      'Security Review',
      'Cloud Strategy',
      'API Planning',
    ],
    relatedProjectSlugs: [
      'property-visitor-management',
      'beego-live',
      'rihanta-estates',
    ],
    engagementModel: 'Advisory Sessions or Discovery Engagement',
    faqs: [
      {
        q: 'Can we start with IT consulting before committing to full development?',
        a: 'Yes. Many clients engage StackEarn first for requirement scoping and architecture planning so they have complete clarity before full engineering begins.',
      },
      {
        q: 'Will consulting help us decide between web app, mobile app, or custom CRM?',
        a: 'Yes. We evaluate your user workflows, budget priorities, and operational bottlenecks to recommend the most practical platform sequence.',
      },
      {
        q: 'Can you audit an existing software codebase or architecture?',
        a: 'Yes. We review existing repositories, database designs, and deployment setups to highlight maintainability risks and prioritized improvements.',
      },
      {
        q: 'Do you assist with vendor-neutral technology selection?',
        a: 'Yes. We explain trade-offs clearly—such as cross-platform Flutter vs. native Android or relational PostgreSQL vs. flexible document databases.',
      },
      {
        q: 'How do we schedule an IT consulting discussion?',
        a: 'You can submit your project overview via our Hire Me or Request a Quote form, email sales@stackearn.com, or call +91 7850972904.',
      },
    ],
  },
  {
    slug: 'cloud-backend-solutions',
    index: '10',
    title: 'Cloud & Backend Solutions',
    shortTitle: 'Cloud & Backend',
    seoTitle: 'Cloud Infrastructure & Backend API Engineering | StackEarn',
    metaDescription:
      'Resilient Node.js APIs, PostgreSQL and MongoDB databases, real-time WebSocket services, and cloud deployments on Vercel and AWS by StackEarn.',
    keywords: [
      'Cloud & Backend Solutions',
      'Node.js API Development',
      'AWS & Vercel Deployment',
      'Database Architecture StackEarn',
    ],
    iconName: 'Cloud',
    accentVariant: 'cyan',
    tagline: 'Scalable APIs, real-time backends, and cloud deployment infrastructure',
    summary:
      'Dependable backend services, database architecture, real-time socket infrastructure, and cloud hosting setups engineered for stability.',
    overview:
      'Every reliable web or mobile product depends on a clean backend. We engineer structured APIs, authentication boundaries, file handling, and cloud deployments built to run smoothly in production.',
    overviewDetails: {
      whatItIs:
        'Server-side engineering, database architecture, real-time messaging/streaming backends, secure API gateways, and production cloud deployment management.',
      whyBusinessesNeedIt:
        'Frontend websites and mobile apps fail quickly if underlying APIs leak secrets, validate inputs poorly, drop real-time connections, or suffer unreliable hosting.',
      problemsSolved:
        'Replaces fragile server scripts, unindexed database queries, and error-prone manual deployments with disciplined API architecture and automated cloud pipelines.',
      howStackEarnDelivers:
        'We build typed Node.js and Next.js backend routes with server-side validation, PostgreSQL/MongoDB/Firebase data layers, and clean cloud deployments on Vercel or AWS.',
      idealClients: [
        'Mobile app teams needing reliable REST APIs and real-time socket backends',
        'SaaS platforms requiring clean database modeling and auth boundaries',
        'Businesses migrating websites and tools to Vercel or AWS cloud infrastructure',
      ],
    },
    deliverables: [
      'Structured REST APIs and real-time WebSocket backend services',
      'PostgreSQL, MongoDB, and Firebase schema design and query tuning',
      'Server-side authentication, role verification, and rate limiting',
      'File validation, upload pipelines, and secure secret boundary hygiene',
      'Production cloud deployment setup across Vercel, AWS, and managed databases',
      'Build verification, environment configuration, and structured logging',
    ],
    processSteps: createServiceProcess({
      analysis:
        'Identify data models, API throughput expectations, auth flows, and hosting preferences.',
      planning:
        'Define endpoint contracts, database schemas, caching strategies, and secret boundaries.',
      design:
        'Structure modular service layers, error responses, and database indexes.',
      development:
        'Implement typed Node.js API routes, database queries, and external service wrappers.',
      qa:
        'Validate input sanitization, error status codes, payload limits, and edge-case failures.',
      deployment:
        'Provision production cloud environments, custom domains, SSL, and secret configs.',
      support:
        'Monitor API reliability, optimize slow queries, and manage runtime updates.',
    }),
    technologies: [
      'Node.js',
      'TypeScript',
      'PostgreSQL',
      'MongoDB',
      'Firebase',
      'AWS',
      'Vercel',
      'REST APIs',
      'WebSockets',
    ],
    relatedProjectSlugs: ['beego-live', 'bindash-voice', 'rihanta-estates'],
    engagementModel: 'Backend Engineering or Infrastructure Setup',
    faqs: [
      {
        q: 'Which databases and backend stacks does StackEarn work with?',
        a: 'We commonly work with Node.js, TypeScript, Next.js API routes, PostgreSQL, MongoDB, Firebase, REST APIs, and WebSockets depending on product needs.',
      },
      {
        q: 'Can you build the backend API for an existing Flutter or React mobile app?',
        a: 'Yes. We design clean, documented REST and real-time endpoints tailored to mobile app authentication, feeds, notifications, and media flows.',
      },
      {
        q: 'How do you protect API endpoints and sensitive keys?',
        a: 'Private credentials remain strictly inside server-side environment variables, paired with input validation, role checks, and rate limiting on public routes.',
      },
      {
        q: 'Do you handle cloud deployments on AWS and Vercel?',
        a: 'Yes. Both Rihanta Estates and Jeeva Estates run on Vercel cloud hosting, and we configure managed cloud databases and AWS infrastructure as required.',
      },
      {
        q: 'Can you migrate legacy hosting to a modern cloud setup cleanly?',
        a: 'Yes. We audit existing DNS, SSL, database backups, and environment settings to transition hosting with minimal disruption.',
      },
    ],
  },
  {
    slug: 'ai-development-automation',
    index: '11',
    title: 'AI Development & Automation',
    shortTitle: 'AI & Automation',
    seoTitle: 'AI Development & Business Automation Solutions | StackEarn',
    metaDescription:
      'Practical AI-powered business workflows, intelligent customer support assistants, document processing, AI API integrations, and automation systems by StackEarn.',
    keywords: [
      'AI Development & Automation',
      'Business Process Automation',
      'AI Assistant Integration',
      'AI API Integration India',
      'StackEarn AI Solutions',
    ],
    iconName: 'Bot',
    accentVariant: 'cyan',
    tagline: 'Practical AI workflows, intelligent assistants, and business automation',
    summary:
      'AI-powered customer assistants, document processing, AI API integrations, and workflow automation built safely into real business software.',
    overview:
      'We integrate modern AI capabilities directly into your website, customer support workflows, and internal software—keeping API keys strictly server-side and grounding responses in approved company data.',
    overviewDetails: {
      whatItIs:
        'Practical AI engineering combining server-side LLM API integrations, structured knowledge grounding, intelligent visitor assistance, and automated operational workflows.',
      whyBusinessesNeedIt:
        'Visitors expect instant, accurate answers outside office hours, while teams lose hours sorting repetitive enquiries, summarizing documents, and routing support requests.',
      problemsSolved:
        'Eliminates disconnected AI demos and manual triage bottlenecks by embedding reliable, brand-safe AI automation directly into existing websites and CRM workflows.',
      howStackEarnDelivers:
        'We build grounded server-side AI routes with strict validation, rate limiting, prompt-injection safeguards, and clean fallback paths to human consultation.',
      idealClients: [
        'Companies adding grounded AI client assistants to their corporate websites',
        'Operations teams automating document summarization and enquiry categorization',
        'Businesses embedding intelligent search or assistant workflows inside custom apps',
      ],
    },
    deliverables: [
      'AI-powered business workflows connected to internal portals and CRMs',
      'Intelligent customer support assistants grounded in verified company knowledge',
      'Structured document and information processing pipelines',
      'Secure server-side AI API integrations with strict key isolation',
      'Business process automation triggers combining rules and AI classification',
      'AI-assisted web and mobile applications with rate limiting and fallback controls',
    ],
    processSteps: createServiceProcess({
      analysis:
        'Identify high-leverage repetitive workflows, approved knowledge sources, and safety boundaries.',
      planning:
        'Design server-side AI architecture, rate limits, fallback behaviors, and prompt guards.',
      design:
        'Craft clean chat drawers, assistant triggers, and transparent human handoff paths.',
      development:
        'Build validated API routes connecting verified knowledge bases with AI model SDKs.',
      qa:
        'Test bilingual queries, edge-case inputs, prompt-injection resilience, and fallback errors.',
      deployment:
        'Configure server-side AI keys, monitoring, and production domain deployment.',
      support:
        'Refine knowledge bases, monitor response quality, and expand workflow automations.',
    }),
    technologies: [
      'AI APIs',
      'Next.js',
      'TypeScript',
      'Node.js',
      'PostgreSQL',
      'REST APIs',
    ],
    relatedProjectSlugs: [
      'property-visitor-management',
      'rihanta-estates',
      'tirthankara',
    ],
    engagementModel: 'AI Discovery Sprint or Custom Integration Build',
    faqs: [
      {
        q: 'How does StackEarn keep an AI assistant accurate to our business data?',
        a: 'We structure a centralized verified knowledge base containing your approved company info, services, and FAQs, and configure strict system instructions so responses stay grounded.',
      },
      {
        q: 'Are AI API keys ever exposed in frontend browser code?',
        a: 'Never. All AI model calls run exclusively through secure server-side API routes with input validation and rate limiting.',
      },
      {
        q: 'What happens if a visitor asks something outside the assistant’s approved knowledge?',
        a: 'The assistant avoids guessing or inventing answers—it clearly lets the visitor know verified info is unavailable and directs them to your team via quote form, email, or WhatsApp.',
      },
      {
        q: 'Can AI workflows connect to our existing CRM or enquiry forms?',
        a: 'Yes. AI assistance can classify incoming project requirements, recommend relevant services, and guide users seamlessly into your existing enquiry pipeline.',
      },
      {
        q: 'Can StackEarn build English and Hindi/Hinglish bilingual AI assistants?',
        a: 'Yes. Our assistant integrations support English as well as Hindi and Hinglish visitor conversations while maintaining professional business accuracy.',
      },
    ],
  },
];

export function resolveServiceBySlug(rawSlug: string): {
  service: ServiceItem | undefined;
  canonicalRedirectSlug?: string;
} {
  const aliasTarget = SERVICE_SLUG_ALIASES[rawSlug];
  if (aliasTarget) {
    return {
      service: SERVICES.find((s) => s.slug === aliasTarget),
      canonicalRedirectSlug: aliasTarget,
    };
  }
  return {
    service: SERVICES.find((s) => s.slug === rawSlug),
  };
}

export type PortfolioCategory =
  | 'All Projects'
  | 'E-commerce / Food & Lifestyle'
  | 'Live Streaming Mobile Application'
  | 'Voice Chat & Party Room Mobile Application'
  | 'Real Estate Website'
  | 'Mobile Application / Property Management';

export interface PortfolioGalleryItem {
  title: string;
  caption: string;
  viewType: 'primary-image' | 'interface-preview' | 'mobile-flow' | 'architecture-overview';
  image?: {
    src: string;
    width: number;
    height: number;
    alt: string;
    fit?: 'cover' | 'contain';
  };
}

export interface PortfolioProject {
  slug: string;
  title: string;
  category: Exclude<PortfolioCategory, 'All Projects'> | (string & {});
  client?: string;
  association?: string;
  industry: string;
  externalUrl?: string;
  externalUrlLabel?: string;
  linkType: 'website' | 'google-play' | 'none';
  shortSummary: string;
  overview: string;
  heroImage?: {
    src: string;
    width: number;
    height: number;
    alt: string;
    isIllustrativeMockup: boolean;
    fit?: 'cover' | 'contain';
  };
  requirements: string[];
  objectives: string[];
  challengesList: string[];
  challengesNote: string;
  solutionApproach: string[];
  solutionDelivered: string;
  featureDetails: { title: string; description: string }[];
  keyFeatures: string[];
  verifiedTechnologies: string[];
  galleryItems: PortfolioGalleryItem[];
  outcomesNote: string;
  hasVerifiedAssetsNote: string;
  visualVariant:
    | 'tirthankara'
    | 'beego-live'
    | 'bindash-voice'
    | 'rihanta-estates'
    | 'jeeva-estates'
    | 'property-visitor';
}

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    slug: 'tirthankara',
    title: 'Tirthankara',
    category: 'E-commerce / Food & Lifestyle',
    client: 'Mrs. Ruby Jain — Director, Tirthankara',
    industry: 'Food Industry & Artisanal Lifestyle E-commerce',
    externalUrl: 'https://tirthankara.shop/',
    externalUrlLabel: 'Visit Live Website (tirthankara.shop)',
    linkType: 'website',
    shortSummary:
      'A branded online shopping platform for handcrafted gourmet delicacies, chocolates, desi ghee and natural soaps.',
    overview:
      'Tirthankara is an artisanal Indian food and lifestyle e-commerce storefront (tirthankara.shop) presenting handcrafted gourmet delicacies, artisan chocolates, pure desi cow ghee, traditional snacks, heritage spices, and natural handmade soaps with clear brand storytelling and online ordering.',
    heroImage: {
      src: '/assets/aistudio/image_c0a8fdac.png',
      width: 1500,
      height: 1016,
      alt: 'Tirthankara official welcome storefront banner displaying Jeeravan Masala, Malgapodi Masala, handmade soaps, khakhra, and artisanal sweets',
      isIllustrativeMockup: false,
      fit: 'contain',
    },
    requirements: [
      'Present diverse artisanal food and natural personal care categories under one cohesive brand identity',
      'Provide a customer-friendly storefront experience for browsing specialty collections and placing online orders',
      'Highlight ingredient purity, handcrafted preparation, and curated pantry or gifting offerings clearly',
    ],
    objectives: [
      'Build an accessible online storefront tailored to Tirthankara’s handcrafted product lines',
      'Organize category discovery across gourmet delicacies, chocolates, desi cow ghee, snacks, and natural soaps',
      'Ensure responsive shopping usability across smartphone, tablet, and desktop browsers',
    ],
    challengesList: [
      'Balancing rich visual storytelling for traditional gourmet foods and natural soaps without slowing down category browsing on mobile networks.',
      'Structuring distinct pantry staples alongside gift-worthy artisanal chocolates within one intuitive storefront menu.',
    ],
    challengesNote:
      'Specific internal business figures and private client operational constraints remain confidential.',
    solutionApproach: [
      'Structured category merchandising around Tirthankara’s flagship verticals: Gourmet Delicacies, Artisan Chocolates, Pure Desi Ghee, and Natural Handmade Soaps.',
      'Designed clear product presentation cards with transparent descriptions and responsive checkout flows accessible at tirthankara.shop.',
    ],
    solutionDelivered:
      'Delivered an online e-commerce storefront organized around Tirthankara’s core product lines—featuring structured category navigation, individual product pages, and direct online shopping access at tirthankara.shop.',
    featureDetails: [
      {
        title: 'Multi-Category Storefront Navigation',
        description:
          'Dedicated browsing pathways separating Gourmet Chocolates, Pure Desi Ghee, Heritage Spices & Snacks, and Natural Handmade Soaps.',
      },
      {
        title: 'Responsive Product & Cart Experience',
        description:
          'Mobile-first catalog cards and clear product layouts built for comfortable discovery across devices.',
      },
      {
        title: 'Brand Identity & Quality Presentation',
        description:
          'Editorial framing focused on purity, artisanal craftsmanship, and curated gifting appeal.',
      },
    ],
    keyFeatures: [
      'Category showcase for Gourmet Chocolates, Pure Desi Ghee, Natural Soaps, and Traditional Delicacies',
      'Responsive storefront layout tailored for mobile and desktop browsing',
      'Structured product presentation highlighting handcrafted ingredients and offerings',
    ],
    verifiedTechnologies: ['E-commerce Web Platform', 'Responsive Storefront UI'],
    galleryItems: [
      {
        title: 'Tirthankara Brand & Product Banner',
        caption:
          'Tirthankara storefront product presentation featuring spices, handmade soaps, khakhra, and artisanal sweets.',
        viewType: 'primary-image',
      },
      {
        title: 'Category Merchandising Structure',
        caption:
          'Organized product architecture covering Desi Ghee, Gourmet Chocolates, Handcrafted Snacks, and Natural Soaps.',
        viewType: 'interface-preview',
        image: {
          src: '/images/tirthankara-ecommerce-platform-showcase.jpg',
          width: 1376,
          height: 768,
          alt: 'Desktop e-commerce merchandising layout for Tirthankara specialty Indian foods and soaps',
          fit: 'cover',
        },
      },
      {
        title: 'Storefront Catalog & Checkout Flow',
        caption:
          'Responsive shopping grid and checkout progression built for modern e-commerce discovery.',
        viewType: 'mobile-flow',
        image: {
          src: '/images/industry-ecommerce-platform.jpg',
          width: 1376,
          height: 768,
          alt: 'E-commerce product grid, inventory analytics, and smartphone checkout workflow architecture',
          fit: 'cover',
        },
      },
    ],
    outcomesNote:
      'Live storefront operating at tirthankara.shop. Specific conversion or revenue metrics are kept confidential unless explicitly published by the client.',
    hasVerifiedAssetsNote:
      'Tirthankara product showcase graphic linked to the live storefront at tirthankara.shop.',
    visualVariant: 'tirthankara',
  },
  {
    slug: 'bindash-voice',
    title: 'Bindash Voice / Bindas Family Agency',
    category: 'Voice Chat & Party Room Mobile Application',
    client: 'UmaShanker G — Director, Bindas Family Agency',
    industry: 'Voice Social Networking & Party Rooms',
    externalUrl:
      'https://play.google.com/store/apps/details?id=com.bchatagency.live&hl=en_IN',
    externalUrlLabel: 'View on Google Play',
    linkType: 'google-play',
    shortSummary:
      'A voice-based social and party room mobile application designed for multi-participant audio rooms and community engagement.',
    overview:
      'Bindash Voice (associated with Bindas Family Agency, directed by UmaShanker G) is a voice-centric social and party room mobile application listed on Google Play (com.bchatagency.live), bringing communities together inside interactive multi-seat audio party rooms.',
    heroImage: {
      src: '/assets/aistudio/image_cb0cfe4c.png',
      width: 550,
      height: 608,
      alt: 'B-Chat / Bindash Voice official mobile application icon for voice chat and party rooms',
      isIllustrativeMockup: false,
      fit: 'contain',
    },
    requirements: [
      'Create a dedicated voice-first party room interface distinct from video-centric live streaming apps',
      'Support multi-participant audio seat grids, mic state visibility, and community agency participation',
      'Package a production Android build for Google Play distribution (com.bchatagency.live)',
    ],
    objectives: [
      'Build an intuitive mobile interface centered on live group voice chat rooms and social interaction',
      'Provide clear seat controls, room discovery, and community engagement flows on Android',
    ],
    challengesList: [
      'Visualizing active speakers, muted seats, and multi-participant audio rooms cleanly inside compact mobile screens.',
      'Differentiating an audio-first party room interaction model clearly from camera-first video streaming platforms.',
    ],
    challengesNote:
      'Proprietary audio routing and agency operational specifics are kept confidential.',
    solutionApproach: [
      'Designed an interactive speaker seat grid with clear microphone status rings, room title headers, and bottom audio room action controls.',
      'Delivered Android release builds supporting Bindas Family Agency community rooms under com.bchatagency.live.',
    ],
    solutionDelivered:
      'Delivered the Bindash Voice mobile application (com.bchatagency.live) focused on audio party rooms and community participation, completely distinct in visual identity and workflow from Beego Live.',
    featureDetails: [
      {
        title: 'Multi-Seat Voice Party Rooms',
        description:
          'Structured circular seat layout displaying hosts, active speakers, and open listener slots.',
      },
      {
        title: 'Audio-First Room Controls',
        description:
          'Quick mute/unmute, room invitation, chat, and community reactions tailored for audio conversations.',
      },
      {
        title: 'Community & Agency Alignment',
        description:
          'Built around Bindas Family Agency requirements for active room discovery and group participation.',
      },
    ],
    keyFeatures: [
      'Voice-based social rooms and multi-user party room participation',
      'Community and agency-oriented mobile interaction flows',
      'Published Google Play Store distribution (com.bchatagency.live)',
    ],
    verifiedTechnologies: ['Android Mobile Application', 'Google Play Distribution'],
    galleryItems: [
      {
        title: 'B-Chat / Bindash Voice App Identity',
        caption:
          'Official B-Chat application icon associated with the Bindash Voice / Bindas Family Agency release on Google Play.',
        viewType: 'primary-image',
      },
      {
        title: 'Multi-Seat Audio Grid',
        caption:
          'Dedicated voice-room hierarchy separating speaker slots, audio indicators, and bottom chat controls.',
        viewType: 'mobile-flow',
        image: {
          src: '/images/bindash-voice-party-room-mobile-app.jpg',
          width: 1376,
          height: 768,
          alt: 'Illustrative voice chat party room speaker grid interface for Bindash Voice',
          fit: 'cover',
        },
      },
      {
        title: 'Social Audio & Party Room Infrastructure',
        caption:
          'Real-time mobile room signaling and Google Play distribution under com.bchatagency.live.',
        viewType: 'architecture-overview',
        image: {
          src: '/images/industry-live-streaming-apps.jpg',
          width: 1376,
          height: 768,
          alt: 'Real-time voice party room and social mobile streaming backend architecture',
          fit: 'cover',
        },
      },
    ],
    outcomesNote:
      'Live on Google Play Store (com.bchatagency.live). No fabricated install numbers or unverified engagement statistics are published.',
    hasVerifiedAssetsNote:
      'Official B-Chat / Bindash Voice app identity artwork linked to com.bchatagency.live on Google Play.',
    visualVariant: 'bindash-voice',
  },
  {
    slug: 'beego-live',
    title: 'Beego Live',
    category: 'Live Streaming Mobile Application',
    association: 'Mrs. Goranti — Beego Live Streaming Mobile App',
    industry: 'Social Entertainment & Live Video Streaming',
    externalUrl:
      'https://play.google.com/store/apps/details?id=com.stackearn.beego.live&hl=en_IN',
    externalUrlLabel: 'View on Google Play',
    linkType: 'google-play',
    shortSummary:
      'A live streaming mobile application published on Google Play under the StackEarn package namespace.',
    overview:
      'Beego Live is a live video streaming mobile application published on the Google Play Store (com.stackearn.beego.live), engineered for hosts to broadcast live video streams while audiences discover rooms and engage in real time on Android.',
    heroImage: {
      src: '/assets/aistudio/image_93978ed1.png',
      width: 1442,
      height: 1156,
      alt: 'BeeGO Live mobile streaming application showcasing live broadcaster video room, audience chat, and Explore creators grid',
      isIllustrativeMockup: false,
      fit: 'contain',
    },
    requirements: [
      'Deliver a mobile live video streaming experience packaged for Android distribution on Google Play',
      'Support real-time broadcaster video stages alongside audience chat and reaction overlays',
      'Keep mobile broadcast controls intuitive for hosts and viewers across Android screen sizes',
    ],
    objectives: [
      'Provide a responsive Android live streaming application accessible directly via Google Play',
      'Enable low-friction room entry between live broadcast discovery and interactive participation',
    ],
    challengesList: [
      'Maintaining readable live chat messages and interactive overlays over live video without obstructing the broadcaster’s stage.',
      'Structuring clean Android store compliance and release packaging under the com.stackearn.beego.live package identifier.',
    ],
    challengesNote:
      'Internal streaming parameters and private operational configurations remain confidential.',
    solutionApproach: [
      'Separated live video broadcast layout zones from translucent bottom chat feeds and reaction layers for unobstructed mobile viewing.',
      'Prepared production Android build packaging and listing configuration for Google Play Store distribution.',
    ],
    solutionDelivered:
      'Engineered and published the Beego Live Android application under com.stackearn.beego.live on Google Play, supporting real-time live video streaming workflows.',
    featureDetails: [
      {
        title: 'Live Video Broadcast Stage',
        description:
          'Dedicated full-screen mobile broadcasting surface tailored for creator-led live video streams.',
      },
      {
        title: 'Real-Time Audience Interaction',
        description:
          'Overlay chat messages and viewer reactions designed cleanly over mobile video playback.',
      },
      {
        title: 'Google Play Production Release',
        description:
          'Published Android application package verified under com.stackearn.beego.live.',
      },
    ],
    keyFeatures: [
      'Live video broadcasting and viewer participation on Android',
      'Real-time mobile session interaction',
      'Published Google Play Store distribution (com.stackearn.beego.live)',
    ],
    verifiedTechnologies: ['Android Mobile Application', 'Google Play Distribution'],
    galleryItems: [
      {
        title: 'BeeGO Live App Visual',
        caption:
          'BeeGO Live mobile presentation featuring live broadcast viewing, interactive chat, and creator discovery.',
        viewType: 'primary-image',
      },
      {
        title: 'Broadcaster & Viewer Flow',
        caption:
          'Distinct presenter controls paired with lightweight audience chat and live participation tools.',
        viewType: 'mobile-flow',
        image: {
          src: '/images/beego-live-streaming-mobile-app.jpg',
          width: 1376,
          height: 768,
          alt: 'Illustrative Beego Live broadcaster stage and audience chat mobile layout',
          fit: 'cover',
        },
      },
      {
        title: 'Real-Time Streaming Architecture',
        caption:
          'Android distribution package verified at com.stackearn.beego.live on Google Play.',
        viewType: 'architecture-overview',
        image: {
          src: '/images/industry-live-streaming-apps.jpg',
          width: 1376,
          height: 768,
          alt: 'Mobile live video broadcasting and interactive room cloud architecture',
          fit: 'cover',
        },
      },
    ],
    outcomesNote:
      'Published and accessible on Google Play Store (com.stackearn.beego.live). Download counts and engagement metrics are not fabricated.',
    hasVerifiedAssetsNote:
      'BeeGO Live promotional visual linked to the published Android package com.stackearn.beego.live on Google Play.',
    visualVariant: 'beego-live',
  },
  {
    slug: 'jeeva-estates',
    title: 'Jeeva Estates',
    category: 'Real Estate Website',
    industry: 'Real Estate & Digital Property Services',
    externalUrl: 'https://jivaestates.vercel.app/',
    externalUrlLabel: 'Visit Live Website (jivaestates.vercel.app)',
    linkType: 'website',
    shortSummary:
      'A real estate website designed to present property-related information and digital business services.',
    overview:
      'Jeeva Estates (jivaestates.vercel.app) is a dedicated real estate website crafted to communicate property-related information, advisory services, and digital property insights with clear, accessible navigation across devices.',
    heroImage: {
      src: '/assets/aistudio/image_91b733f9.png',
      width: 2896,
      height: 1304,
      alt: 'Jiva Estates live website hero banner featuring luxury residential architecture, View Properties CTA, and Contact Us button',
      isIllustrativeMockup: false,
      fit: 'contain',
    },
    requirements: [
      'Provide a structured digital website for presenting property details and real estate advisory services',
      'Ensure readable typography, smooth section transitions, and fast browsing on mobile and desktop',
    ],
    objectives: [
      'Establish a clean online storefront for Jeeva Estates real estate information and service enquiries',
      'Deliver reliable web performance using modern cloud hosting',
    ],
    challengesList: [
      'Distinguishing Jeeva Estates’ service-oriented property presentation clearly while keeping navigation simple for first-time visitors.',
      'Maintaining fast page load speed and clean responsive alignment across mobile viewports.',
    ],
    challengesNote:
      'Internal client specifications remain private.',
    solutionApproach: [
      'Structured clear property overview modules, advisory service blocks, and mobile-responsive section layouts.',
      'Deployed production web builds to Vercel at jivaestates.vercel.app.',
    ],
    solutionDelivered:
      'Designed and launched the Jeeva Estates web platform on Vercel with organized property presentation and clear service communication.',
    featureDetails: [
      {
        title: 'Structured Property Information',
        description:
          'Organized layout sections presenting property offerings and real estate services with minimal clutter.',
      },
      {
        title: 'Mobile-First Accessibility',
        description:
          'Responsive grids and clear calls to action optimized for smartphone and desktop visitors.',
      },
      {
        title: 'Vercel Edge Deployment',
        description:
          'Hosted on Vercel cloud infrastructure at jivaestates.vercel.app.',
      },
    ],
    keyFeatures: [
      'Structured property information and real estate service presentation',
      'Mobile-responsive web design',
      'Cloud deployment via Vercel',
    ],
    verifiedTechnologies: ['Web Application', 'Responsive Frontend', 'Vercel Hosting'],
    galleryItems: [
      {
        title: 'Jiva Estates Live Hero Banner',
        caption:
          'Live Jiva Estates hero interface showcasing residential, commercial, and land investment positioning.',
        viewType: 'primary-image',
      },
      {
        title: 'Property Discovery & CRM Portal',
        caption:
          'Custom architectural web preview tailored for Jeeva Estates property information and buyer enquiries.',
        viewType: 'interface-preview',
        image: {
          src: '/images/industry-real-estate-software.jpg',
          width: 1376,
          height: 768,
          alt: 'Real estate property discovery portal and buyer enquiry pipeline interface',
          fit: 'cover',
        },
      },
      {
        title: 'Live Deployment Overview',
        caption:
          'Accessible at jivaestates.vercel.app on Vercel cloud hosting.',
        viewType: 'architecture-overview',
      },
    ],
    outcomesNote:
      'Deployed at jivaestates.vercel.app. No unverified business metrics or traffic figures are invented.',
    hasVerifiedAssetsNote:
      'Live Jiva Estates website screenshot linked to jivaestates.vercel.app.',
    visualVariant: 'jeeva-estates',
  },
  {
    slug: 'rihanta-estates',
    title: 'Rihanta Estates',
    category: 'Real Estate Website',
    client: 'Pawan Jain — Director, Rihanta Estates',
    industry: 'Real Estate & Property Discovery',
    externalUrl: 'https://rihanta-estates.vercel.app/',
    externalUrlLabel: 'Visit Live Website (rihanta-estates.vercel.app)',
    linkType: 'website',
    shortSummary:
      'A real estate digital platform for property discovery and business presentation.',
    overview:
      'Rihanta Estates is a modern real estate web platform built for Director Pawan Jain to present residential and commercial property offerings, establish trustworthy online credibility, and simplify buyer discovery across devices.',
    heroImage: {
      src: '/assets/aistudio/image_e8663e9e.png',
      width: 3016,
      height: 1206,
      alt: 'Rihanta Estates live website hero banner featuring the Rihanta Estates entrance gate, Jaipur residential plots messaging, and Call Now / Enquire Now buttons',
      isIllustrativeMockup: false,
      fit: 'contain',
    },
    requirements: [
      'Present Rihanta Estates’ real estate portfolio with clear architectural hierarchy and trust',
      'Give prospective property buyers fast discovery tools across smartphones and desktop screens',
      'Establish direct business contact channels for property enquiries and site consultations',
    ],
    objectives: [
      'Create a responsive digital real estate presence deployed on modern cloud hosting',
      'Highlight property discovery details and corporate positioning clearly for buyers',
    ],
    challengesList: [
      'Presenting high-impact architectural property visuals alongside clean search and enquiry details without cluttering mobile screens.',
      'Structuring clear buyer navigation for prospective property seekers researching offerings online.',
    ],
    challengesNote:
      'No unverified technical blockers or confidential client records are disclosed.',
    solutionApproach: [
      'Built a clean property-focused web interface featuring structured listing sections, responsive grid layouts, and clear business presentation.',
      'Configured fast edge deployment via Vercel at rihanta-estates.vercel.app.',
    ],
    solutionDelivered:
      'Built and deployed the Rihanta Estates real estate web platform on Vercel, organizing property presentation and business contact channels in a responsive web interface.',
    featureDetails: [
      {
        title: 'Property Discovery Layout',
        description:
          'Clean presentation cards designed to help prospective buyers review property highlights quickly.',
      },
      {
        title: 'Responsive Cross-Device Experience',
        description:
          'Adaptive typography and grid structure usable comfortably on both mobile phones and desktop monitors.',
      },
      {
        title: 'Cloud Edge Hosting',
        description:
          'Hosted on Vercel infrastructure for rapid initial page delivery.',
      },
    ],
    keyFeatures: [
      'Property discovery and real estate business presentation',
      'Responsive layout tailored for desktop and mobile property seekers',
      'Deployed on Vercel edge hosting',
    ],
    verifiedTechnologies: ['Web Application', 'Responsive Frontend', 'Vercel Hosting'],
    galleryItems: [
      {
        title: 'Rihanta Estates Live Website Banner',
        caption:
          'Live Rihanta Estates hero showcase highlighting residential and investment plot options in Jaipur.',
        viewType: 'primary-image',
      },
      {
        title: 'Buyer Discovery Experience',
        caption:
          'Structured property information hierarchy tailored for mobile and desktop real estate shoppers.',
        viewType: 'interface-preview',
        image: {
          src: '/images/rihanta-estates-real-estate-website.jpg',
          width: 1376,
          height: 768,
          alt: 'Desktop property showcase mockup for Rihanta Estates residential and investment listings',
          fit: 'cover',
        },
      },
      {
        title: 'Real Estate Lead & Portal Ecosystem',
        caption:
          'Live web presence accessible at rihanta-estates.vercel.app.',
        viewType: 'architecture-overview',
        image: {
          src: '/images/industry-real-estate-software.jpg',
          width: 1376,
          height: 768,
          alt: 'Real estate listing map, property enquiry management, and agent portal system',
          fit: 'cover',
        },
      },
    ],
    outcomesNote:
      'Live web deployment at rihanta-estates.vercel.app. Sales volume and lead conversion figures are not fabricated.',
    hasVerifiedAssetsNote:
      'Live Rihanta Estates website banner linked to rihanta-estates.vercel.app.',
    visualVariant: 'rihanta-estates',
  },
  {
    slug: 'property-visitor-management',
    title: 'Property & Visitor Management App',
    category: 'Mobile Application / Property Management',
    industry: 'Property Operations & Visitor Workflows',
    linkType: 'none',
    shortSummary:
      'A mobile application for property and visitor management workflows.',
    overview:
      'A mobile application and companion operational workflow architecture focused on simplifying property oversight, entry verification, and visitor registration for residential or commercial premises.',
    heroImage: {
      src: '/images/property-visitor-management-showcase.jpg',
      width: 1376,
      height: 768,
      alt: 'Property and Visitor Management mobile pass verification app and desktop unit directory dashboard',
      isIllustrativeMockup: true,
      fit: 'cover',
    },
    requirements: [
      'Organize property unit oversight and visitor check-in workflows in a clear mobile-first format',
      'Provide straightforward interfaces for on-site property staff and gate/reception personnel',
    ],
    objectives: [
      'Replace manual paper visitor registers with structured mobile entry and approval screens',
      'Keep administrative property tracking organized and distraction-free',
    ],
    challengesList: [
      'Balancing speed for daily gate check-ins with accurate property/unit association logs.',
      'Keeping deployment details, client names, and unverified metrics strictly unpublished pending formal authorization.',
    ],
    challengesNote:
      'Project client identity, deployment status, and usage metrics are intentionally omitted as they are not publicly verified.',
    solutionApproach: [
      'Mapped core property unit records alongside quick visitor pass registration and entry-log screens in a neutral mobile workflow architecture.',
      'Prioritized clean contrast and intuitive operational states for day-to-day property staff.',
    ],
    solutionDelivered:
      'Structured mobile application workflow covering property management oversight and visitor entry screens. Deployment status, client identity, and usage metrics remain unpublished pending verification.',
    featureDetails: [
      {
        title: 'Visitor Registration Workflow',
        description:
          'Structured entry logging architecture designed to keep reception and gate workflows organized.',
      },
      {
        title: 'Property Unit Oversight',
        description:
          'Clear grouping of property spaces and visitor context inside a mobile-ready interface.',
      },
    ],
    keyFeatures: [
      'Property & visitor workflow structure (conceptual / internal scope)',
      'Mobile-first navigation layout',
    ],
    verifiedTechnologies: ['Mobile Application Architecture'],
    galleryItems: [
      {
        title: 'Visitor Pass & Unit Directory UI',
        caption:
          'Illustrative architectural presentation combining mobile visitor pass scanning with unit directory oversight.',
        viewType: 'primary-image',
      },
      {
        title: 'Real Estate & Operations Portal Alignment',
        caption:
          'Property oversight workflows engineered without fabricated client identities or unverified figures.',
        viewType: 'interface-preview',
        image: {
          src: '/images/industry-real-estate-software.jpg',
          width: 1376,
          height: 768,
          alt: 'Property management operations dashboard and unit status directory',
          fit: 'cover',
        },
      },
      {
        title: 'Mobile Visitor Registration Flow',
        caption:
          'Handheld workflow diagram highlighting structured check-in steps without fabricated client data.',
        viewType: 'mobile-flow',
      },
    ],
    outcomesNote:
      'Pending authorization for public deployment metrics, client details, screenshots, and verified production figures.',
    hasVerifiedAssetsNote:
      'Illustrative architectural visualization representing property and visitor workflows; client details remain unpublished pending approval.',
    visualVariant: 'property-visitor',
  },
];

export interface ClientPartnerCard {
  name: string;
  designation: string;
  industryOrProject: string;
  initials: string;
  projectSlug: string;
  externalUrl?: string;
  reviewStatus: 'draft_pending_approval';
  draftBadge: string;
  testimonialDraft: string;
}

export const CLIENT_PARTNERS: ClientPartnerCard[] = [
  {
    name: 'Pawan Jain',
    designation: 'Director, Rihanta Estates',
    industryOrProject: 'Real Estate Digital Platform',
    initials: 'PJ',
    projectSlug: 'rihanta-estates',
    externalUrl: 'https://rihanta-estates.vercel.app/',
    reviewStatus: 'draft_pending_approval',
    draftBadge: 'Proposed Draft · Pending Client Approval',
    testimonialDraft:
      'Working with StackEarn IT Solutions on the Rihanta Estates web platform helped us translate our real estate vision into a clean, dependable online presence. Their team understood how property buyers explore listings, coordinated smoothly at every stage, and delivered a website that presents our offerings clearly to customers.',
  },
  {
    name: 'Mrs. Ruby Jain',
    designation: 'Director, Tirthankara',
    industryOrProject: 'Food Industry & Quality Excellence · Tirthankara E-commerce',
    initials: 'RJ',
    projectSlug: 'tirthankara',
    externalUrl: 'https://tirthankara.shop/',
    reviewStatus: 'draft_pending_approval',
    draftBadge: 'Proposed Draft · Pending Client Approval',
    testimonialDraft:
      'For Tirthankara, presenting our handcrafted gourmet delicacies, chocolates, pure desi ghee, and natural soaps online required care and clarity. StackEarn created a customer-friendly e-commerce storefront that reflects our brand identity and makes browsing our product categories simple for shoppers.',
  },
  {
    name: 'UmaShanker G',
    designation: 'Director, Bindas Family Agency',
    industryOrProject: 'Bindash Voice Party Room Mobile Application',
    initials: 'UG',
    projectSlug: 'bindash-voice',
    externalUrl:
      'https://play.google.com/store/apps/details?id=com.bchatagency.live&hl=en_IN',
    reviewStatus: 'draft_pending_approval',
    draftBadge: 'Proposed Draft · Pending Client Approval',
    testimonialDraft:
      'Developing Bindash Voice required a mobile experience built specifically around live voice chat rooms and active community engagement. StackEarn worked closely with our agency requirements from planning through implementation to bring our party room mobile application onto Google Play.',
  },
  {
    name: 'Mrs. Goranti',
    designation: 'Partner — Beego Live',
    industryOrProject: 'Beego Live Streaming Mobile Application',
    initials: 'MG',
    projectSlug: 'beego-live',
    externalUrl:
      'https://play.google.com/store/apps/details?id=com.stackearn.beego.live&hl=en_IN',
    reviewStatus: 'draft_pending_approval',
    draftBadge: 'Proposed Draft · Pending Client Approval',
    testimonialDraft:
      'Collaborating on the Beego Live streaming mobile application kept user experience and real-time streaming flows at the forefront. StackEarn aligned well with our streaming product goals and supported the mobile engineering effort needed to launch on Android.',
  },
];

export const WHY_CHOOSE_PILLARS = [
  {
    title: 'Dedicated Engineering Team',
    description:
      'Web, mobile, backend, and UI/UX specialists aligned around clean, maintainable product code.',
    iconName: 'Users' as const,
  },
  {
    title: 'Scalable Architecture',
    description:
      'Structured databases, responsive frontends, and reliable cloud deployments built to grow with your business.',
    iconName: 'Layers' as const,
  },
  {
    title: 'User-Focused Design',
    description:
      'Clear navigation, accessible contrast, and device-tested layouts designed for real customers.',
    iconName: 'Compass' as const,
  },
  {
    title: 'Transparent Partnership',
    description:
      'Direct communication with our Jaipur engineering team from discovery through launch and support.',
    iconName: 'Handshake' as const,
  },
];

export interface TechCategory {
  id: string;
  label: string;
  description: string;
  items: { name: string; role: string }[];
}

export const TECH_STACK_CATEGORIES: TechCategory[] = [
  {
    id: 'frontend',
    label: 'Frontend & Web',
    description:
      'Modern web frameworks and responsive styling architectures for fast, SEO-ready digital platforms.',
    items: [
      { name: 'Next.js', role: 'App Router & Server Rendering' },
      { name: 'React', role: 'Component UI Engineering' },
      { name: 'TypeScript', role: 'Strict Type Safety' },
      { name: 'Tailwind CSS', role: 'Responsive Design Systems' },
      { name: 'HTML5 / CSS3', role: 'Semantic Accessible Markup' },
      { name: 'REST & JSON', role: 'Structured API Consumption' },
    ],
  },
  {
    id: 'mobile',
    label: 'Mobile Apps',
    description:
      'Cross-platform and Android mobile engineering for consumer utilities, streaming, voice rooms, and business apps.',
    items: [
      { name: 'Flutter & Dart', role: 'Cross-Platform Mobile UI' },
      { name: 'React Native', role: 'iOS & Android Apps' },
      { name: 'Android SDK', role: 'Google Play Releases' },
      { name: 'Real-Time Media', role: 'Live Video & Voice Rooms' },
      { name: 'Push & Deep Links', role: 'Mobile Engagement Flows' },
      { name: 'App Store & Play Prep', role: 'Release Packaging' },
    ],
  },
  {
    id: 'backend',
    label: 'Backend & AI APIs',
    description:
      'Reliable APIs, authentication boundaries, AI automation workflows, and real-time socket communication.',
    items: [
      { name: 'Node.js', role: 'Application APIs & Workers' },
      { name: 'Express / Next API', role: 'Validated Route Handlers' },
      { name: 'AI APIs', role: 'Grounded Assistant & Automation' },
      { name: 'WebSockets', role: 'Real-Time Rooms & Chat' },
      { name: 'CRM Workflows', role: 'Lead & Permission Systems' },
      { name: 'Server Validation', role: 'Anti-Spam & Input Guards' },
    ],
  },
  {
    id: 'cloud',
    label: 'Cloud, Data & Growth',
    description:
      'Structured databases, AWS & Vercel cloud hosting, technical SEO, and campaign analytics.',
    items: [
      { name: 'PostgreSQL / SQL', role: 'Relational Business Data' },
      { name: 'MongoDB / Firebase', role: 'Flexible App Data' },
      { name: 'AWS & Vercel Cloud', role: 'Production Web Hosting' },
      { name: 'Technical SEO', role: 'Sitemaps & Schema.org' },
      { name: 'Meta Ads Manager', role: 'Social Lead Campaigns' },
      { name: 'Analytics Setup', role: 'Conversion Tracking' },
    ],
  },
];

export const DEVELOPMENT_PROCESS = [
  {
    step: '01',
    title: 'Discovery & Requirements',
    detail:
      'We clarify your business objectives, target users, required features, and technical constraints.',
  },
  {
    step: '02',
    title: 'UI/UX & Information Design',
    detail:
      'Structured page layouts, responsive views, and clear navigation flows before engineering begins.',
  },
  {
    step: '03',
    title: 'Full-Stack Engineering',
    detail:
      'Modular frontend, mobile, and backend development with clean TypeScript and API validation.',
  },
  {
    step: '04',
    title: 'Cross-Device & SEO QA',
    detail:
      'Responsive testing across desktop, tablet, and mobile viewports plus technical SEO verification.',
  },
  {
    step: '05',
    title: 'Production Deployment',
    detail:
      'Publishing to web cloud hosting or Google Play / App Store with secure environment configuration.',
  },
  {
    step: '06',
    title: 'Support & Growth',
    detail:
      'Post-launch maintenance, feature enhancements, SEO optimization, and Meta Ads alignment.',
  },
];

export const INDUSTRIES_SERVED = [
  {
    name: 'E-Commerce & Food / Lifestyle',
    summary:
      'Branded online shopping platforms like Tirthankara showcasing gourmet foods, natural products, and streamlined checkout.',
  },
  {
    name: 'Real Estate & Property',
    summary:
      'Property discovery websites like Rihanta Estates and Jeeva Estates alongside property and visitor workflows.',
  },
  {
    name: 'Live Streaming & Social Voice',
    summary:
      'Interactive mobile entertainment applications including live video streaming (Beego Live) and voice party rooms (Bindash Voice).',
  },
  {
    name: 'CRM & Business Automation',
    summary:
      'Custom internal portals, lead management pipelines, and role-based dashboards tailored to growing teams.',
  },
  {
    name: 'Service Enterprises & Startups',
    summary:
      'Corporate websites, custom web portals, technical SEO, and Meta Ads lead-generation funnels.',
  },
  {
    name: 'Cloud & Digital Transformation',
    summary:
      'Modernizing legacy spreadsheets and static sites into scalable, maintainable cloud platforms.',
  },
];

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  subsections?: { subheading: string; paragraphs: string[] }[];
}

export type BlogVisualVariant =
  | 'website-seo'
  | 'flutter-mobile'
  | 'crm-automation'
  | 'ai-software'
  | 'tirthankara'
  | 'beego-live'
  | 'bindash-voice'
  | 'rihanta-estates'
  | 'jeeva-estates'
  | 'property-visitor'
  | 'seo-meta-ads';

export interface BlogArticle {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  category:
    | 'Website & SEO'
    | 'Mobile & Flutter'
    | 'Software & CRM'
    | 'Project Spotlights';
  author: string;
  authorRole: string;
  publishedAt: string;
  updatedAt: string;
  featured?: boolean;
  excerpt: string;
  relatedProjectSlug?: string;
  relatedServiceSlug: string;
  visualVariant: BlogVisualVariant;
  featuredImage?: {
    src: string;
    width: number;
    height: number;
    alt: string;
    fit?: 'cover' | 'contain';
  };
  sectionImage?: {
    src: string;
    width: number;
    height: number;
    alt: string;
    caption: string;
    fit?: 'cover' | 'contain';
  };
  sections: BlogSection[];
}

const RAW_BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: 'ai-software-solutions-for-business-automation',
    title: 'AI Software Solutions & Business Automation: Practical Workflows for Modern Teams',
    seoTitle: 'AI Software Solutions & Business Automation Guide | StackEarn',
    metaDescription:
      'How businesses pair custom web software, CRM workflows, cloud APIs, and AI-enabled assistance to automate enquiries and operational tasks.',
    category: 'Software & CRM',
    author: 'Bhim Singh Saini',
    authorRole: 'Founder & CEO, StackEarn IT Solutions',
    publishedAt: '2026-12-06',
    updatedAt: '2026-12-11',
    featured: true,
    excerpt:
      'Connecting AI assistants, structured backend APIs, and custom CRM dashboards to reduce repetitive manual triage without sacrificing reliability.',
    relatedServiceSlug: 'custom-software-development',
    visualVariant: 'ai-software',
    featuredImage: {
      src: '/assets/aistudio/image_ca9c1c30.png',
      width: 1672,
      height: 941,
      alt: 'AI software engineering, enterprise automation nodes, CRM analytics, and cloud infrastructure illustration for StackEarn IT Solutions',
      fit: 'cover',
    },
    sectionImage: {
      src: '/images/stackearn-ai-it-solutions-hero.jpg',
      width: 1376,
      height: 768,
      alt: 'Connected cloud workflow orchestration and API architecture diagram',
      caption: 'Server-side AI assistant routing integrated with validated enquiry endpoints and CRM pipelines.',
      fit: 'cover',
    },
    sections: [
      {
        heading: 'Where AI Automation Delivers Practical Business Value',
        paragraphs: [
          'Businesses increasingly want intelligent automation embedded directly into their customer websites, enquiry pipelines, and internal software—not standalone gimmicks disconnected from operations.',
          'When an AI assistant or automated classifier sits behind validated server-side APIs, it can answer visitor questions accurately, guide prospective clients to the right service page, and prepare cleaner requirement briefs before a human consultation.',
        ],
        subsections: [
          {
            subheading: 'Server-Side API Governance & Brand Safety',
            paragraphs: [
              'Every AI capability in a production corporate platform should run through server-controlled endpoints with clear system instructions grounded strictly in verified company facts.',
            ],
          },
        ],
      },
      {
        heading: 'Connecting Web, Mobile, CRM, and Cloud Layers',
        paragraphs: [
          'Reliable automation depends on clean foundational software: relational data schemas, clear user roles, and resilient Next.js or Node.js APIs.',
        ],
        subsections: [
          {
            subheading: 'Start With Clean Process Mapping',
            paragraphs: [
              'Before introducing automation rules, map enquiry sources, staff approvals, and follow-up expectations so technology accelerates real workflows.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'website-development-architecture-for-growing-businesses',
    title: 'Modern Website Development: Speed, Structure, and Technical SEO Foundations',
    seoTitle: 'Modern Website Development & Technical SEO Foundations | StackEarn',
    metaDescription:
      'How Next.js, semantic HTML, structured JSON-LD data, and responsive layouts work together to build high-performing corporate websites.',
    category: 'Website & SEO',
    author: 'StackEarn Editorial Team',
    authorRole: 'StackEarn IT Solutions, Jaipur',
    publishedAt: '2026-12-01',
    updatedAt: '2026-12-11',
    excerpt:
      'Why clean server rendering, semantic headings, mobile responsiveness, and structured Schema.org metadata form the backbone of business websites.',
    relatedServiceSlug: 'website-development',
    visualVariant: 'website-seo',
    featuredImage: {
      src: '/images/rihanta-estates-real-estate-website.jpg',
      width: 1376,
      height: 768,
      alt: 'Responsive Next.js corporate web architecture and semantic frontend structure visual',
      fit: 'cover',
    },
    sectionImage: {
      src: '/images/industry-ecommerce-platform.jpg',
      width: 1376,
      height: 768,
      alt: 'Fast web storefront layout and multi-device UX performance grid',
      caption: 'Clean layout separation across desktop, tablet, and smartphone viewports improves speed and conversion clarity.',
      fit: 'cover',
    },
    sections: [
      {
        heading: 'Why Architecture Matters Before Visual Polish',
        paragraphs: [
          'A corporate website has two primary audiences: prospective customers evaluating your credibility on mobile and desktop screens, and search crawlers indexing what your business actually offers.',
          'Building with Next.js App Router, clean TypeScript components, and semantic HTML landmarks ensures pages render rapidly without shipping unnecessary client-side JavaScript.',
        ],
        subsections: [
          {
            subheading: 'Clean Route Hierarchy and Core Web Vitals',
            paragraphs: [
              'Predictable URLs for services, portfolio case studies, and blog guides improve crawlability while giving visitors clear pathways to request a quote.',
            ],
          },
        ],
      },
      {
        heading: 'Responsive Integrity Across Every Viewport',
        paragraphs: [
          'Visitors routinely inspect company portfolios and request quotes from smartphones as small as 375px wide as well as widescreen 1920px monitors. Fluid grids, legible font sizing, and touch-friendly controls prevent layout breakage and horizontal scrolling.',
        ],
      },
      {
        heading: 'Technical SEO Built Into the Codebase',
        paragraphs: [
          'Unique titles, meta descriptions, canonical links, XML sitemaps, robots.txt rules, and valid Schema.org JSON-LD blocks belong in the core application architecture rather than being bolted on as an afterthought.',
        ],
      },
    ],
  },
  {
    slug: 'flutter-and-mobile-app-development-guide',
    title: 'Mobile App & Flutter Development: Planning Reliable Android and iOS Releases',
    seoTitle: 'Mobile App & Flutter Development Guide | StackEarn IT Solutions',
    metaDescription:
      'Key architectural considerations when building Android and cross-platform Flutter mobile applications for consumer and business users.',
    category: 'Mobile & Flutter',
    author: 'StackEarn Editorial Team',
    authorRole: 'StackEarn IT Solutions, Jaipur',
    publishedAt: '2026-11-24',
    updatedAt: '2026-12-11',
    excerpt:
      'Practical guidelines for choosing cross-platform Flutter vs. native Android builds, structuring backend APIs, and preparing Google Play launches.',
    relatedServiceSlug: 'mobile-app-development',
    visualVariant: 'flutter-mobile',
    featuredImage: {
      src: '/images/beego-live-streaming-mobile-app.jpg',
      width: 1376,
      height: 768,
      alt: 'Mobile app and Flutter development UI architecture showing mobile broadcast interface',
      fit: 'cover',
    },
    sectionImage: {
      src: '/images/industry-live-streaming-apps.jpg',
      width: 1376,
      height: 768,
      alt: 'Cross-platform mobile apps communicating with real-time backend APIs and cloud nodes',
      caption: 'Unified mobile frontend workflows paired with resilient cloud APIs for variable mobile networks.',
      fit: 'cover',
    },
    sections: [
      {
        heading: 'Aligning Mobile Stack With Product Goals',
        paragraphs: [
          'Modern mobile engineering balances user interface fluidity with long-term maintenance speed. Frameworks such as Flutter enable teams to deliver consistent, responsive interfaces across devices while keeping core business logic unified.',
        ],
        subsections: [
          {
            subheading: 'When Native Android Packaging Matters',
            paragraphs: [
              'Audio/video room apps and tight hardware interactions benefit from careful Android SDK lifecycle management and device-level testing.',
            ],
          },
        ],
      },
      {
        heading: 'Backend APIs, Media & Real-Time Connectivity',
        paragraphs: [
          'Mobile apps rarely live in isolation. Authentication, media feeds, push notifications, and real-time voice or video rooms depend on cleanly structured backend services and predictable error handling for variable mobile networks.',
        ],
      },
      {
        heading: 'Store Packaging and Ongoing Compatibility',
        paragraphs: [
          'Preparing clean Google Play metadata, signed release bundles, and privacy disclosures early in the sprint cycle streamlines store review and post-launch updates.',
        ],
      },
    ],
  },
  {
    slug: 'custom-software-and-crm-business-automation',
    title: 'Custom Software & CRM Automation: Moving Beyond Manual Spreadsheets',
    seoTitle: 'Custom Software & CRM Business Automation | StackEarn IT Solutions',
    metaDescription:
      'How custom CRM, ERP, and internal workflow software helps teams organize leads, permissions, and operational records.',
    category: 'Software & CRM',
    author: 'Bhim Singh Saini',
    authorRole: 'Founder & CEO, StackEarn IT Solutions',
    publishedAt: '2026-11-18',
    updatedAt: '2026-12-11',
    excerpt:
      'How businesses replace fragmented spreadsheets and manual follow-ups with structured CRM pipelines and custom operational software.',
    relatedServiceSlug: 'crm-erp-development',
    visualVariant: 'crm-automation',
    featuredImage: {
      src: '/images/stackearn-ai-it-solutions-hero.jpg',
      width: 1376,
      height: 768,
      alt: 'Custom CRM dashboard, operational software automation, and analytics system visualization',
      fit: 'cover',
    },
    sectionImage: {
      src: '/images/property-visitor-management-showcase.jpg',
      width: 1376,
      height: 768,
      alt: 'Role-based operational directory dashboard and mobile check-in synchronization',
      caption: 'Centralizing team directories, lead records, and operational check-ins inside structured dashboards.',
      fit: 'cover',
    },
    sections: [
      {
        heading: 'Recognizing When Spreadsheets Slow Teams Down',
        paragraphs: [
          'Early-stage teams often start with shared spreadsheets and messaging threads. As enquiry volume and staff headcount expand, duplicate entries, missed follow-ups, and unclear ownership quickly create friction.',
        ],
        subsections: [
          {
            subheading: 'Centralizing Lead Status & Ownership',
            paragraphs: [
              'A structured CRM pipeline connects website quote enquiries directly to assigned team follow-ups with timestamped audit logs.',
            ],
          },
        ],
      },
      {
        heading: 'Designing Around Real Team Roles',
        paragraphs: [
          'Custom CRM and ERP platforms model your exact sales stages, approval rules, and branch permissions—giving leadership clarity without forcing staff into rigid generic templates.',
        ],
      },
      {
        heading: 'Reliable Data Validation and Security',
        paragraphs: [
          'Enforcing validation on both client forms and backend API routes protects business records and keeps enquiry pipelines clean from day one.',
        ],
      },
    ],
  },
  {
    slug: 'tirthankara-ecommerce-platform',
    title: 'Project Spotlight: Tirthankara Branded E-Commerce Platform',
    seoTitle: 'Tirthankara E-Commerce Platform Case Study | StackEarn IT Solutions',
    metaDescription:
      'Overview of the Tirthankara online shopping platform (tirthankara.shop) for handcrafted gourmet delicacies, chocolates, desi ghee, and natural soaps.',
    category: 'Project Spotlights',
    author: 'StackEarn Editorial Team',
    authorRole: 'StackEarn IT Solutions, Jaipur',
    publishedAt: '2026-11-12',
    updatedAt: '2026-12-11',
    excerpt:
      'Presenting handcrafted gourmet delicacies, artisan chocolates, pure desi ghee, and natural soaps on a unified branded online storefront.',
    relatedProjectSlug: 'tirthankara',
    relatedServiceSlug: 'ecommerce-development',
    visualVariant: 'tirthankara',
    featuredImage: {
      src: '/assets/aistudio/image_c0a8fdac.png',
      width: 1500,
      height: 1016,
      alt: 'Tirthankara storefront banner displaying Jeeravan Masala, Malgapodi Masala, handmade soaps, khakhra, and artisanal sweets',
      fit: 'contain',
    },
    sections: [
      {
        heading: 'Brand & Product Focus',
        paragraphs: [
          'Tirthankara (tirthankara.shop), led by Director Mrs. Ruby Jain, brings handcrafted Indian gourmet delicacies, artisan chocolates, pure desi cow ghee, heritage spices, and natural handmade soaps to online shoppers.',
        ],
        subsections: [
          {
            subheading: 'Balancing Pantry Staples and Artisanal Gifting',
            paragraphs: [
              'Organizing diverse categories under clean storefront navigation helps shoppers discover traditional foods alongside natural personal care products.',
            ],
          },
        ],
      },
      {
        heading: 'Storefront Experience & Category Structure',
        paragraphs: [
          'An artisanal food and lifestyle catalog requires clear category organization, clean product imagery, and straightforward navigation so shoppers can browse food staples alongside natural bath and gifting items effortlessly.',
        ],
      },
    ],
  },
  {
    slug: 'beego-live-streaming-app',
    title: 'Project Spotlight: Beego Live Streaming Mobile Application',
    seoTitle: 'Beego Live Streaming Mobile App Overview | StackEarn IT Solutions',
    metaDescription:
      'Case overview of the Beego Live streaming Android mobile application published on Google Play.',
    category: 'Project Spotlights',
    author: 'StackEarn Editorial Team',
    authorRole: 'StackEarn IT Solutions, Jaipur',
    publishedAt: '2026-11-05',
    updatedAt: '2026-12-11',
    excerpt:
      'Exploring mobile live video broadcasting workflows and Android Google Play delivery for the Beego Live application.',
    relatedProjectSlug: 'beego-live',
    relatedServiceSlug: 'mobile-app-development',
    visualVariant: 'beego-live',
    featuredImage: {
      src: '/assets/aistudio/image_93978ed1.png',
      width: 1442,
      height: 1156,
      alt: 'BeeGO Live mobile streaming application showing live broadcast video and Explore creators view',
      fit: 'contain',
    },
    sections: [
      {
        heading: 'Live Video Streaming on Mobile',
        paragraphs: [
          'Live streaming mobile applications demand responsive room entry, real-time audience participation, and reliable Android device compatibility.',
        ],
        subsections: [
          {
            subheading: 'Unobstructed Stage & Live Chat Layering',
            paragraphs: [
              'Balancing presenter video frames with live chat streams and reaction animations keeps mobile broadcasts lively and readable.',
            ],
          },
        ],
      },
      {
        heading: 'Google Play Distribution',
        paragraphs: [
          'Beego Live is published on the Google Play Store (com.stackearn.beego.live) to give mobile audiences direct access to live video streaming rooms.',
        ],
      },
    ],
  },
  {
    slug: 'bindash-voice-party-room-app',
    title: 'Project Spotlight: Bindash Voice Chat & Party Room Mobile Application',
    seoTitle: 'Bindash Voice Party Room Mobile App Overview | StackEarn IT Solutions',
    metaDescription:
      'Overview of Bindash Voice / Bindas Family Agency voice-based social and party room Android application.',
    category: 'Project Spotlights',
    author: 'StackEarn Editorial Team',
    authorRole: 'StackEarn IT Solutions, Jaipur',
    publishedAt: '2026-10-28',
    updatedAt: '2026-12-11',
    excerpt:
      'How voice-first social party rooms differ from video streaming apps in layout, community interaction, and Android experience.',
    relatedProjectSlug: 'bindash-voice',
    relatedServiceSlug: 'mobile-app-development',
    visualVariant: 'bindash-voice',
    featuredImage: {
      src: '/assets/aistudio/image_cb0cfe4c.png',
      width: 550,
      height: 608,
      alt: 'B-Chat / Bindash Voice official mobile application icon for voice chat party rooms',
      fit: 'contain',
    },
    sections: [
      {
        heading: 'Voice-First Social Rooms',
        paragraphs: [
          'Associated with Bindas Family Agency (Director UmaShanker G), Bindash Voice centers on audio-based social rooms and group party room interaction on mobile devices.',
        ],
        subsections: [
          {
            subheading: 'Speaker Seat Grids & Audio Presence',
            paragraphs: [
              'Unlike full-screen camera streaming, social audio rooms rely on speaker seat grids, subtle speaking indicators, and accessible microphone controls.',
            ],
          },
        ],
      },
      {
        heading: 'Distinct Mobile Experience',
        paragraphs: [
          'Published on Google Play (com.bchatagency.live), the platform organizes multi-participant voice rooms separately from video-centric streaming apps.',
        ],
      },
    ],
  },
  {
    slug: 'rihanta-estates-website',
    title: 'Project Spotlight: Rihanta Estates Real Estate Digital Platform',
    seoTitle: 'Rihanta Estates Real Estate Website Case Overview | StackEarn',
    metaDescription:
      'Overview of the Rihanta Estates real estate digital platform for property discovery and business presentation.',
    category: 'Project Spotlights',
    author: 'StackEarn Editorial Team',
    authorRole: 'StackEarn IT Solutions, Jaipur',
    publishedAt: '2026-10-20',
    updatedAt: '2026-12-11',
    excerpt:
      'Designing a clean real estate web presence for property discovery and client trust for Rihanta Estates.',
    relatedProjectSlug: 'rihanta-estates',
    relatedServiceSlug: 'website-development',
    visualVariant: 'rihanta-estates',
    featuredImage: {
      src: '/assets/aistudio/image_e8663e9e.png',
      width: 3016,
      height: 1206,
      alt: 'Rihanta Estates live website hero showing entrance gate and residential property positioning in Jaipur',
      fit: 'contain',
    },
    sections: [
      {
        heading: 'Digital Property Presentation',
        paragraphs: [
          'Directed by Pawan Jain, Rihanta Estates uses a dedicated digital platform (rihanta-estates.vercel.app) to present real estate opportunities and make property discovery straightforward for buyers.',
        ],
        subsections: [
          {
            subheading: 'Visual Trust for High-Consideration Decisions',
            paragraphs: [
              'Property decisions rely on clarity—clean typography, crisp architectural sections, and reachable contact channels establish immediate confidence.',
            ],
          },
        ],
      },
      {
        heading: 'Responsive Accessibility & Enquiry Flow',
        paragraphs: [
          'Prospective property buyers frequently research listings from mobile devices, making clean visual hierarchy and direct enquiry paths essential for real estate websites.',
        ],
      },
    ],
  },
  {
    slug: 'jeeva-estates-website',
    title: 'Project Spotlight: Jeeva Estates Real Estate Web Platform',
    seoTitle: 'Jeeva Estates Real Estate Website Overview | StackEarn IT Solutions',
    metaDescription:
      'Overview of the Jeeva Estates website presenting property information and digital real estate business services.',
    category: 'Project Spotlights',
    author: 'StackEarn Editorial Team',
    authorRole: 'StackEarn IT Solutions, Jaipur',
    publishedAt: '2026-10-14',
    updatedAt: '2026-12-11',
    excerpt:
      'Structuring real estate service presentation and property discovery online for Jeeva Estates.',
    relatedProjectSlug: 'jeeva-estates',
    relatedServiceSlug: 'website-development',
    visualVariant: 'jeeva-estates',
    featuredImage: {
      src: '/assets/aistudio/image_91b733f9.png',
      width: 2896,
      height: 1304,
      alt: 'Jiva Estates live website hero featuring luxury residential architecture and property calls to action',
      fit: 'contain',
    },
    sections: [
      {
        heading: 'Clarity in Real Estate Service Presentation',
        paragraphs: [
          'Jeeva Estates (jivaestates.vercel.app) presents property-related information and digital real estate business services in a clean, cloud-hosted web interface.',
        ],
        subsections: [
          {
            subheading: 'Separating Property Info & Advisory Flows',
            paragraphs: [
              'Structured service summaries help visitors move seamlessly from reviewing real estate information to initiating a direct discussion.',
            ],
          },
        ],
      },
      {
        heading: 'Fast Cloud Delivery',
        paragraphs: [
          'Hosting on modern edge infrastructure helps ensure consistent responsiveness across desktop and smartphone browsers.',
        ],
      },
    ],
  },
  {
    slug: 'property-visitor-management-app',
    title: 'Project Spotlight: Property & Visitor Management Mobile Workflow',
    seoTitle: 'Property & Visitor Management App Overview | StackEarn IT Solutions',
    metaDescription:
      'Architectural overview of mobile property and visitor management workflows.',
    category: 'Project Spotlights',
    author: 'StackEarn Editorial Team',
    authorRole: 'StackEarn IT Solutions, Jaipur',
    publishedAt: '2026-10-08',
    updatedAt: '2026-12-11',
    excerpt:
      'Designing structured mobile screens for property oversight and visitor entry logging.',
    relatedProjectSlug: 'property-visitor-management',
    relatedServiceSlug: 'mobile-app-development',
    visualVariant: 'property-visitor',
    featuredImage: {
      src: '/images/property-visitor-management-showcase.jpg',
      width: 1376,
      height: 768,
      alt: 'Property and Visitor Management mobile pass app and security desk unit directory dashboard',
      fit: 'cover',
    },
    sectionImage: {
      src: '/images/industry-real-estate-software.jpg',
      width: 1376,
      height: 768,
      alt: 'Property portfolio portal and visitor operations directory overview',
      caption: 'Structured property space directories paired with visitor check-in workflows.',
      fit: 'cover',
    },
    sections: [
      {
        heading: 'Digitizing Property & Visitor Check-Ins',
        paragraphs: [
          'Mobile property and visitor management workflows focus on replacing paper entry logs with clear, structured mobile actions for on-site teams.',
        ],
        subsections: [
          {
            subheading: 'Streamlined Entry & Oversight Screens',
            paragraphs: [
              'Grouping property spaces and visitor entries clearly cuts down reception bottlenecks without overwhelming staff.',
            ],
          },
        ],
      },
      {
        heading: 'Scope & Verification Transparency',
        paragraphs: [
          'Detailed client deployment status, usage metrics, and specific feature breakdowns are intentionally omitted where public verification is pending.',
        ],
      },
    ],
  },
  {
    slug: 'seo-digital-transformation-and-meta-ads-strategy',
    title: 'Digital Transformation: Aligning Technical SEO, Websites, and Meta Ads',
    seoTitle: 'Digital Transformation, SEO & Meta Ads Strategy | StackEarn',
    metaDescription:
      'How combining clean websites, local and technical SEO, and structured Meta Ads campaigns creates dependable inbound lead pipelines.',
    category: 'Website & SEO',
    author: 'StackEarn Editorial Team',
    authorRole: 'StackEarn IT Solutions, Jaipur',
    publishedAt: '2026-10-01',
    updatedAt: '2026-12-11',
    excerpt:
      'Connecting search-optimized websites, Meta Ads landing pages, and validated CRM enquiry pipelines into a cohesive growth system.',
    relatedServiceSlug: 'seo-digital-marketing',
    visualVariant: 'seo-meta-ads',
    featuredImage: {
      src: '/images/industry-ecommerce-platform.jpg',
      width: 1376,
      height: 768,
      alt: 'Digital growth analytics, landing page conversion architecture, and campaign metrics dashboard',
      fit: 'cover',
    },
    sections: [
      {
        heading: 'Why Isolated Campaigns Underperform',
        paragraphs: [
          'Running Meta Ads or search campaigns toward slow, unclear landing pages wastes budget. When website speed, messaging clarity, and CRM lead capture work together, every click has a clear path.',
        ],
        subsections: [
          {
            subheading: 'Landing Page Speed Meets Ad Intent',
            paragraphs: [
              'Aligning campaign creative with dedicated service landing pages improves visitor trust and enquiry quality.',
            ],
          },
        ],
      },
      {
        heading: 'Combining Local SEO and Structured Data',
        paragraphs: [
          'Accurate business address details, clean service pages, and Schema.org structured data establish consistent search visibility alongside targeted social advertising.',
        ],
      },
    ],
  },
  {
    slug: 'healthcare-clinic-management-and-appointment-systems',
    title: 'Healthcare Software Engineering: Clinic Websites, Appointment Systems & Patient Apps',
    seoTitle: 'Healthcare Software & Clinic Appointment Platforms | StackEarn',
    metaDescription:
      'How clinics and medical practices modernize appointment booking, doctor directories, patient mobile apps, and internal operational dashboards.',
    category: 'Software & CRM',
    author: 'StackEarn Editorial Team',
    authorRole: 'StackEarn IT Solutions, Jaipur',
    publishedAt: '2026-12-09',
    updatedAt: '2026-12-11',
    excerpt:
      'Structuring patient-friendly healthcare websites, appointment scheduling tools, and role-based clinic portals without bloated complexity.',
    relatedServiceSlug: 'custom-software-development',
    visualVariant: 'ai-software',
    featuredImage: {
      src: '/images/industry-healthcare-software.jpg',
      width: 1376,
      height: 768,
      alt: 'Healthcare software dashboard displaying clinic management overview and appointment calendar',
      fit: 'cover',
    },
    sections: [
      {
        heading: 'Reducing Friction Across Patient & Reception Workflows',
        paragraphs: [
          'Patients looking for medical appointments often switch providers when clinic schedules are unclear or phone lines stay busy. Responsive healthcare websites paired with structured appointment slots give visitors clarity immediately.',
        ],
        subsections: [
          {
            subheading: 'Separate Views for Front-Desk, Practitioners & Patients',
            paragraphs: [
              'Enforcing clear server-side role permissions keeps reception scheduling, doctor availability, and administrative oversight organized.',
            ],
          },
        ],
      },
      {
        heading: 'Patient Mobile Apps & Automated Notifications',
        paragraphs: [
          'Connecting web booking portals to Android or Flutter patient apps enables clear visit reminders and seamless rescheduling without relying on unverified regulatory shortcuts.',
        ],
      },
    ],
  },
  {
    slug: 'online-education-lms-and-student-portal-engineering',
    title: 'Education Platforms & LMS Architecture: Course Delivery, Student Portals & Payments',
    seoTitle: 'Education Software & LMS Portal Architecture | StackEarn',
    metaDescription:
      'Architectural blueprint for building custom Learning Management Systems (LMS), student portals, course enrollment payments, and progress dashboards.',
    category: 'Website & SEO',
    author: 'StackEarn Editorial Team',
    authorRole: 'StackEarn IT Solutions, Jaipur',
    publishedAt: '2026-12-10',
    updatedAt: '2026-12-11',
    excerpt:
      'How institutes and training providers combine marketing websites, structured LMS dashboards, fee payments, and Flutter learning apps.',
    relatedServiceSlug: 'website-development',
    visualVariant: 'website-seo',
    featuredImage: {
      src: '/images/industry-education-lms.jpg',
      width: 1376,
      height: 768,
      alt: 'Learning Management System (LMS) laptop and tablet showing course video player and student progress analytics',
      fit: 'cover',
    },
    sections: [
      {
        heading: 'Moving Courses Out of Fragmented Messaging Threads',
        paragraphs: [
          'Institutes distributing videos, PDFs, and fee updates solely through messaging apps quickly lose track of student progress. Custom LMS portals unify structured modules, assignment tracking, and batch communications.',
        ],
        subsections: [
          {
            subheading: 'Dedicated Student & Teacher Dashboards',
            paragraphs: [
              'Instructors gain clear visibility into assignment status and module updates, while students see completion milestones and upcoming sessions in one place.',
            ],
          },
        ],
      },
      {
        heading: 'Enrollment Payments & Cross-Platform Learning Apps',
        paragraphs: [
          'Pairing course websites with server-verified payment gateways and mobile learning apps ensures learners can enroll and study seamlessly on smartphones or laptops.',
        ],
      },
    ],
  },
];

function computeReadingTime(sections: BlogSection[]): string {
  const text = sections
    .map((s) => {
      const subText = (s.subsections ?? [])
        .map((sub) => `${sub.subheading} ${sub.paragraphs.join(' ')}`)
        .join(' ');
      return `${s.heading} ${s.paragraphs.join(' ')} ${subText}`;
    })
    .join(' ');
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 180));
  return `${minutes} min read`;
}

export interface ComputedBlogArticle extends BlogArticle {
  readingTime: string;
  toc: string[];
}

export const BLOG_ARTICLES: ComputedBlogArticle[] = RAW_BLOG_ARTICLES.map(
  (article) => ({
    ...article,
    readingTime: computeReadingTime(article.sections),
    toc: article.sections.map((s) => s.heading),
  })
);

export const BUDGET_OPTIONS = [
  '₹50,000 – ₹1,50,000 ($600 – $1,800)',
  '₹1,50,000 – ₹4,00,000 ($1,800 – $4,800)',
  '₹4,00,000 – ₹10,00,000 ($4,800 – $12,000)',
  '₹10,00,000 – ₹25,00,000 ($12,000 – $30,000)',
  '₹25,00,000+ ($30,000+ Enterprise)',
];

export const COUNTRY_OPTIONS = [
  'India',
  'United States',
  'United Kingdom',
  'United Arab Emirates',
  'Canada',
  'Australia',
  'Germany',
  'Singapore',
  'Other',
];

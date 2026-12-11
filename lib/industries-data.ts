export type IndustryIconName =
  | 'HeartPulse'
  | 'ShoppingBag'
  | 'Building2'
  | 'Radio'
  | 'GraduationCap';

export interface IndustryProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface IndustryItem {
  slug: string;
  name: string;
  shortDescription: string;
  seoTitle: string;
  metaDescription: string;
  keywords: string[];
  iconName: IndustryIconName;
  accentVariant: 'blue' | 'cyan';
  heroImage: {
    src: string;
    width: number;
    height: number;
    alt: string;
  };
  secondaryImage: {
    src: string;
    width: number;
    height: number;
    alt: string;
    caption: string;
  };
  heroHeadline: string;
  heroSummary: string;
  overview: string[];
  businessChallenges: string[];
  solutionSummary: string;
  digitalSolutions: { title: string; description: string }[];
  keyDeliverables: string[];
  technologies: string[];
  relatedProjectSlugs: string[];
  portfolioEmptyNote?: string;
  relatedServiceSlugs: string[];
  processSteps: IndustryProcessStep[];
  faqs: { q: string; a: string }[];
}

export const INDUSTRIES: IndustryItem[] = [
  {
    slug: 'healthcare',
    name: 'Healthcare',
    shortDescription:
      'Healthcare websites, clinic booking systems, patient mobile apps, and clinical workflow automation.',
    seoTitle: 'Healthcare Software & Clinic Portal Development | StackEarn IT Solutions',
    metaDescription:
      'Custom healthcare websites, hospital and clinic management platforms, appointment booking systems, patient mobile apps, and workflow automation by StackEarn IT Solutions.',
    keywords: [
      'Healthcare Software Development',
      'Clinic Management System India',
      'Appointment Booking Website',
      'Patient Mobile App Development',
      'StackEarn Healthcare IT Solutions',
    ],
    iconName: 'HeartPulse',
    accentVariant: 'cyan',
    heroImage: {
      src: '/images/industry-healthcare-software.jpg',
      width: 1376,
      height: 768,
      alt: 'Healthcare software ecosystem featuring clinic management dashboard, appointment booking calendar, and patient overview tablet UI',
    },
    secondaryImage: {
      src: '/images/stackearn-ai-it-solutions-hero.jpg',
      width: 1376,
      height: 768,
      alt: 'Healthcare backend cloud workflow automation, API connectivity, and role-based dashboard engineering',
      caption:
        'Modular server-side API architecture supporting clinic appointment scheduling, doctor directories, and internal staff workflows.',
    },
    heroHeadline:
      'Healthcare Digital Platforms Designed for Clarity, Access & Care Workflows',
    heroSummary:
      'StackEarn IT Solutions builds responsive healthcare websites, hospital and clinic management portals, appointment booking tools, and patient-facing mobile applications tailored to your clinical workflows.',
    overview: [
      'Patients and caregivers increasingly evaluate clinics, diagnostic centers, and multi-specialty practices online before booking a consultation. Slow websites, confusing doctor schedules, or manual phone-only booking processes create unnecessary friction for both patients and front-desk staff.',
      'We engineer structured web portals, clinic management dashboards, appointment scheduling systems, and mobile applications that bring doctors, reception teams, and patients onto reliable, accessible interfaces. All architecture and privacy controls are implemented strictly according to each client organization’s operational guidelines without assuming or claiming unverified regulatory certifications.',
    ],
    businessChallenges: [
      'Disconnected appointment requests arriving across phone calls, walk-ins, and messaging apps without a unified schedule view.',
      'Outdated clinic websites that fail to display doctor availability, department details, or mobile-friendly enquiry paths.',
      'Manual paper-based patient intake and follow-up reminders consuming front-desk staff hours.',
      'Unclear separation between administrative staff permissions, doctor views, and general informational pages.',
    ],
    solutionSummary:
      'Patient-friendly websites, clinic management dashboards, appointment booking pipelines, and mobile companion apps built around clean permissions.',
    digitalSolutions: [
      {
        title: 'Healthcare Websites & Doctor Directories',
        description:
          'Fast, mobile-responsive clinic and hospital websites highlighting departments, practitioner profiles, diagnostic services, and direct enquiry channels.',
      },
      {
        title: 'Hospital & Clinic Management Platforms',
        description:
          'Custom web portals for reception scheduling, visit logs, department coordination, and administrative reporting dashboards.',
      },
      {
        title: 'Appointment Booking Systems',
        description:
          'Structured slot selection by department or practitioner with automated confirmation states and calendar visibility.',
      },
      {
        title: 'Patient-Facing Mobile Applications',
        description:
          'Android and cross-platform Flutter apps enabling patients to browse schedules, submit visit requests, and receive timely reminders.',
      },
      {
        title: 'Healthcare Operations Dashboards',
        description:
          'Role-based views organizing daily appointment queues, branch summaries, and service enquiries cleanly.',
      },
      {
        title: 'Workflow Automation & Enquiry Routing',
        description:
          'Automated booking alerts, staff notifications, and structured record handoffs replacing repetitive manual follow-ups.',
      },
    ],
    keyDeliverables: [
      'Responsive clinic / hospital web platform with accessible contrast and clear department navigation',
      'Validated appointment request and consultation booking modules',
      'Role-based admin, reception, and practitioner dashboard workflows',
      'Optional Android / iOS / Flutter patient mobile application',
      'REST API integration with notification, SMS/email, or reporting providers',
      'Technical SEO setup for local healthcare discovery without exaggerated claims',
    ],
    technologies: [
      'Next.js',
      'React.js',
      'TypeScript',
      'Flutter & Dart',
      'Node.js',
      'PostgreSQL',
      'REST APIs',
      'Role-Based Auth',
    ],
    relatedProjectSlugs: [],
    portfolioEmptyNote:
      'Healthcare project references are developed under private client confidentiality terms unless explicitly approved for public listing. StackEarn applies proven web, CRM, booking, and mobile engineering architectures to every healthcare engagement.',
    relatedServiceSlugs: [
      'website-development',
      'mobile-app-development',
      'custom-software-development',
      'crm-erp-development',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Clinical Workflow Discovery',
        description:
          'Map appointment types, department structure, patient touchpoints, and internal administrative roles.',
      },
      {
        step: '02',
        title: 'Information Architecture & UI',
        description:
          'Design accessible web and mobile views focused on legibility for patients of all age groups.',
      },
      {
        step: '03',
        title: 'Role & Access Engineering',
        description:
          'Implement server-side validation, clean authentication boundaries, and database schemas.',
      },
      {
        step: '04',
        title: 'Scheduling & Notification Setup',
        description:
          'Build appointment booking pipelines, confirmation receipts, and staff schedule views.',
      },
      {
        step: '05',
        title: 'Cross-Device Quality Testing',
        description:
          'Verify mobile, tablet, and desktop layouts along with strict input validation checks.',
      },
      {
        step: '06',
        title: 'Deployment & Ongoing Support',
        description:
          'Launch cleanly on production cloud infrastructure with ongoing feature and maintenance care.',
      },
    ],
    faqs: [
      {
        q: 'Can StackEarn build a custom appointment booking system for our clinic or hospital?',
        a: 'Yes. We engineer web and mobile appointment booking workflows organized by clinic location, department, and doctor schedule, tailored to how your reception team manages daily visits.',
      },
      {
        q: 'Do you claim specific healthcare regulatory certifications out of the box?',
        a: 'No unverified compliance certifications are claimed. We implement strong technical practices—server-side validation, role-based access, and secure transport—aligned to the compliance specifications and legal policies your healthcare organization requires.',
      },
      {
        q: 'Can you develop a patient-facing Android or Flutter mobile app alongside our website?',
        a: 'Yes. Both your public clinic website and a dedicated mobile app can share unified backend APIs for schedules, notifications, and enquiries.',
      },
      {
        q: 'How do you handle different user roles like receptionists, doctors, and administrators?',
        a: 'Role-based permissions are enforced server-side so each team member sees only the schedules, operational views, and administrative actions relevant to their responsibility.',
      },
      {
        q: 'How are scope, timeline, and pricing confirmed for a healthcare portal?',
        a: 'Because hospital and clinic workflows differ significantly, we prepare a custom Statement of Work after understanding your exact modules and integration needs.',
      },
    ],
  },
  {
    slug: 'ecommerce',
    name: 'E-commerce',
    shortDescription:
      'Branded storefronts, shopping apps, product catalogs, payment gateways, and order dashboards.',
    seoTitle: 'E-commerce Website & Shopping App Development | StackEarn IT Solutions',
    metaDescription:
      'End-to-end e-commerce development including online storefronts, mobile shopping apps, catalog management, payment gateways, inventory workflows, and admin dashboards.',
    keywords: [
      'E-commerce Website Development',
      'Online Shopping App Development',
      'Custom Storefront India',
      'Payment Gateway & Inventory Integration',
      'StackEarn E-commerce Solutions',
    ],
    iconName: 'ShoppingBag',
    accentVariant: 'blue',
    heroImage: {
      src: '/images/industry-ecommerce-platform.jpg',
      width: 1376,
      height: 768,
      alt: 'E-commerce digital platform visualization showing product catalog grid, shopping cart flow, inventory analytics, and mobile checkout UI',
    },
    secondaryImage: {
      src: '/assets/aistudio/image_c0a8fdac.png',
      width: 1500,
      height: 1016,
      alt: 'Tirthankara branded online storefront visual showcasing artisanal foods and handmade soaps',
      caption:
        'Real-world commerce experience demonstrated through Tirthankara (tirthankara.shop) across food, gourmet gifts, and natural products.',
    },
    heroHeadline:
      'E-Commerce Storefronts & Shopping Applications Built for Seamless Buying',
    heroSummary:
      'From specialty D2C storefronts like Tirthankara to custom multi-category catalogs, StackEarn IT Solutions builds responsive online stores, shopping apps, and structured inventory & order workflows.',
    overview: [
      'Modern e-commerce success depends on how effortlessly shoppers discover products, trust your brand presentation, and complete checkout on mobile devices. Cluttered category trees, slow product pages, or disconnected inventory records directly reduce completed orders.',
      'We design and develop cohesive digital retail ecosystems—combining fast storefront UI, organized product catalog management, reliable payment gateway integration, streamlined order fulfillment panels, and customer experience optimization backed by real project experience such as Tirthankara.',
    ],
    businessChallenges: [
      'Slow or cluttered product category browsing on mobile smartphones where most retail traffic originates.',
      'Fragmented catalog updates, stock mismatches, and manual order tracking across spreadsheets and messaging.',
      'Generic storefront templates that weaken distinctive brand storytelling for artisanal, lifestyle, or specialty brands.',
      'Drop-offs caused by multi-step, confusing cart and payment handoff flows.',
    ],
    solutionSummary:
      'Fast product discovery, clean mobile checkout, structured catalog & order management, and integrated payment gateways.',
    digitalSolutions: [
      {
        title: 'Custom E-Commerce Websites',
        description:
          'Responsive storefronts designed around your brand identity, collection hierarchy, and fast image-optimized browsing.',
      },
      {
        title: 'Online Shopping Mobile Applications',
        description:
          'Android, iOS, and Flutter shopping apps featuring saved carts, push order alerts, and smooth product browsing.',
      },
      {
        title: 'Product Catalogue & Category Management',
        description:
          'Structured variant, pricing, SKU, and collection hierarchies that make multi-vertical catalogs easy to explore.',
      },
      {
        title: 'Order & Inventory Workflows',
        description:
          'Centralized order status pipelines, stock updates, and dispatch coordination dashboards for store operators.',
      },
      {
        title: 'Payment Gateway Integration',
        description:
          'Reliable checkout integration with supported UPI, card, wallet, and online payment providers.',
      },
      {
        title: 'Admin Dashboards & CX Optimization',
        description:
          'Clean management consoles for updating products, tracking orders, and refining mobile conversion paths.',
      },
    ],
    keyDeliverables: [
      'Custom responsive storefront across mobile, tablet, and desktop viewports',
      'Multi-category product catalog, filtering, and rich product detail layouts',
      'Cart, checkout, and verified server-side payment gateway webhooks',
      'Order management, invoice receipt flow, and inventory management dashboard',
      'Optional companion Android / Flutter mobile shopping app',
      'SEO-friendly category/product metadata and structured product markup',
    ],
    technologies: [
      'Next.js',
      'React.js',
      'TypeScript',
      'Tailwind CSS',
      'Node.js',
      'PostgreSQL',
      'Flutter',
      'Payment APIs',
    ],
    relatedProjectSlugs: ['tirthankara'],
    relatedServiceSlugs: [
      'ecommerce-development',
      'website-development',
      'mobile-app-development',
      'ui-ux-design',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Catalog & Brand Discovery',
        description:
          'Structure your product categories, pricing rules, shipping regions, and storefront visual tone.',
      },
      {
        step: '02',
        title: 'Storefront & Cart UX Design',
        description:
          'Craft high-conversion product cards, clean navigation filters, and friction-free mobile checkouts.',
      },
      {
        step: '03',
        title: 'Store & Admin Engineering',
        description:
          'Build storefront pages, cart state, inventory controls, and administrative management views.',
      },
      {
        step: '04',
        title: 'Payment & Shipping Integration',
        description:
          'Connect supported payment gateways, webhooks, and order status notifications securely.',
      },
      {
        step: '05',
        title: 'Checkout & Speed Verification',
        description:
          'Test checkout edge cases, responsive product grids, and SEO product tags across devices.',
      },
      {
        step: '06',
        title: 'Launch & Store Optimization',
        description:
          'Deploy to production hosting and support ongoing seasonal drops, SEO, and Meta Ads landing pages.',
      },
    ],
    faqs: [
      {
        q: 'Can StackEarn build a branded online storefront tailored to our product categories?',
        a: 'Yes. For example, we built the Tirthankara online shopping platform (tirthankara.shop) presenting artisanal gourmet foods, chocolates, desi ghee, and natural handmade soaps under a unified brand storefront.',
      },
      {
        q: 'Which payment gateways and checkout options can you integrate?',
        a: 'We integrate leading supported payment gateways enabling UPI, cards, net banking, and wallet checkout flows with server-side payment verification.',
      },
      {
        q: 'Will we get an admin dashboard to manage products, inventory, and orders?',
        a: 'Yes. Store administrators receive clean management interfaces to update product listings, monitor stock levels, and track customer orders.',
      },
      {
        q: 'Can you launch a mobile shopping app connected to the same e-commerce backend?',
        a: 'Yes. We can build an Android or Flutter mobile app synchronized with the same product catalog, customer accounts, and order APIs.',
      },
      {
        q: 'How is technical SEO handled for e-commerce categories and product pages?',
        a: 'We structure clean URLs, category descriptions, Open Graph previews, XML sitemaps, and product schema markup so search engines index your catalog effectively.',
      },
    ],
  },
  {
    slug: 'real-estate',
    name: 'Real Estate',
    shortDescription:
      'Property listing websites, buyer enquiry pipelines, real estate CRMs, and visitor apps.',
    seoTitle: 'Real Estate Website, CRM & Property App Development | StackEarn',
    metaDescription:
      'Real estate websites, property listing platforms, enquiry management, lead CRM, agent dashboards, and property & visitor management apps by StackEarn IT Solutions.',
    keywords: [
      'Real Estate Website Development',
      'Property Listing Portal India',
      'Real Estate Lead CRM Software',
      'Property Visitor Management App',
      'StackEarn Real Estate Tech',
    ],
    iconName: 'Building2',
    accentVariant: 'cyan',
    heroImage: {
      src: '/images/industry-real-estate-software.jpg',
      width: 1376,
      height: 768,
      alt: 'Real estate technology ecosystem displaying property listings grid, location pins, enquiry CRM pipeline, and mobile agent app',
    },
    secondaryImage: {
      src: '/images/property-visitor-management-showcase.jpg',
      width: 1376,
      height: 768,
      alt: 'Property and visitor management mobile check-in pass and security unit directory dashboard',
      caption:
        'Combined buyer-facing property websites alongside internal CRM follow-ups and mobile property/visitor workflow apps.',
    },
    heroHeadline:
      'Real Estate Websites, Lead CRMs & Property Workflow Platforms',
    heroSummary:
      'Proven across live deployments including Rihanta Estates and Jeeva Estates, StackEarn IT Solutions engineers property discovery portals, enquiry CRMs, agent dashboards, and visitor management apps.',
    overview: [
      'Real estate purchases and plot investments represent high-trust decisions. Prospective buyers expect crisp property information, responsive mobile viewing, clear location context, and quick ways to contact sales advisors without navigating cluttered pages.',
      'Behind the public website, developers and real estate agencies also need structured enquiry pipelines, site-visit coordination, agent follow-up visibility, and property or visitor oversight applications. StackEarn unifies customer-facing property discovery with practical internal workflows.',
    ],
    businessChallenges: [
      'Generic brochure sites that fail to highlight residential plots, luxury villas, or investment offerings clearly on smartphones.',
      'Lost buyer enquiries across WhatsApp, Meta Ads forms, and phone calls without centralized CRM follow-up tracking.',
      'Lack of structured dashboards for property advisors to monitor site visits, lead stages, and buyer preferences.',
      'Manual paper logs for on-site property entry and residential or commercial visitor verification.',
    ],
    solutionSummary:
      'Property listing portals, integrated lead CRM pipelines, advisor dashboards, and mobile property & visitor workflows.',
    digitalSolutions: [
      {
        title: 'Real Estate Websites & Property Portals',
        description:
          'High-credibility property showcases such as Rihanta Estates and Jeeva Estates designed for residential, commercial, and land investments.',
      },
      {
        title: 'Property Listing & Filter Platforms',
        description:
          'Organized property grids with location details, amenities, gallery previews, and direct WhatsApp or callback actions.',
      },
      {
        title: 'Property Enquiry & Lead Management CRM',
        description:
          'Centralized lead capture routing website and Meta Ads enquiries directly to assigned sales advisors with stage tracking.',
      },
      {
        title: 'Agent & Customer Dashboards',
        description:
          'Clean administrative views for updating project inventories, tracking buyer follow-ups, and coordinating site visits.',
      },
      {
        title: 'Property & Visitor Management Applications',
        description:
          'Mobile workflows supporting unit directories, reception check-ins, and structured visitor registration.',
      },
      {
        title: 'Business Workflow Automation',
        description:
          'Automated enquiry confirmation alerts, advisor assignment rules, and scheduled follow-up reminders.',
      },
    ],
    keyDeliverables: [
      'Responsive real estate brand website and project landing pages',
      'Property listing showcase with structured specifications and enquiry capture',
      'Integrated real estate lead CRM and follow-up stage tracking',
      'Agent / admin management portal and optional mobile companion workflows',
      'Meta Ads landing page alignment and local SEO optimization',
      'Cloud deployment setup with clean domain & SSL configuration',
    ],
    technologies: [
      'Next.js',
      'React.js',
      'TypeScript',
      'Tailwind CSS',
      'Node.js',
      'PostgreSQL',
      'Flutter',
      'Vercel / Cloud',
    ],
    relatedProjectSlugs: [
      'rihanta-estates',
      'jeeva-estates',
      'property-visitor-management',
    ],
    relatedServiceSlugs: [
      'website-development',
      'crm-erp-development',
      'mobile-app-development',
      'meta-ads-management',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Project & Buyer Mapping',
        description:
          'Clarify residential, commercial, or plot offerings, target buyer profiles, and enquiry capture touchpoints.',
      },
      {
        step: '02',
        title: 'Architectural UI & Property UX',
        description:
          'Design refined property discovery layouts that communicate brand credibility across desktop and mobile.',
      },
      {
        step: '03',
        title: 'Website & CRM Development',
        description:
          'Engineer property showcase pages connected to validated enquiry forms and real estate CRM dashboards.',
      },
      {
        step: '04',
        title: 'Mobile & Visitor Workflow Setup',
        description:
          'Add companion agent dashboards or visitor registration apps where field operations require them.',
      },
      {
        step: '05',
        title: 'SEO & Lead Funnel QA',
        description:
          'Verify local search metadata, schema markup, fast mobile loading, and spam-protected form submissions.',
      },
      {
        step: '06',
        title: 'Launch & Campaign Support',
        description:
          'Deploy to production hosting and support ongoing property launches, SEO, and Meta Ads alignment.',
      },
    ],
    faqs: [
      {
        q: 'Has StackEarn built real websites for real estate businesses?',
        a: 'Yes. Our live real estate portfolio includes Rihanta Estates (rihanta-estates.vercel.app) and Jeeva Estates (jivaestates.vercel.app), alongside mobile Property & Visitor Management workflow engineering.',
      },
      {
        q: 'Can you connect property website enquiries directly to a custom CRM or WhatsApp?',
        a: 'Yes. Website forms and Meta Ads lead funnels can route enquiries into a custom CRM dashboard with lead status stages, advisor assignments, and instant notifications.',
      },
      {
        q: 'Can we showcase multiple projects, plot sizes, and location highlights cleanly?',
        a: 'Yes. We organize properties into clear filterable listings with structured specifications, architectural imagery, and direct site-visit booking calls to action.',
      },
      {
        q: 'Do you also build mobile apps for property oversight or visitor gate check-ins?',
        a: 'Yes. We design mobile property and visitor management workflows to help staff manage premises access and unit directories digitally.',
      },
      {
        q: 'Can StackEarn optimize our real estate site for local city searches?',
        a: 'Yes. We include location-aware metadata, clean headings, XML sitemaps, and Schema.org markup as part of our website and SEO engineering.',
      },
    ],
  },
  {
    slug: 'live-streaming',
    name: 'Live Streaming',
    shortDescription:
      'Live video apps, multi-seat voice party rooms, real-time chat, gifting, and moderation tools.',
    seoTitle: 'Live Streaming & Voice Party Room App Development | StackEarn',
    metaDescription:
      'Live streaming mobile apps, real-time audio/video communication, multi-seat voice party rooms, virtual gifting, user profiles, and moderation dashboards by StackEarn.',
    keywords: [
      'Live Streaming App Development',
      'Voice Party Room App Development',
      'Social Audio Mobile App India',
      'Real-Time Chat & Virtual Gifting Apps',
      'StackEarn Live Streaming',
    ],
    iconName: 'Radio',
    accentVariant: 'blue',
    heroImage: {
      src: '/images/industry-live-streaming-apps.jpg',
      width: 1376,
      height: 768,
      alt: 'Live streaming and social voice party room mobile platform visualization with dual smartphones and real-time audio waveforms',
    },
    secondaryImage: {
      src: '/assets/aistudio/image_93978ed1.png',
      width: 1442,
      height: 1156,
      alt: 'BeeGO Live mobile streaming app showing live broadcast stage and creator explore rooms',
      caption:
        'Backed by published Google Play production apps including Beego Live (com.stackearn.beego.live) and Bindash Voice (com.bchatagency.live).',
    },
    heroHeadline:
      'Live Streaming & Voice Party Room Apps Engineered for Real-Time Interaction',
    heroSummary:
      'Backed by live Google Play releases including Beego Live and Bindash Voice, StackEarn IT Solutions builds real-time video broadcast apps, multi-seat audio party rooms, and community moderation portals.',
    overview: [
      'Interactive social streaming platforms demand low-latency session coordination, responsive mobile UI under heavy live chat overlays, distinct host-vs-audience controls, and dependable Play Store compliance.',
      'With published Android applications on Google Play—Beego Live for live video streaming and Bindash Voice for multi-participant audio party rooms—StackEarn understands both the front-end UX nuances and the backend operational dashboards required to run engaging streaming ecosystems.',
    ],
    businessChallenges: [
      'Maintaining clean mobile frame rates and readable audience chat overlays without crowding the broadcaster’s stage.',
      'Designing intuitive multi-seat voice party room layouts showing active speakers, muted mics, and open seats clearly.',
      'Integrating virtual gifts, in-app wallet or purchase flows, and user profiles cleanly across Android releases.',
      'Providing administrators and agencies with practical moderation tools, room oversight, and report handling.',
    ],
    solutionSummary:
      'Live video broadcast stages, audio voice party rooms, real-time messaging, gifting wallets, and admin moderation portals.',
    digitalSolutions: [
      {
        title: 'Live Streaming Mobile Applications',
        description:
          'Android and cross-platform live video apps tailored for hosts to broadcast streams while viewers explore and join seamlessly.',
      },
      {
        title: 'Voice Party Room Platforms',
        description:
          'Audio-first multi-seat party rooms featuring speaker queues, mic state indicators, and community agency interaction.',
      },
      {
        title: 'Real-Time Audio, Video & Chat Communication',
        description:
          'Low-latency WebSocket event layers synchronizing room occupancy, live chat feeds, and interactive reactions.',
      },
      {
        title: 'Virtual Gifts & In-App Purchase Integration',
        description:
          'Structured virtual gifting animations, coin/wallet ledger logic, and compliant Google Play / payment integrations.',
      },
      {
        title: 'User Profiles, Discovery & Social Interaction',
        description:
          'Creator profiles, follow mechanics, trending/nearby room feeds, and social community discovery tabs.',
      },
      {
        title: 'Admin, Agency & Moderation Dashboards',
        description:
          'Web portals allowing operators and agencies to monitor active rooms, handle user reports, and review account activity.',
      },
    ],
    keyDeliverables: [
      'Android / Flutter live video or social audio party room mobile application',
      'Host broadcast UI, multi-seat speaker grids, and real-time room chat overlays',
      'User authentication, profile management, and room discovery feeds',
      'Virtual gift / wallet transaction architecture and in-app purchase wiring',
      'Web admin and moderation dashboard for community safety and agency oversight',
      'Google Play Store release packaging, compliance readiness, and support',
    ],
    technologies: [
      'Android SDK',
      'Flutter & Dart',
      'WebSockets',
      'Node.js',
      'Firebase',
      'REST APIs',
      'Media SDKs',
      'Admin Next.js',
    ],
    relatedProjectSlugs: ['beego-live', 'bindash-voice'],
    relatedServiceSlugs: [
      'mobile-app-development',
      'custom-software-development',
      'cloud-backend-solutions',
      'ui-ux-design',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Stream & Community Scoping',
        description:
          'Define video vs. voice party room formats, seat capacities, gifting flows, and moderation requirements.',
      },
      {
        step: '02',
        title: 'Mobile Interaction & Stage UI',
        description:
          'Design broadcast frames, speaker rings, reaction trays, and room explore screens for effortless thumb reach.',
      },
      {
        step: '03',
        title: 'Real-Time App & Backend Build',
        description:
          'Engineer mobile screens alongside WebSocket signaling, user profiles, and wallet/gift APIs.',
      },
      {
        step: '04',
        title: 'Moderation Dashboard Integration',
        description:
          'Build administrative web consoles for room oversight, reporting workflows, and agency controls.',
      },
      {
        step: '05',
        title: 'Network & Device QA',
        description:
          'Test real-time audio/video rooms across varied Android handsets, screen sizes, and mobile network states.',
      },
      {
        step: '06',
        title: 'Play Store Launch & Maintenance',
        description:
          'Assist with Google Play release packaging, policy disclosures, and ongoing SDK compatibility updates.',
      },
    ],
    faqs: [
      {
        q: 'Has StackEarn actually launched live streaming or voice party room apps on Google Play?',
        a: 'Yes. StackEarn engineered and published Beego Live (com.stackearn.beego.live) for live video streaming and Bindash Voice (com.bchatagency.live) for voice party rooms on the Google Play Store.',
      },
      {
        q: 'Can you build both live video streaming and audio-only voice party rooms in one app?',
        a: 'Yes. We can structure an entertainment app supporting both video broadcast stages and multi-seat audio party rooms sharing unified user accounts and wallets.',
      },
      {
        q: 'How are virtual gifts and in-app purchases implemented?',
        a: 'We integrate server-verified coin/wallet balances, animated gift triggers inside rooms, and supported Google Play Billing or payment gateways.',
      },
      {
        q: 'Do you include admin and moderation controls for room safety?',
        a: 'Yes. Web moderation dashboards let administrators review user reports, manage host or agency privileges, and oversee active room compliance.',
      },
      {
        q: 'Do you support post-launch Android SDK upgrades and Play Store compliance updates?',
        a: 'Yes. Ongoing maintenance covers dependency updates, Google Play target API updates, bug fixes, and new social interaction features.',
      },
    ],
  },
  {
    slug: 'education',
    name: 'Education',
    shortDescription:
      'Education websites, LMS portals, student management systems, and online learning apps.',
    seoTitle: 'Education Software & LMS Portal Development | StackEarn IT Solutions',
    metaDescription:
      'Education websites, learning management platforms (LMS), student management systems, online learning apps, course tools, payment integration, and progress dashboards.',
    keywords: [
      'Education Software Development',
      'LMS Platform Development India',
      'Student Management System',
      'Online Learning Mobile App',
      'StackEarn EdTech Solutions',
    ],
    iconName: 'GraduationCap',
    accentVariant: 'cyan',
    heroImage: {
      src: '/images/industry-education-lms.jpg',
      width: 1376,
      height: 768,
      alt: 'Online education and learning management system (LMS) featuring course library video player, student progress charts, and certificate tracking',
    },
    secondaryImage: {
      src: '/images/stackearn-ai-it-solutions-hero.jpg',
      width: 1376,
      height: 768,
      alt: 'Scalable EdTech cloud backend infrastructure supporting web portals, mobile learning apps, and student analytics',
      caption:
        'Unified web and mobile architecture connecting course management, enrollment payments, and student-teacher dashboards.',
    },
    heroHeadline:
      'Education Websites, Learning Platforms & Student Management Systems',
    heroSummary:
      'StackEarn IT Solutions builds clear, engaging education websites, custom LMS portals, student management software, and online learning mobile apps tailored to institutions, coaching centers, and training providers.',
    overview: [
      'Schools, coaching academies, skill institutes, and training brands increasingly need cohesive digital platforms where prospective learners can explore courses online and enrolled students can access structured lessons seamlessly across web and mobile.',
      'We engineer modern education websites alongside dedicated Learning Management Systems (LMS), student management dashboards, teacher portals, course enrollment payment flows, and real-time progress notifications—crafted cleanly around your teaching workflow without inventing unverified client claims.',
    ],
    businessChallenges: [
      'Scattered study materials shared manually over messaging apps without structured module organization or completion tracking.',
      'Disjointed admissions enquiries, manual fee tracking, and student record spreadsheets.',
      'Rigid third-party course platforms that limit custom branding or take high recurring platform fees.',
      'Lack of unified student and instructor dashboards for assignments, attendance, or announcements.',
    ],
    solutionSummary:
      'Custom education portals, modular LMS platforms, student & teacher dashboards, enrollment payments, and learning mobile apps.',
    digitalSolutions: [
      {
        title: 'Education Websites & Course Catalogs',
        description:
          'Responsive websites presenting programs, faculty profiles, syllabus previews, admission enquiries, and SEO visibility.',
      },
      {
        title: 'Learning Management Platforms (LMS)',
        description:
          'Structured lesson modules, recorded video/document delivery, quizzes, and organized course progression.',
      },
      {
        title: 'Student Management Systems (SMS)',
        description:
          'Centralized enrollment records, batch allocation, attendance logs, and administrative fee status tracking.',
      },
      {
        title: 'Online Learning Mobile Applications',
        description:
          'Android, iOS, and Flutter mobile apps enabling students to learn comfortably from smartphones with instant notifications.',
      },
      {
        title: 'Course Management & Payment Integration',
        description:
          'Admin tools to publish courses, organize batches, and process course enrollment payments securely.',
      },
      {
        title: 'Student & Teacher Dashboards + Progress Tracking',
        description:
          'Clear role-based views for assignment submissions, module completion progress, announcements, and push alerts.',
      },
    ],
    keyDeliverables: [
      'Responsive institution / academy website with course discovery and enquiry capture',
      'Custom LMS portal supporting structured modules, videos, and downloadable resources',
      'Separate role-based dashboards for administrators, teachers, and students',
      'Online course enrollment and payment gateway integration',
      'Progress tracking bars, assignment submission logs, and notification triggers',
      'Optional Android / Flutter companion learning app',
    ],
    technologies: [
      'Next.js',
      'React.js',
      'TypeScript',
      'Flutter & Dart',
      'Node.js',
      'PostgreSQL',
      'REST APIs',
      'Cloud Storage',
    ],
    relatedProjectSlugs: [],
    portfolioEmptyNote:
      'No fabricated education clients or placeholder student metrics are published. StackEarn applies proven multi-role web, LMS dashboard, payment integration, and Flutter mobile engineering capabilities to custom education platforms.',
    relatedServiceSlugs: [
      'website-development',
      'custom-software-development',
      'mobile-app-development',
      'ui-ux-design',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Curriculum & Role Scoping',
        description:
          'Define student, instructor, and admin roles, course structure, batch management, and assessment needs.',
      },
      {
        step: '02',
        title: 'Learner-Friendly UI/UX Design',
        description:
          'Design distraction-free course players, clean navigation, and mobile-accessible study dashboards.',
      },
      {
        step: '03',
        title: 'LMS & Student System Build',
        description:
          'Engineer course publishing tools, student management records, and progress tracking APIs.',
      },
      {
        step: '04',
        title: 'Payments & Notification Integration',
        description:
          'Connect course checkout gateways alongside automated batch reminders and announcements.',
      },
      {
        step: '05',
        title: 'Multi-Device Testing',
        description:
          'Verify video playback, document views, role permissions, and mobile responsiveness across screens.',
      },
      {
        step: '06',
        title: 'Deployment & Ongoing Evolution',
        description:
          'Launch into scalable cloud infrastructure with ongoing updates for new academic terms and mobile releases.',
      },
    ],
    faqs: [
      {
        q: 'Can StackEarn build a custom Learning Management System (LMS) tailored to our branding?',
        a: 'Yes. We develop custom web and mobile LMS platforms tailored to your course hierarchy, brand identity, and student workflows without locking you into generic third-party templates.',
      },
      {
        q: 'Can students and teachers have separate login portals and permissions?',
        a: 'Yes. Administrators manage courses and enrollments, teachers publish lessons or review assignments, and students access enrolled courses and progress trackers under strict server-side role checks.',
      },
      {
        q: 'Can we integrate online course fee payments into the platform?',
        a: 'Yes. Supported payment gateways can be connected directly to course enrollments and student fee records with verified transaction receipts.',
      },
      {
        q: 'Do you also build mobile learning apps for Android and iOS?',
        a: 'Yes. Using Flutter and Dart or native mobile architectures, we build learning apps synchronized with your web LMS so students receive notifications and access lessons on mobile.',
      },
      {
        q: 'How are timelines and pricing structured for an education platform?',
        a: 'Timelines and commercial terms depend on module scope (website only vs. full LMS, SMS, payment integration, and mobile app) and are confirmed in a tailored Statement of Work after requirements review.',
      },
    ],
  },
];

export function getIndustryBySlug(slug: string): IndustryItem | undefined {
  return INDUSTRIES.find((ind) => ind.slug === slug);
}

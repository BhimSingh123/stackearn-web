import type { ProjectFrameType } from './portfolio-utils';

export type PortfolioCategory =
  | 'All Projects'
  | 'Sports & Tournament Management'
  | 'Live Streaming Applications'
  | 'Social Audio & Communication'
  | 'E-Commerce & Multi-Vendor'
  | 'Multi-Vendor Platform'
  | 'Society Management'
  | 'Taxi & Dispatch'
  | 'Inspection Systems'
  | 'Video Utility Applications'
  | 'Trading Applications'
  | 'Real Estate Website'
  | 'Gaming Applications'
  | 'Other Software Projects'
  | 'E-commerce / Food & Lifestyle'
  | 'Live Streaming Mobile Application'
  | 'Voice Chat & Party Room Mobile Application'
  | 'Mobile Application / Property Management';

export interface PortfolioGalleryItem {
  title: string;
  caption: string;
  viewType:
    | 'primary-image'
    | 'interface-preview'
    | 'mobile-flow'
    | 'architecture-overview';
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
  platform?: string;
  frameType?: ProjectFrameType;
  iconUrl?: string;
  client?: string;
  association?: string;
  industry: string;
  externalUrl?: string;
  externalUrlLabel?: string;
  googlePlayUrl?: string;
  appStoreUrl?: string;
  websiteUrl?: string;
  linkType: 'website' | 'google-play' | 'none';
  defaultStatus?: 'published' | 'draft';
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
    | 'property-visitor'
    | 'tenniskhelo'
    | 'zigo-live'
    | 'ghp-society'
    | 'taximo-dispatch'
    | 'taximo'
    | 'tradezeeni'
    | 'shorts-downloader'
    | 'ethno-shop'
    | 'offers-coupon'
    | 'inspection-system'
    | 'platform-suite'
    | 'trading-python'
    | 'gaming-draft';
}

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    slug: 'tenniskhelo',
    title: 'TennisKhelo',
    category: 'Sports & Tournament Management',
    platform: 'Android, iOS & Web',
    frameType: 'mobile',
    iconUrl: '/images/portfolio/tenniskhelo/icon.webp',
    industry: 'Sports Technology & Tournament Operations',
    externalUrl: 'https://play.google.com/store/apps/details?id=com.fp.tennis',
    externalUrlLabel: 'View on Google Play',
    googlePlayUrl: 'https://play.google.com/store/apps/details?id=com.fp.tennis',
    appStoreUrl: 'https://apps.apple.com/in/app/tenniskhelo-your-tennis-app/id6446428558',
    websiteUrl: 'https://tenniskhelo.com/',
    linkType: 'google-play',
    shortSummary:
      'A complete multi-sport and tournament management platform for players, organizers, clubs, and academies.',
    overview:
      'TennisKhelo is a production multi-sport and tournament management ecosystem available across Android (com.fp.tennis), iOS, and web (tenniskhelo.com), enabling academies, tournament directors, and athletes to run structured brackets, court bookings, rankings, and live score updates.',
    heroImage: {
      src: '/images/portfolio/tenniskhelo/screen-1.webp',
      width: 272,
      height: 592,
      alt: 'TennisKhelo mobile app tournament discovery and live match management screen',
      isIllustrativeMockup: false,
      fit: 'contain',
    },
    requirements: [
      'Streamline multi-round tournament registrations, draw generation, and match scheduling for organizers',
      'Give athletes and coaches mobile access to rankings, match fixtures, and academy court bookings',
      'Synchronize live scores and match alerts cleanly across Android, iOS, and web portals',
    ],
    objectives: [
      'Unify tournament management, player profiles, rankings, and facility scheduling in one ecosystem',
      'Maintain crisp, high-contrast mobile navigation for courtside scorers and players',
    ],
    challengesList: [
      'Coordinating real-time match score updates alongside complex tournament bracket rules without lag on mobile networks.',
      'Supporting distinct user roles (players, academies, referees, and tournament organizers) inside clean workflows.',
    ],
    challengesNote:
      'Internal federation rules and private academy metrics remain confidential.',
    solutionApproach: [
      'Built structured mobile screens backed by real-time scoring APIs, automated tournament draws, and push notifications.',
      'Published native mobile listings alongside a companion web platform at tenniskhelo.com.',
    ],
    solutionDelivered:
      'Delivered a cross-platform sports & tournament management platform across Google Play, Apple App Store, and web—covering tournaments, rankings, bookings, and live scoring.',
    featureDetails: [
      {
        title: 'Tournament & Match Management',
        description:
          'Automated draws, schedules, court allocations, and multi-category tournament workflows.',
      },
      {
        title: 'Player Registration & Rankings',
        description:
          'Verified athlete profiles, category leaderboards, and transparent match performance records.',
      },
      {
        title: 'Court Booking & Live Scoring',
        description:
          'Real-time courtside score updates, push alerts, and academy court slot reservations.',
      },
    ],
    keyFeatures: [
      'Tournament & Match Management',
      'Player Registration & Rankings',
      'Court Booking & Coach Management',
      'Live Scoring & Notifications',
    ],
    verifiedTechnologies: ['Android', 'iOS', 'REST APIs', 'Live Scoring', 'Push Notifications'],
    galleryItems: [
      {
        title: 'Tournament Discovery & Dashboard',
        caption: 'Official TennisKhelo Google Play listing screenshot showing tournament flows.',
        viewType: 'primary-image',
        image: {
          src: '/images/portfolio/tenniskhelo/screen-1.webp',
          width: 272,
          height: 592,
          alt: 'TennisKhelo official app screenshot 1 from Google Play Store',
          fit: 'contain',
        },
      },
      {
        title: 'Match Fixtures & Player Hub',
        caption: 'Live draws, player registration views, and tournament schedules.',
        viewType: 'mobile-flow',
        image: {
          src: '/images/portfolio/tenniskhelo/screen-2.webp',
          width: 272,
          height: 592,
          alt: 'TennisKhelo official app screenshot 2 from Google Play Store',
          fit: 'contain',
        },
      },
      {
        title: 'Academy & Court Management',
        caption: 'Rankings, court reservations, and match administration screens.',
        viewType: 'interface-preview',
        image: {
          src: '/images/portfolio/tenniskhelo/screen-3.webp',
          width: 272,
          height: 592,
          alt: 'TennisKhelo official app screenshot 3 from Google Play Store',
          fit: 'contain',
        },
      },
      {
        title: 'Live Scoring & Community',
        caption: 'Real-time match updates and player performance tracking.',
        viewType: 'architecture-overview',
        image: {
          src: '/images/portfolio/tenniskhelo/screen-4.webp',
          width: 272,
          height: 592,
          alt: 'TennisKhelo official app screenshot 4 from Google Play Store',
          fit: 'contain',
        },
      },
    ],
    outcomesNote:
      'Live across Google Play (com.fp.tennis), Apple App Store, and tenniskhelo.com. No fabricated install figures are published.',
    hasVerifiedAssetsNote:
      'Official app icon and screenshots fetched directly from the verified TennisKhelo Google Play listing (com.fp.tennis).',
    visualVariant: 'tenniskhelo',
  },
  {
    slug: 'zigo-live',
    title: 'ZIGO Live',
    category: 'Live Streaming Applications',
    platform: 'Android',
    frameType: 'mobile',
    iconUrl: '/images/portfolio/zigo-live/icon.webp',
    industry: 'Live Video Streaming & Social Entertainment',
    externalUrl:
      'https://play.google.com/store/apps/details?id=com.stackearn.zigo.live&hl=en_IN',
    externalUrlLabel: 'View on Google Play',
    googlePlayUrl:
      'https://play.google.com/store/apps/details?id=com.stackearn.zigo.live&hl=en_IN',
    linkType: 'google-play',
    shortSummary:
      'A next-generation live streaming and interactive video calling platform for creators, hosts, and audiences.',
    overview:
      'ZIGO Live (published on Google Play under com.stackearn.zigo.live) is a live video streaming and social entertainment application empowering hosts to broadcast live rooms, battle in PK sessions, earn via virtual gifting wallets, and engage communities in real time.',
    heroImage: {
      src: '/images/portfolio/zigo-live/screen-1.webp',
      width: 540,
      height: 960,
      alt: 'ZIGO Live Google Play mobile application screenshot showcasing live broadcaster video streams',
      isIllustrativeMockup: false,
      fit: 'contain',
    },
    requirements: [
      'Enable smooth low-latency live video streaming rooms and PK creator battles on Android',
      'Support virtual coin wallets, gift animations, and real-time host earnings accounting',
      'Provide fast room discovery, follower feeds, and live audience chat overlays',
    ],
    objectives: [
      'Deliver an engaging creator-first live video application published under the StackEarn namespace',
      'Ensure stable real-time chat, room moderation, and virtual gift transactions',
    ],
    challengesList: [
      'Handling concurrent real-time chat messages and animated gift events smoothly over active video feeds.',
      'Maintaining transactional consistency in virtual coin and host wallet ledgers.',
    ],
    challengesNote:
      'Internal streaming infrastructure credentials and commercial settlement splits remain confidential.',
    solutionApproach: [
      'Integrated real-time room signaling with non-blocking translucent chat overlays and dedicated broadcaster controls.',
      'Implemented transactional virtual wallet APIs and Google Play production packaging (com.stackearn.zigo.live).',
    ],
    solutionDelivered:
      'Published the ZIGO Live Android application on Google Play under com.stackearn.zigo.live, uniting live video broadcasting, PK battles, virtual gifts, and audience chat.',
    featureDetails: [
      {
        title: 'Live Streaming & Video Rooms',
        description:
          'Interactive mobile video stage for solo broadcasts, co-host rooms, and follower discovery.',
      },
      {
        title: 'Virtual Gifts, Coins & Wallet',
        description:
          'Structured coin ledger, interactive animated gifting, and creator earnings tracking.',
      },
      {
        title: 'PK Battles & Real-Time Chat',
        description:
          'Head-to-head creator challenges paired with live audience messaging and moderation.',
      },
    ],
    keyFeatures: [
      'Live Streaming & Video Rooms',
      'Virtual Gifts, Coins & Wallet',
      'PK Battles & Host Earnings',
      'Real-Time Chat & Followers',
    ],
    verifiedTechnologies: ['Android', 'Flutter / Dart', 'Live Video SDK', 'Real-Time Chat', 'Wallet API'],
    galleryItems: [
      {
        title: 'Live Stream Broadcast View',
        caption: 'Official Google Play asset for package com.stackearn.zigo.live.',
        viewType: 'primary-image',
        image: {
          src: '/images/portfolio/zigo-live/screen-1.webp',
          width: 540,
          height: 960,
          alt: 'ZIGO Live Google Play screenshot 1',
          fit: 'contain',
        },
      },
      {
        title: 'Interactive Host & Gift Engagement',
        caption: 'Live room gifting, audience chat, and creator feeds.',
        viewType: 'mobile-flow',
        image: {
          src: '/images/portfolio/zigo-live/screen-2.webp',
          width: 540,
          height: 960,
          alt: 'ZIGO Live Google Play screenshot 2',
          fit: 'contain',
        },
      },
      {
        title: 'Multi-Guest & PK Rooms',
        caption: 'Live creator matchmaking and community interaction views.',
        viewType: 'interface-preview',
        image: {
          src: '/images/portfolio/zigo-live/screen-3.webp',
          width: 540,
          height: 960,
          alt: 'ZIGO Live Google Play screenshot 3',
          fit: 'contain',
        },
      },
      {
        title: 'Creator Discovery & Profiles',
        caption: 'Explore live rooms and follower connections.',
        viewType: 'architecture-overview',
        image: {
          src: '/images/portfolio/zigo-live/screen-4.webp',
          width: 540,
          height: 960,
          alt: 'ZIGO Live Google Play screenshot 4',
          fit: 'contain',
        },
      },
    ],
    outcomesNote:
      'Published on Google Play Store under com.stackearn.zigo.live. Engagement or revenue totals are never fabricated.',
    hasVerifiedAssetsNote:
      'Official app icon and screenshots fetched from the Google Play Store listing com.stackearn.zigo.live.',
    visualVariant: 'zigo-live',
  },
  {
    slug: 'bindash-voice',
    title: 'Bindas Audio Chat Room',
    category: 'Social Audio & Communication',
    platform: 'Android',
    frameType: 'mobile',
    iconUrl: '/images/portfolio/bindash-voice/icon.webp',
    client: 'UmaShanker G — Director, Bindas Family Agency',
    industry: 'Voice Social Networking & Party Rooms',
    externalUrl:
      'https://play.google.com/store/apps/details?id=com.bchatagency.live&hl=en_IN',
    externalUrlLabel: 'View on Google Play',
    googlePlayUrl:
      'https://play.google.com/store/apps/details?id=com.bchatagency.live&hl=en_IN',
    linkType: 'google-play',
    shortSummary:
      'A social audio platform for real-time voice chat, multi-user party rooms, virtual gifts, and agency community engagement.',
    overview:
      'Bindas Audio Chat Room (also known as Bindash Voice / BindasChat, developed in partnership with Bindas Family Agency) is an audio-first social platform published on Google Play (com.bchatagency.live), bringing communities together inside interactive public and private voice rooms.',
    heroImage: {
      src: '/images/portfolio/bindash-voice/screen-1.webp',
      width: 540,
      height: 960,
      alt: 'Bindas Audio Chat Room Google Play screenshot showcasing multi-seat voice party rooms',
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
      'Provide clear seat controls, room discovery, wallet gifting, and moderation flows on Android',
    ],
    challengesList: [
      'Visualizing active speakers, muted seats, and multi-participant audio rooms cleanly inside compact mobile screens.',
      'Supporting real-time room state changes across fluctuating mobile data connections.',
    ],
    challengesNote:
      'Proprietary audio routing and agency operational specifics are kept confidential.',
    solutionApproach: [
      'Designed an interactive speaker seat grid with clear microphone status rings, room title headers, and bottom audio room action controls.',
      'Delivered Android release builds supporting Bindas Family Agency community rooms under com.bchatagency.live.',
    ],
    solutionDelivered:
      'Delivered the Bindas Audio Chat Room mobile application (com.bchatagency.live) featuring public/private audio rooms, speaker seat grids, gifting, and moderation.',
    featureDetails: [
      {
        title: 'Multi-Seat Voice Party Rooms',
        description:
          'Structured circular seat layout displaying hosts, active speakers, and open listener slots.',
      },
      {
        title: 'Virtual Gifts & Wallet System',
        description:
          'Real-time in-room virtual gifts, coin wallet balance, and agency host incentives.',
      },
      {
        title: 'Room Rankings & Moderation',
        description:
          'Quick mute/unmute, seat lock controls, and community moderation for safe group rooms.',
      },
    ],
    keyFeatures: [
      'Public & Private Audio Rooms',
      'Multi-User Voice Chat',
      'Virtual Gifts & Wallet System',
      'Room Rankings & Moderation',
    ],
    verifiedTechnologies: ['Android', 'Real-Time Voice Rooms', 'Socket Signaling', 'Wallet System'],
    galleryItems: [
      {
        title: 'Voice Party Room Interface',
        caption: 'Official Google Play screenshot for com.bchatagency.live showing live audio room layouts.',
        viewType: 'primary-image',
        image: {
          src: '/images/portfolio/bindash-voice/screen-1.webp',
          width: 540,
          height: 960,
          alt: 'Bindas Audio Chat Room official Play Store screenshot 1',
          fit: 'contain',
        },
      },
      {
        title: 'Interactive Community Rooms',
        caption: 'Speaker seating, room discovery, and community chat participation.',
        viewType: 'mobile-flow',
        image: {
          src: '/images/portfolio/bindash-voice/screen-2.webp',
          width: 540,
          height: 960,
          alt: 'Bindas Audio Chat Room official Play Store screenshot 2',
          fit: 'contain',
        },
      },
      {
        title: 'Room Discovery & Rankings',
        caption: 'Active voice room listings, badges, and host leaderboards.',
        viewType: 'interface-preview',
        image: {
          src: '/images/portfolio/bindash-voice/screen-3.webp',
          width: 540,
          height: 960,
          alt: 'Bindas Audio Chat Room official Play Store screenshot 3',
          fit: 'contain',
        },
      },
      {
        title: 'Gifting & Community Experience',
        caption: 'In-room virtual gifts and member engagement features.',
        viewType: 'architecture-overview',
        image: {
          src: '/images/portfolio/bindash-voice/screen-4.webp',
          width: 540,
          height: 960,
          alt: 'Bindas Audio Chat Room official Play Store screenshot 4',
          fit: 'contain',
        },
      },
    ],
    outcomesNote:
      'Live on Google Play Store (com.bchatagency.live). No fabricated install numbers or unverified engagement statistics are published.',
    hasVerifiedAssetsNote:
      'Official app icon and Play Store screenshots fetched from com.bchatagency.live.',
    visualVariant: 'bindash-voice',
  },
  {
    slug: 'ghp-society-management',
    title: 'GHP Society Management',
    category: 'Society Management',
    platform: 'Android',
    frameType: 'mobile',
    industry: 'Residential Society & Gate Security ERP',
    externalUrl: 'https://play.google.com/store/apps/details?id=com.fp.ghpsocietyapp',
    externalUrlLabel: 'View on Google Play',
    googlePlayUrl: 'https://play.google.com/store/apps/details?id=com.fp.ghpsocietyapp',
    linkType: 'google-play',
    shortSummary:
      'A complete residential society management mobile solution for residents, security staff, and committee administrators.',
    overview:
      'GHP Society Management (com.fp.ghpsocietyapp) streamlines gated residential community operations by connecting resident directories, visitor & delivery approvals, maintenance billing, complaint ticketing, and emergency SOS alerts inside one mobile application.',
    heroImage: {
      src: '/images/property-visitor-management-showcase.jpg',
      width: 1376,
      height: 768,
      alt: 'Society and visitor management mobile and administrative interface showcase',
      isIllustrativeMockup: true,
      fit: 'cover',
    },
    requirements: [
      'Digitize resident visitor approvals, parcel tracking, and gate security logs for housing societies',
      'Provide online maintenance invoice viewing, payment status tracking, and facility booking tools',
      'Enable committee notices, helpdesk complaint resolution, and SOS safety alerts',
    ],
    objectives: [
      'Eliminate manual gate registers and paper maintenance notices across residential complexes',
      'Deliver clear role-based workflows for residents, gate guards, and society committees',
    ],
    challengesList: [
      'Designing fast, tap-minimal check-in approvals suitable for busy residential security gates.',
      'Connecting billing, complaint workflows, and visitor alerts reliably on everyday Android devices.',
    ],
    challengesNote:
      'Play Store listing assets were unavailable via automated fetch, so verified project architecture imagery is shown cleanly without fabricated screenshots.',
    solutionApproach: [
      'Structured distinct mobile flows for Resident Dashboard, Gate Visitor Verification, Complaints, Notices, and Maintenance Billing.',
      'Packaged production Android release under com.fp.ghpsocietyapp.',
    ],
    solutionDelivered:
      'Delivered the GHP Society Management Android application supporting resident services, visitor approvals, billing, complaints, parking, and SOS alerts.',
    featureDetails: [
      {
        title: 'Resident & Visitor Management',
        description:
          'Digital gate pass approvals, guest check-in logs, and delivery tracking workflows.',
      },
      {
        title: 'Maintenance & Online Payments',
        description:
          'Structured monthly dues statements, payment history, and society accounting records.',
      },
      {
        title: 'Complaints, Bookings & SOS Alerts',
        description:
          'Helpdesk ticket tracking, community notice boards, clubhouse bookings, and security alerts.',
      },
    ],
    keyFeatures: [
      'Resident & Visitor Management',
      'Maintenance & Online Payments',
      'Complaints, Notices & Bookings',
      'Parking, Delivery & SOS Alerts',
    ],
    verifiedTechnologies: ['Android', 'Visitor Gate Logs', 'Society Billing', 'Push Alerts'],
    galleryItems: [
      {
        title: 'Society Operations & Gate Dashboard',
        caption: 'Unified residential oversight and visitor verification workflow.',
        viewType: 'primary-image',
        image: {
          src: '/images/property-visitor-management-showcase.jpg',
          width: 1376,
          height: 768,
          alt: 'Society management mobile check-in and resident unit portal',
          fit: 'cover',
        },
      },
    ],
    outcomesNote:
      'Published Android reference package com.fp.ghpsocietyapp. Metrics are never fabricated.',
    hasVerifiedAssetsNote:
      'Verified project workflow preview used cleanly; live Google Play link points to com.fp.ghpsocietyapp.',
    visualVariant: 'ghp-society',
  },
  {
    slug: 'taximo-dispatch',
    title: 'Taximo Dispatch',
    category: 'Taxi & Dispatch',
    platform: 'Android',
    frameType: 'mobile',
    iconUrl: '/images/portfolio/taximo-dispatch/icon.webp',
    industry: 'Fleet Mobility & Taxi Dispatch Operations',
    externalUrl: 'https://play.google.com/store/apps/details?id=com.taximo.dispatch',
    externalUrlLabel: 'View on Google Play',
    googlePlayUrl: 'https://play.google.com/store/apps/details?id=com.taximo.dispatch',
    linkType: 'google-play',
    shortSummary:
      'A real-time taxi fleet and driver dispatch mobile application built for fleet operators, hotel desks, and coordinators.',
    overview:
      'Taximo Dispatch (com.taximo.dispatch on Google Play) equips taxi operators, dispatchers, and partner desks with instant cab assignment, real-time driver availability tracking, trip status monitoring, and organized dispatch history.',
    heroImage: {
      src: '/images/portfolio/taximo-dispatch/screen-1.webp',
      width: 320,
      height: 581,
      alt: 'Taximo Dispatch official Google Play application screen showing real-time ride dispatch',
      isIllustrativeMockup: false,
      fit: 'contain',
    },
    requirements: [
      'Allow dispatch coordinators to book, assign, and monitor cabs rapidly from mobile devices',
      'Track driver online/busy states and trip progression in real time',
      'Maintain clean trip logs and passenger pickup coordinates for operational accountability',
    ],
    objectives: [
      'Streamline manual phone-based taxi dispatch into a structured Android dispatch workflow',
      'Improve driver allocation speed and trip visibility across fleet coordinators',
    ],
    challengesList: [
      'Keeping map markers, driver availability updates, and trip assignments synchronized in real time.',
      'Presenting multi-step dispatch forms cleanly on mobile screens under time pressure.',
    ],
    challengesNote:
      'Internal fleet fleet size and operator transaction volumes remain confidential.',
    solutionApproach: [
      'Engineered quick-dispatch booking cards, real-time driver status indicators, and map location pickers.',
      'Published Android production release under com.taximo.dispatch.',
    ],
    solutionDelivered:
      'Delivered the Taximo Dispatch Android application enabling instant cab allocation, live driver tracking, and structured fleet dispatch logs.',
    featureDetails: [
      {
        title: 'Fleet & Driver Dispatch Console',
        description:
          'Fast cab booking creation and instant assignment to nearby available fleet drivers.',
      },
      {
        title: 'Live Driver Status & Map Tracking',
        description:
          'Real-time visibility across en-route, waiting, and completed passenger trips.',
      },
      {
        title: 'Operator Booking Logs',
        description:
          'Auditable trip records with pickup timestamps, fare summaries, and driver assignments.',
      },
    ],
    keyFeatures: [
      'Fleet & Driver Dispatch Console',
      'Real-Time Trip Allocation',
      'Live Driver Status Tracking',
      'Operator Booking & Fare Logs',
    ],
    verifiedTechnologies: ['Android', 'Google Maps SDK', 'Real-Time Dispatch API', 'Push Notifications'],
    galleryItems: [
      {
        title: 'Dispatcher Booking Console',
        caption: 'Official Taximo Dispatch screenshot from Google Play (com.taximo.dispatch).',
        viewType: 'primary-image',
        image: {
          src: '/images/portfolio/taximo-dispatch/screen-1.webp',
          width: 320,
          height: 581,
          alt: 'Taximo Dispatch Google Play screenshot 1',
          fit: 'contain',
        },
      },
      {
        title: 'Active Fleet & Map Assignment',
        caption: 'Driver allocation and real-time pickup routing screen.',
        viewType: 'mobile-flow',
        image: {
          src: '/images/portfolio/taximo-dispatch/screen-2.webp',
          width: 320,
          height: 581,
          alt: 'Taximo Dispatch Google Play screenshot 2',
          fit: 'contain',
        },
      },
      {
        title: 'Trip Status Monitoring',
        caption: 'Live trip progression and coordinator tracking tools.',
        viewType: 'interface-preview',
        image: {
          src: '/images/portfolio/taximo-dispatch/screen-3.webp',
          width: 333,
          height: 592,
          alt: 'Taximo Dispatch Google Play screenshot 3',
          fit: 'contain',
        },
      },
      {
        title: 'Dispatch History & Logs',
        caption: 'Completed trips and operational dispatch records.',
        viewType: 'architecture-overview',
        image: {
          src: '/images/portfolio/taximo-dispatch/screen-4.webp',
          width: 333,
          height: 592,
          alt: 'Taximo Dispatch Google Play screenshot 4',
          fit: 'contain',
        },
      },
    ],
    outcomesNote:
      'Live on Google Play Store (com.taximo.dispatch). Trip counts and fleet metrics are not fabricated.',
    hasVerifiedAssetsNote:
      'Official app icon and screenshots fetched directly from Google Play (com.taximo.dispatch).',
    visualVariant: 'taximo-dispatch',
  },
  {
    slug: 'taximo',
    title: 'Taximo',
    category: 'Taxi & Dispatch',
    platform: 'Android',
    frameType: 'mobile',
    iconUrl: '/images/portfolio/taximo/icon.webp',
    industry: 'On-Demand Ride Hailing & Passenger Mobility',
    externalUrl: 'https://play.google.com/store/apps/details?id=com.taximo',
    externalUrlLabel: 'View on Google Play',
    googlePlayUrl: 'https://play.google.com/store/apps/details?id=com.taximo',
    linkType: 'google-play',
    shortSummary:
      'A passenger-facing ride booking mobile application featuring live GPS tracking, fare estimates, and instant cab requests.',
    overview:
      'Taximo (com.taximo on Google Play) is the rider companion application paired with the Taximo mobility ecosystem, enabling passengers to pin pickup and drop locations, review transparent fare estimates, track arriving cabs live, and manage trip history.',
    heroImage: {
      src: '/images/portfolio/taximo/screen-1.webp',
      width: 439,
      height: 592,
      alt: 'Taximo passenger ride-hailing mobile app screenshot from Google Play Store',
      isIllustrativeMockup: false,
      fit: 'contain',
    },
    requirements: [
      'Provide fast map-based pickup and destination selection with real-time fare previews',
      'Show live driver arrival ETA, vehicle details, and active trip tracking on Android',
      'Support digital trip receipts, ride history, and rider safety tools',
    ],
    objectives: [
      'Deliver a dependable passenger booking journey integrated with Taximo fleet dispatch',
      'Keep booking steps minimal and legible across varied mobile screens',
    ],
    challengesList: [
      'Maintaining smooth GPS pin accuracy and live driver telemetry on mobile networks.',
      'Synchronizing ride state transitions cleanly between passenger and driver/dispatch apps.',
    ],
    challengesNote:
      'Regional city coverage and rider volume metrics remain confidential.',
    solutionApproach: [
      'Designed an interactive map-first booking flow with clear vehicle category selection and ETA indicators.',
      'Published Android production package under com.taximo.',
    ],
    solutionDelivered:
      'Delivered the Taximo passenger mobile app on Google Play (com.taximo) supporting instant ride requests, live route tracking, and trip history.',
    featureDetails: [
      {
        title: 'Instant Ride & Cab Booking',
        description:
          'Seamless pickup/dropoff pin selection with vehicle options and upfront fare estimates.',
      },
      {
        title: 'Live Route & ETA Tracking',
        description:
          'Real-time driver tracking from dispatch confirmation through drop-off.',
      },
      {
        title: 'Ride History & Receipts',
        description:
          'Organized past rides, invoice summaries, and direct customer support access.',
      },
    ],
    keyFeatures: [
      'Instant Ride & Cab Booking',
      'Live Route & ETA Tracking',
      'Transparent Fare Estimates',
      'Ride History & Digital Receipts',
    ],
    verifiedTechnologies: ['Android', 'Maps & Geolocation', 'Real-Time Socket Sync', 'REST APIs'],
    galleryItems: [
      {
        title: 'Ride Booking & Map View',
        caption: 'Official Taximo passenger app screenshot from Google Play (com.taximo).',
        viewType: 'primary-image',
        image: {
          src: '/images/portfolio/taximo/screen-1.webp',
          width: 439,
          height: 592,
          alt: 'Taximo Google Play screenshot 1',
          fit: 'contain',
        },
      },
      {
        title: 'Vehicle Options & Fare Preview',
        caption: 'Cab selection and route estimate screen.',
        viewType: 'mobile-flow',
        image: {
          src: '/images/portfolio/taximo/screen-2.webp',
          width: 439,
          height: 592,
          alt: 'Taximo Google Play screenshot 2',
          fit: 'contain',
        },
      },
      {
        title: 'Driver Arrival & Live Trip',
        caption: 'Live vehicle telemetry and driver details view.',
        viewType: 'interface-preview',
        image: {
          src: '/images/portfolio/taximo/screen-3.webp',
          width: 439,
          height: 592,
          alt: 'Taximo Google Play screenshot 3',
          fit: 'contain',
        },
      },
      {
        title: 'Trip History & Account Hub',
        caption: 'Past bookings and rider preferences screen.',
        viewType: 'architecture-overview',
        image: {
          src: '/images/portfolio/taximo/screen-4.webp',
          width: 439,
          height: 592,
          alt: 'Taximo Google Play screenshot 4',
          fit: 'contain',
        },
      },
    ],
    outcomesNote:
      'Live on Google Play Store (com.taximo). No fabricated user counts or ratings are published.',
    hasVerifiedAssetsNote:
      'Official app icon and screenshots fetched directly from Google Play (com.taximo).',
    visualVariant: 'taximo',
  },
  {
    slug: 'beego-live',
    title: 'Beego Live',
    category: 'Live Streaming Applications',
    platform: 'Android',
    frameType: 'mobile',
    iconUrl: '/images/beego-live-icon.png',
    association: 'Mrs. Goranti — Beego Live Streaming Mobile App',
    industry: 'Social Entertainment & Live Video Streaming',
    externalUrl:
      'https://play.google.com/store/apps/details?id=com.stackearn.beego.live&hl=en_IN',
    externalUrlLabel: 'View on Google Play',
    googlePlayUrl:
      'https://play.google.com/store/apps/details?id=com.stackearn.beego.live&hl=en_IN',
    linkType: 'google-play',
    shortSummary:
      'A live video streaming mobile application published on Google Play under the StackEarn package namespace.',
    overview:
      'Beego Live is a live video streaming mobile application published on the Google Play Store (com.stackearn.beego.live), engineered for hosts to broadcast live video streams while audiences discover rooms, send gifts, and engage in real time on Android.',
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
      'Maintaining readable live chat messages and interactive overlays over live video without obstructing the broadcaster stage.',
      'Structuring clean Android store compliance and release packaging under com.stackearn.beego.live.',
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
      'Live Video Broadcast Stage',
      'Real-Time Audience Chat & Gifts',
      'Creator Discovery Feed',
      'Published Play Store Build (com.stackearn.beego.live)',
    ],
    verifiedTechnologies: ['Android', 'Live Video Streaming', 'Real-Time Chat', 'REST APIs'],
    galleryItems: [
      {
        title: 'BeeGO Live App Visual',
        caption:
          'BeeGO Live mobile presentation featuring live broadcast viewing, interactive chat, and creator discovery.',
        viewType: 'primary-image',
        image: {
          src: '/assets/aistudio/image_93978ed1.png',
          width: 1442,
          height: 1156,
          alt: 'BeeGO Live mobile streaming visual',
          fit: 'contain',
        },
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
    ],
    outcomesNote:
      'Published package com.stackearn.beego.live. Download counts and engagement metrics are not fabricated.',
    hasVerifiedAssetsNote:
      'Official Beego Live icon and promotional app screens stored locally under verified StackEarn project assets.',
    visualVariant: 'beego-live',
  },
  {
    slug: 'tradezeeni',
    title: 'TradeZeeni',
    category: 'Trading Applications',
    platform: 'Android',
    frameType: 'mobile',
    iconUrl: '/images/portfolio/tradezeeni/icon.webp',
    industry: 'FinTech & Trading Market Platforms',
    externalUrl: 'https://play.google.com/store/apps/details?id=com.bt_trade_zeeni',
    externalUrlLabel: 'View on Google Play',
    googlePlayUrl: 'https://play.google.com/store/apps/details?id=com.bt_trade_zeeni',
    linkType: 'google-play',
    shortSummary:
      'A mobile trading and market insights application offering watchlists, price movement views, and structured portfolio tools.',
    overview:
      'TradeZeeni (com.bt_trade_zeeni on Google Play) gives traders and market participants a clean Android interface to monitor market watchlists, inspect live instrument performance, track portfolios, and manage trade alerts efficiently.',
    heroImage: {
      src: '/images/portfolio/tradezeeni/screen-1.webp',
      width: 280,
      height: 592,
      alt: 'TradeZeeni Google Play trading mobile application screenshot',
      isIllustrativeMockup: false,
      fit: 'contain',
    },
    requirements: [
      'Render structured market watchlists, numerical pricing, and trend views clearly on mobile',
      'Organize portfolio holdings, alerts, and analysis modules cleanly without visual clutter',
      'Package and release production Android builds on Google Play (com.bt_trade_zeeni)',
    ],
    objectives: [
      'Provide traders fast access to instrument data and market tracking tools on Android',
      'Ensure readable financial typography and responsive interaction states',
    ],
    challengesList: [
      'Presenting high-density market figures cleanly within narrow smartphone screen widths.',
      'Maintaining crisp UI responsiveness during rapid data refreshes.',
    ],
    challengesNote:
      'Financial partner feeds and user account activity remain confidential.',
    solutionApproach: [
      'Built structured mobile cards with tabular-aligned financial readouts and clean watchlist navigation.',
      'Packaged production Android release under com.bt_trade_zeeni.',
    ],
    solutionDelivered:
      'Delivered the TradeZeeni Android trading application on Google Play (com.bt_trade_zeeni) with clean watchlists, market analytics, and portfolio views.',
    featureDetails: [
      {
        title: 'Market Watchlists & Trends',
        description:
          'Clean tabular instrument monitoring with real-time market status views.',
      },
      {
        title: 'Interactive Charting & Analysis',
        description:
          'Mobile-friendly visual price tracking and research modules.',
      },
      {
        title: 'Portfolio & Alert Tracking',
        description:
          'Structured positions overview paired with customizable market alerts.',
      },
    ],
    keyFeatures: [
      'Market Insights & Watchlists',
      'Real-Time Price & Chart Views',
      'Portfolio & Position Tracking',
      'Market Alerts & Notifications',
    ],
    verifiedTechnologies: ['Android', 'Market Data APIs', 'Charts & Analytics', 'REST Services'],
    galleryItems: [
      {
        title: 'TradeZeeni Market Dashboard',
        caption: 'Official TradeZeeni Google Play screenshot (com.bt_trade_zeeni).',
        viewType: 'primary-image',
        image: {
          src: '/images/portfolio/tradezeeni/screen-1.webp',
          width: 280,
          height: 592,
          alt: 'TradeZeeni Google Play screenshot 1',
          fit: 'contain',
        },
      },
      {
        title: 'Watchlists & Analytics',
        caption: 'Structured instrument list and price insights screen.',
        viewType: 'mobile-flow',
        image: {
          src: '/images/portfolio/tradezeeni/screen-2.webp',
          width: 280,
          height: 592,
          alt: 'TradeZeeni Google Play screenshot 2',
          fit: 'contain',
        },
      },
      {
        title: 'Chart & Performance Views',
        caption: 'Detailed trading metrics and market trends screen.',
        viewType: 'interface-preview',
        image: {
          src: '/images/portfolio/tradezeeni/screen-3.webp',
          width: 324,
          height: 592,
          alt: 'TradeZeeni Google Play screenshot 3',
          fit: 'contain',
        },
      },
      {
        title: 'Account & Trading Tools',
        caption: 'Portfolio tracking and utility settings screen.',
        viewType: 'architecture-overview',
        image: {
          src: '/images/portfolio/tradezeeni/screen-4.webp',
          width: 280,
          height: 592,
          alt: 'TradeZeeni Google Play screenshot 4',
          fit: 'contain',
        },
      },
    ],
    outcomesNote:
      'Published on Google Play Store (com.bt_trade_zeeni). Financial return promises or user metrics are never fabricated.',
    hasVerifiedAssetsNote:
      'Official app icon and screenshots fetched directly from Google Play (com.bt_trade_zeeni).',
    visualVariant: 'tradezeeni',
  },
  {
    slug: 'shorts-downloader',
    title: 'Shorts Downloader',
    category: 'Video Utility Applications',
    platform: 'Android',
    frameType: 'mobile',
    iconUrl: '/images/portfolio/shorts-downloader/icon.webp',
    industry: 'Mobile Media Utilities',
    externalUrl:
      'https://play.google.com/store/apps/details?id=com.stackearn.shorts_downloader&hl=en_IN',
    externalUrlLabel: 'View on Google Play',
    googlePlayUrl:
      'https://play.google.com/store/apps/details?id=com.stackearn.shorts_downloader&hl=en_IN',
    linkType: 'google-play',
    shortSummary:
      'A lightweight Android video utility app for saving, organizing, and playing short-form video clips offline.',
    overview:
      'Shorts Downloader (com.stackearn.shorts_downloader on Google Play) is a fast, utility-focused Android application built for smooth link detection, background download queuing, local gallery organization, and offline playback.',
    heroImage: {
      src: '/images/portfolio/shorts-downloader/screen-1.webp',
      width: 540,
      height: 960,
      alt: 'Shorts Downloader Google Play screenshot showing quick link paste and media save tools',
      isIllustrativeMockup: false,
      fit: 'contain',
    },
    requirements: [
      'Detect and parse supported short-video links cleanly in a single tap',
      'Manage background video downloads reliably without freezing the UI',
      'Include an integrated offline video library and local player',
    ],
    objectives: [
      'Keep app startup fast and storage footprint lightweight on budget and flagship Android phones',
      'Maintain Google Play Store compliance under com.stackearn.shorts_downloader',
    ],
    challengesList: [
      'Handling Android scoped storage permissions cleanly across Android 11–15 devices.',
      'Managing reliable download queue recovery when mobile networks drop mid-transfer.',
    ],
    challengesNote:
      'Usage analytics remain internal and are not extrapolated publicly.',
    solutionApproach: [
      'Implemented scoped-storage compliant media saving and resilient background worker queues.',
      'Published Android production release under com.stackearn.shorts_downloader.',
    ],
    solutionDelivered:
      'Delivered the Shorts Downloader Android application on Google Play featuring one-tap link parsing, download queuing, and a built-in offline media library.',
    featureDetails: [
      {
        title: 'Fast Short-Video Link Parsing',
        description:
          'Clipboard detection and one-tap queue initiation with clear download progress.',
      },
      {
        title: 'Built-in Media Library & Player',
        description:
          'Organizes saved clips locally with smooth offline playback and file management.',
      },
      {
        title: 'Background Download Manager',
        description:
          'Scoped-storage compliant download queues engineered for Android reliability.',
      },
    ],
    keyFeatures: [
      'Fast Short-Video Link Parsing',
      'One-Tap Offline Save Manager',
      'Built-in Media Library & Player',
      'Lightweight Background Queue',
    ],
    verifiedTechnologies: ['Android', 'Scoped Storage', 'Media Player', 'Background Workers'],
    galleryItems: [
      {
        title: 'Quick Link & Download Screen',
        caption: 'Official Shorts Downloader Google Play screenshot (com.stackearn.shorts_downloader).',
        viewType: 'primary-image',
        image: {
          src: '/images/portfolio/shorts-downloader/screen-1.webp',
          width: 540,
          height: 960,
          alt: 'Shorts Downloader Google Play screenshot 1',
          fit: 'contain',
        },
      },
      {
        title: 'Multi-Clip Queue & Progress',
        caption: 'Active download monitoring and fast media saving.',
        viewType: 'mobile-flow',
        image: {
          src: '/images/portfolio/shorts-downloader/screen-2.webp',
          width: 540,
          height: 960,
          alt: 'Shorts Downloader Google Play screenshot 2',
          fit: 'contain',
        },
      },
      {
        title: 'Saved Library & Offline Player',
        caption: 'Local clip organization and instant playback view.',
        viewType: 'interface-preview',
        image: {
          src: '/images/portfolio/shorts-downloader/screen-3.webp',
          width: 540,
          height: 960,
          alt: 'Shorts Downloader Google Play screenshot 3',
          fit: 'contain',
        },
      },
      {
        title: 'Format & Utility Controls',
        caption: 'Simple preferences and file management tools.',
        viewType: 'architecture-overview',
        image: {
          src: '/images/portfolio/shorts-downloader/screen-4.webp',
          width: 540,
          height: 960,
          alt: 'Shorts Downloader Google Play screenshot 4',
          fit: 'contain',
        },
      },
    ],
    outcomesNote:
      'Published on Google Play Store (com.stackearn.shorts_downloader). Download counts are never fabricated.',
    hasVerifiedAssetsNote:
      'Official app icon and screenshots fetched directly from Google Play (com.stackearn.shorts_downloader).',
    visualVariant: 'shorts-downloader',
  },
  {
    slug: 'tirthankara',
    title: 'Tirthankara',
    category: 'E-Commerce & Multi-Vendor',
    platform: 'Web',
    frameType: 'browser',
    client: 'Mrs. Ruby Jain — Director, Tirthankara',
    industry: 'Food Industry & Artisanal Lifestyle E-commerce',
    externalUrl: 'https://tirthankara.shop/',
    externalUrlLabel: 'Visit Live Website (tirthankara.shop)',
    websiteUrl: 'https://tirthankara.shop/',
    linkType: 'website',
    shortSummary:
      'A branded online shopping platform for handcrafted gourmet delicacies, artisan chocolates, desi ghee, and natural soaps.',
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
      'Gourmet Delicacies, Chocolates & Desi Ghee',
      'Natural Handmade Soaps Catalog',
      'Responsive Storefront & Checkout',
      'Live Storefront at tirthankara.shop',
    ],
    verifiedTechnologies: ['E-commerce Web Platform', 'Responsive Storefront UI', 'Online Checkout'],
    galleryItems: [
      {
        title: 'Tirthankara Brand & Product Banner',
        caption:
          'Tirthankara storefront product presentation featuring spices, handmade soaps, khakhra, and artisanal sweets.',
        viewType: 'primary-image',
        image: {
          src: '/assets/aistudio/image_c0a8fdac.png',
          width: 1500,
          height: 1016,
          alt: 'Tirthankara official storefront banner',
          fit: 'contain',
        },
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
    ],
    outcomesNote:
      'Live storefront operating at tirthankara.shop. Specific conversion or revenue metrics are kept confidential.',
    hasVerifiedAssetsNote:
      'Tirthankara product showcase graphic linked to the live storefront at tirthankara.shop.',
    visualVariant: 'tirthankara',
  },
  {
    slug: 'ethno-shop',
    title: 'Ethno Shop',
    category: 'E-Commerce & Multi-Vendor',
    platform: 'Web & Mobile (Shopify)',
    frameType: 'browser',
    industry: 'Ethnic Fashion & D2C E-Commerce',
    linkType: 'none',
    shortSummary:
      'A modern e-commerce website and mobile shopping solution powered by Shopify APIs, offering a seamless multi-device buying experience.',
    overview:
      'Ethno Shop is a D2C ethnic fashion storefront and companion mobile shopping architecture powered by Shopify APIs—integrating product catalog variants, real-time inventory synchronization, discount engine rules, and streamlined checkout flows.',
    heroImage: {
      src: '/images/industry-ecommerce-platform.jpg',
      width: 1376,
      height: 768,
      alt: 'E-commerce storefront catalog, variant selection, and mobile shopping architecture',
      isIllustrativeMockup: true,
      fit: 'cover',
    },
    requirements: [
      'Synchronize Shopify product catalogs, size/color variants, and inventory stock levels cleanly across web and mobile',
      'Support discount codes, promotional banners, and seasonal collection merchandising',
      'Connect customer order tracking and storefront analytics without duplicate manual data entry',
    ],
    objectives: [
      'Create a visually rich ethnic fashion storefront with fast category browsing',
      'Unify web storefront and mobile app inventory through Shopify Storefront APIs',
    ],
    challengesList: [
      'Handling multi-variant apparel SKUs (size, fabric, color) cleanly with fast filter latency.',
      'Keeping cart state and promotional discounts synchronized between storefront and checkout.',
    ],
    challengesNote:
      'Storefront domain link and internal GMV metrics are omitted where external links are unpublished.',
    solutionApproach: [
      'Connected Shopify Storefront & Admin APIs to custom responsive merchandising templates.',
      'Built streamlined cart drawers, coupon validation, and order sync workflows.',
    ],
    solutionDelivered:
      'Engineered an integrated Shopify-backed web and mobile shopping architecture covering product variants, inventory sync, orders, and promotions.',
    featureDetails: [
      {
        title: 'Shopify API Integration',
        description:
          'Unified catalog, variant, customer, and order synchronization via Shopify APIs.',
      },
      {
        title: 'Product Catalog & Variants',
        description:
          'Category filters across sarees, kurtis, lehengas, suits, and accessories.',
      },
      {
        title: 'Discounts & Store Sync',
        description:
          'Real-time promotional pricing, coupon handling, and inventory accuracy.',
      },
    ],
    keyFeatures: [
      'Shopify API Integration',
      'Product Catalog & Variants',
      'Orders, Customers & Inventory',
      'Discounts, Offers & Store Synchronization',
    ],
    verifiedTechnologies: ['Shopify APIs', 'React / Next.js', 'Mobile Storefront', 'Payment Sync'],
    galleryItems: [
      {
        title: 'Storefront Catalog & Mobile Checkout',
        caption: 'E-commerce merchandising and mobile companion layout.',
        viewType: 'primary-image',
        image: {
          src: '/images/industry-ecommerce-platform.jpg',
          width: 1376,
          height: 768,
          alt: 'E-commerce storefront and mobile catalog experience',
          fit: 'cover',
        },
      },
    ],
    outcomesNote:
      'Delivered as a Shopify-powered web and mobile commerce architecture. No unverified sales claims are published.',
    hasVerifiedAssetsNote:
      'Clean architectural commerce preview frame shown; live external URL is omitted until verified public link is added in Admin.',
    visualVariant: 'ethno-shop',
  },
  {
    slug: 'offers-coupon-platform',
    title: 'Offers & Coupon Platform',
    category: 'Multi-Vendor Platform',
    platform: 'Web & Mobile Marketplace',
    frameType: 'browser',
    industry: 'Local Deals, Multi-Vendor Marketplace & Loyalty Rewards',
    linkType: 'none',
    shortSummary:
      'A multi-vendor marketplace for managing local business offers, digital coupons, customer rewards, and salesperson onboarding.',
    overview:
      'The Offers & Coupon Platform connects merchants, field salespersons, and everyday shoppers in a structured multi-vendor marketplace—handling KYC-verified vendor onboarding, deal publishing, QR-based coupon redemption, and settlement tracking.',
    heroImage: {
      src: '/images/tirthankara-ecommerce-platform-showcase.jpg',
      width: 1376,
      height: 768,
      alt: 'Multi-vendor web portal showcasing offers, merchant categories, and redemption workflows',
      isIllustrativeMockup: true,
      fit: 'cover',
    },
    requirements: [
      'Support distinct dashboards for Super Admins, Field Salespersons, Vendors, and Customers',
      'Verify business KYC documents before activating merchant offer listings',
      'Provide fast QR-code coupon redemption at point-of-sale counters across categories',
    ],
    objectives: [
      'Enable local merchants across dining, shopping, healthcare, and services to publish verified deals',
      'Track salesperson onboarding performance and coupon redemption audits transparently',
    ],
    challengesList: [
      'Preventing duplicate coupon redemptions while keeping QR verification instant at retail counters.',
      'Structuring multi-role commission and vendor approval pipelines cleanly.',
    ],
    challengesNote:
      'Client branding and commercial transaction volumes remain confidential.',
    solutionApproach: [
      'Built role-segregated portals for vendor KYC, campaign scheduling, and salesperson referrals.',
      'Implemented single-use signed QR voucher redemption with instant validation feedback.',
    ],
    solutionDelivered:
      'Engineered a multi-vendor offers and coupon ecosystem uniting merchant KYC onboarding, deal discovery, salesperson tracking, and QR redemption.',
    featureDetails: [
      {
        title: 'Vendor Onboarding & KYC Verification',
        description:
          'Structured merchant registration with document approval and salesperson attribution.',
      },
      {
        title: 'Offers & Coupon Management',
        description:
          'Category-tagged local discounts, validity windows, and redemption caps.',
      },
      {
        title: 'QR-Based Redemption',
        description:
          'Instant in-store QR scanning with audit logs for merchants and customers.',
      },
    ],
    keyFeatures: [
      'Vendor Onboarding & KYC Verification',
      'Offers & Coupon Management',
      'QR-Based Redemption',
      'Business & Vendor Profile Management',
    ],
    verifiedTechnologies: ['Next.js / React', 'Node.js APIs', 'QR Validation', 'RBAC Marketplace'],
    galleryItems: [
      {
        title: 'Multi-Vendor Offers Showcase',
        caption: 'Marketplace discovery layout with merchant deal categories and QR workflows.',
        viewType: 'primary-image',
        image: {
          src: '/images/tirthankara-ecommerce-platform-showcase.jpg',
          width: 1376,
          height: 768,
          alt: 'Multi-vendor offers and coupon marketplace preview',
          fit: 'cover',
        },
      },
    ],
    outcomesNote:
      'Architecture delivered for multi-vendor coupon operations without unverified usage figures.',
    hasVerifiedAssetsNote:
      'Structured browser preview representing the multi-vendor marketplace workflow.',
    visualVariant: 'offers-coupon',
  },
  {
    slug: 'rihanta-estates',
    title: 'Rihanta Estates',
    category: 'Real Estate Website',
    platform: 'Web',
    frameType: 'browser',
    client: 'Pawan Jain — Director, Rihanta Estates',
    industry: 'Real Estate & Property Discovery',
    externalUrl: 'https://rihanta-estates.vercel.app/',
    externalUrlLabel: 'Visit Live Website (rihanta-estates.vercel.app)',
    websiteUrl: 'https://rihanta-estates.vercel.app/',
    linkType: 'website',
    shortSummary:
      'A real estate digital platform for property discovery, Jaipur residential plots presentation, and buyer enquiries.',
    overview:
      'Rihanta Estates is a modern real estate web platform built for Director Pawan Jain to present residential and commercial property offerings, establish trustworthy online credibility, and simplify buyer discovery across devices.',
    heroImage: {
      src: '/assets/aistudio/image_e8663e9e.png',
      width: 3016,
      height: 1206,
      alt: 'Rihanta Estates live website hero banner featuring residential plots messaging and enquiry controls',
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
        description: 'Hosted on Vercel infrastructure for rapid initial page delivery.',
      },
    ],
    keyFeatures: [
      'Property Discovery & Listings Layout',
      'Direct Buyer Enquiry & Call Triggers',
      'Responsive Desktop & Mobile Design',
      'Live Vercel Edge Deployment',
    ],
    verifiedTechnologies: ['Web Application', 'Responsive Frontend', 'Vercel Hosting'],
    galleryItems: [
      {
        title: 'Rihanta Estates Live Website Banner',
        caption:
          'Live Rihanta Estates hero showcase highlighting residential and investment plot options in Jaipur.',
        viewType: 'primary-image',
        image: {
          src: '/assets/aistudio/image_e8663e9e.png',
          width: 3016,
          height: 1206,
          alt: 'Rihanta Estates live website screenshot',
          fit: 'contain',
        },
      },
      {
        title: 'Buyer Discovery Experience',
        caption: 'Structured property information hierarchy tailored for real estate shoppers.',
        viewType: 'interface-preview',
        image: {
          src: '/images/rihanta-estates-real-estate-website.jpg',
          width: 1376,
          height: 768,
          alt: 'Desktop property showcase mockup for Rihanta Estates listings',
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
    slug: 'jeeva-estates',
    title: 'Jeeva Estates',
    category: 'Real Estate Website',
    platform: 'Web',
    frameType: 'browser',
    industry: 'Real Estate & Digital Property Services',
    externalUrl: 'https://jivaestates.vercel.app/',
    externalUrlLabel: 'Visit Live Website (jivaestates.vercel.app)',
    websiteUrl: 'https://jivaestates.vercel.app/',
    linkType: 'website',
    shortSummary:
      'A real estate website designed to present residential, commercial, and land property advisory services.',
    overview:
      'Jeeva Estates (jivaestates.vercel.app) is a dedicated real estate website crafted to communicate property-related information, advisory services, and digital property insights with clear, accessible navigation across devices.',
    heroImage: {
      src: '/assets/aistudio/image_91b733f9.png',
      width: 2896,
      height: 1304,
      alt: 'Jiva Estates live website hero banner featuring residential architecture and property navigation',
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
    challengesNote: 'Internal client specifications remain private.',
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
        description: 'Hosted on Vercel cloud infrastructure at jivaestates.vercel.app.',
      },
    ],
    keyFeatures: [
      'Residential & Commercial Property Views',
      'Advisory & Buyer Enquiry CTAs',
      'Mobile-Responsive Web Architecture',
      'Live Vercel Edge Deployment',
    ],
    verifiedTechnologies: ['Web Application', 'Responsive Frontend', 'Vercel Hosting'],
    galleryItems: [
      {
        title: 'Jiva Estates Live Hero Banner',
        caption:
          'Live Jiva Estates hero interface showcasing residential, commercial, and land investment positioning.',
        viewType: 'primary-image',
        image: {
          src: '/assets/aistudio/image_91b733f9.png',
          width: 2896,
          height: 1304,
          alt: 'Jeeva Estates live hero website screenshot',
          fit: 'contain',
        },
      },
      {
        title: 'Property Discovery & CRM Portal',
        caption: 'Architectural web preview tailored for property discovery and buyer enquiries.',
        viewType: 'interface-preview',
        image: {
          src: '/images/industry-real-estate-software.jpg',
          width: 1376,
          height: 768,
          alt: 'Real estate property discovery portal and buyer enquiry interface',
          fit: 'cover',
        },
      },
    ],
    outcomesNote:
      'Deployed at jivaestates.vercel.app. No unverified business metrics or traffic figures are invented.',
    hasVerifiedAssetsNote:
      'Live Jeeva Estates website screenshot linked to jivaestates.vercel.app.',
    visualVariant: 'jeeva-estates',
  },
  {
    slug: 'inspection-management-system',
    title: 'Inspection Management System',
    category: 'Inspection Systems',
    platform: 'Web Dashboard & Mobile Audit',
    frameType: 'dashboard',
    industry: 'Field Audits, Quality Assurance & Compliance',
    linkType: 'none',
    shortSummary:
      'A centralized inspection and compliance software system supporting field checklists, photo evidence logs, and automated PDF reports.',
    overview:
      'The Inspection Management System streamlines site, facility, and asset inspections—replacing paper clipboards with customizable checklist templates, timestamped evidence photos, defect severity tagging, and executive compliance reporting dashboards.',
    heroImage: {
      src: '/images/stackearn-ai-it-solutions-hero.jpg',
      width: 1376,
      height: 768,
      alt: 'Inspection Management System executive analytics and workflow dashboard preview',
      isIllustrativeMockup: true,
      fit: 'cover',
    },
    requirements: [
      'Enable field inspectors to complete structured multi-point audit checklists efficiently',
      'Attach photographic defect evidence with severity flags and follow-up assignees',
      'Generate unified compliance audit trails and summary PDF reports for supervisors',
    ],
    objectives: [
      'Standardize inspection reporting accuracy across sites and audit teams',
      'Provide leadership instant visibility into pending corrective actions',
    ],
    challengesList: [
      'Managing large photo uploads alongside rapid form entry for field personnel.',
      'Enforcing role-based approvals between inspectors, site managers, and reviewers.',
    ],
    challengesNote:
      'Enterprise client details and confidential audit records remain private.',
    solutionApproach: [
      'Designed dynamic JSON-driven checklist builders paired with status-tracked remediation workflows.',
      'Implemented role-based review queues and structured executive reporting dashboards.',
    ],
    solutionDelivered:
      'Delivered an end-to-end digital inspection & audit platform covering field checklists, photo evidence, remediation workflows, and compliance reports.',
    featureDetails: [
      {
        title: 'Digital Field Checklists',
        description:
          'Configurable pass/fail criteria, scoring weights, and mandatory photo prompts.',
      },
      {
        title: 'Defect Tagging & Corrective Tasks',
        description:
          'Assign flagged issues directly to site teams with deadline tracking.',
      },
      {
        title: 'Compliance Reports & Audit Trail',
        description:
          'Timestamped inspector logs and exportable executive inspection summaries.',
      },
    ],
    keyFeatures: [
      'Digital Field Inspection Checklists',
      'Photo Evidence & Defect Tagging',
      'Corrective Action Assignment',
      'Compliance Summary & Audit Logs',
    ],
    verifiedTechnologies: ['Next.js', 'TypeScript', 'Node.js APIs', 'PostgreSQL', 'RBAC'],
    galleryItems: [
      {
        title: 'Executive Audit Dashboard',
        caption: 'Centralized oversight for inspection schedules, flagged defects, and audit status.',
        viewType: 'primary-image',
        image: {
          src: '/images/stackearn-ai-it-solutions-hero.jpg',
          width: 1376,
          height: 768,
          alt: 'Inspection system operational dashboard',
          fit: 'cover',
        },
      },
    ],
    outcomesNote:
      'Engineered for reliable operational compliance workflows without fabricated audit percentages.',
    hasVerifiedAssetsNote:
      'Full-width dashboard preview representing the Inspection Management System architecture.',
    visualVariant: 'inspection-system',
  },
  {
    slug: 'property-visitor-management',
    title: 'Property & Visitor Management App',
    category: 'Society Management',
    platform: 'Android & Web Dashboard',
    frameType: 'dashboard',
    industry: 'Property Operations & Visitor Workflows',
    linkType: 'none',
    shortSummary:
      'A unified property oversight and gate visitor management system for unit directories, entry passes, and security staff.',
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
      'Structured mobile application and dashboard workflow covering property management oversight and visitor entry screens.',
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
      'Visitor Gate Pass Verification',
      'Unit & Resident Directory',
      'Entry & Exit Timestamp Logs',
      'Admin Operations Dashboard',
    ],
    verifiedTechnologies: ['Android', 'Next.js Dashboard', 'REST APIs', 'Role Access'],
    galleryItems: [
      {
        title: 'Visitor Pass & Unit Directory UI',
        caption:
          'Illustrative architectural presentation combining mobile visitor pass scanning with unit directory oversight.',
        viewType: 'primary-image',
        image: {
          src: '/images/property-visitor-management-showcase.jpg',
          width: 1376,
          height: 768,
          alt: 'Property and visitor management UI',
          fit: 'cover',
        },
      },
    ],
    outcomesNote:
      'Neutral architectural portfolio project without fabricated client names or usage metrics.',
    hasVerifiedAssetsNote:
      'Illustrative architectural visualization representing property and visitor workflows.',
    visualVariant: 'property-visitor',
  },
  {
    slug: 'live-streaming-platform-suite',
    title: 'Live Streaming & Social Entertainment Platform',
    category: 'Live Streaming Applications',
    platform: 'Android, Web Admin & Backend',
    frameType: 'dashboard',
    industry: 'Interactive Media & Creator Economy',
    linkType: 'none',
    shortSummary:
      'An independent multi-role live video streaming, agency management, and real-time virtual economy backend & admin ecosystem.',
    overview:
      'Built as a scalable foundational platform for live entertainment apps, this system combines low-latency video streaming rooms, host/agency hierarchy administration, coin wallet settlements, moderation queues, and live KPI dashboards.',
    heroImage: {
      src: '/images/industry-live-streaming-apps.jpg',
      width: 1376,
      height: 768,
      alt: 'Live Streaming and Social Entertainment Platform multi-host video and backend visualization',
      isIllustrativeMockup: true,
      fit: 'cover',
    },
    requirements: [
      'Orchestrate multi-host live video rooms alongside real-time chat and animated virtual gifting',
      'Provide admin & agency portals for host onboarding, commission tracking, and content moderation',
    ],
    objectives: [
      'Deliver reusable, low-latency streaming backend services capable of scaling concurrent rooms',
      'Keep creator settlement ledgers auditable and transparent',
    ],
    challengesList: [
      'Scaling WebSocket room broadcasts and gift bursts cleanly under peak live viewer load.',
      'Maintaining strict moderation tools alongside zero-downtime coin wallet updates.',
    ],
    challengesNote:
      'Represents independent full-stack streaming infrastructure separate from branded Play Store releases.',
    solutionApproach: [
      'Separated media signaling workers from transactional billing ledgers and admin moderation panels.',
      'Designed real-time socket clustering and role-based host/agency management dashboards.',
    ],
    solutionDelivered:
      'Engineered a complete live streaming platform suite combining real-time video APIs, gifting wallets, and administrative control panels.',
    featureDetails: [
      {
        title: 'Low-Latency Live Video Broadcast',
        description: 'Scalable room orchestration for solo, co-host, and PK video streams.',
      },
      {
        title: 'Agency & Host Settlement Dashboards',
        description: 'Transparent tracking for host hours, virtual coin earnings, and payouts.',
      },
    ],
    keyFeatures: [
      'Low-Latency Live Video Rooms',
      'Interactive Moderation & Gifting',
      'Agency & Host Settlement Admin',
      'Scalable WebSocket & Media APIs',
    ],
    verifiedTechnologies: ['Node.js', 'WebRTC / Socket.IO', 'Flutter', 'MongoDB', 'Redis'],
    galleryItems: [
      {
        title: 'Streaming Platform Architecture',
        caption: 'Live streaming room orchestration and administrative portal view.',
        viewType: 'primary-image',
        image: {
          src: '/images/industry-live-streaming-apps.jpg',
          width: 1376,
          height: 768,
          alt: 'Live streaming platform architecture showcase',
          fit: 'cover',
        },
      },
    ],
    outcomesNote:
      'Production-ready architecture platform supporting branded mobile streaming launches.',
    hasVerifiedAssetsNote:
      'Architecture preview frame representing independent live streaming backend & admin systems.',
    visualVariant: 'platform-suite',
  },
  {
    slug: 'social-audio-chat-platform',
    title: 'Social Audio Chat Room Platform',
    category: 'Social Audio & Communication',
    platform: 'Android & Real-Time Backend',
    frameType: 'mobile',
    industry: 'Voice Communities & Real-Time Audio',
    linkType: 'none',
    shortSummary:
      'An independent social audio chat room platform designed for voice rooms, speaker queues, coin ledgers, and agency moderation.',
    overview:
      'A modular social audio engineering platform built to power multi-seat voice party rooms, mic-permission controls, music/room ambience, virtual gifts, and community clubs across Android and scalable Node.js WebSocket backends.',
    heroImage: {
      src: '/images/bindash-voice-party-room-mobile-app.jpg',
      width: 1376,
      height: 768,
      alt: 'Social Audio Chat Room Platform speaker seat grid and audio UI preview',
      isIllustrativeMockup: true,
      fit: 'cover',
    },
    requirements: [
      'Provide configurable 6-to-12 seat audio rooms with clear speaking-wave indicators',
      'Support room locks, mic-request queues, in-room text chat, and coin gifting',
    ],
    objectives: [
      'Separate voice-room orchestration cleanly from heavy video pipelines for low bandwidth efficiency',
      'Give community managers granular moderation and room ranking controls',
    ],
    challengesList: [
      'Synchronizing rapid speaker seat swaps and mic mute states across all connected listeners.',
      'Optimizing audio room stability on variable 3G/4G mobile networks.',
    ],
    challengesNote:
      'Independent platform engineering project distinct from single-client Play Store builds.',
    solutionApproach: [
      'Built lightweight room-state WebSocket sync paired with modular seat-grid mobile UI components.',
      'Integrated virtual coin transaction ledgers and real-time room moderation.',
    ],
    solutionDelivered:
      'Delivered an independent social audio chat room platform architecture ready for white-label voice community launches.',
    featureDetails: [
      {
        title: 'Configurable Speaker Seat Grids',
        description: 'Support for host seats, guest invitations, and live speaking indicators.',
      },
      {
        title: 'Speaker Queue & Mic Permissions',
        description: 'Smooth listener-to-speaker handoff and instant host mute controls.',
      },
    ],
    keyFeatures: [
      'Multi-Seat Voice Party Rooms',
      'Speaker Queue & Mic Permissions',
      'Virtual Gifts & Coin Ledger',
      'Agency Community Controls',
    ],
    verifiedTechnologies: ['Android / Flutter', 'WebSockets', 'Voice SDK', 'Node.js', 'MongoDB'],
    galleryItems: [
      {
        title: 'Audio Party Room Seat Architecture',
        caption: 'Voice chat speaker grid and room moderation layout.',
        viewType: 'primary-image',
        image: {
          src: '/images/bindash-voice-party-room-mobile-app.jpg',
          width: 1376,
          height: 768,
          alt: 'Social audio chat room grid UI',
          fit: 'cover',
        },
      },
    ],
    outcomesNote:
      'Modular social audio framework supporting real-time multi-user room deployments.',
    hasVerifiedAssetsNote:
      'Architectural showcase representing the independent Social Audio Chat Room Platform.',
    visualVariant: 'platform-suite',
  },
  {
    slug: 'multi-platform-shorts-downloader',
    title: 'Multi-Platform Shorts Downloader',
    category: 'Video Utility Applications',
    platform: 'Android & Media Engine',
    frameType: 'mobile',
    industry: 'Mobile Content & Offline Video Utilities',
    linkType: 'none',
    shortSummary:
      'An independent multi-source short-video parsing, quality selection, and offline media organizer application engine.',
    overview:
      'Engineered as a cross-source Android media utility suite, Multi-Platform Shorts Downloader features smart URL recognition, multi-resolution format selection, background queue management, and a clean offline video player.',
    heroImage: {
      src: '/images/portfolio/shorts-downloader/screen-2.webp',
      width: 540,
      height: 960,
      alt: 'Multi-Platform Shorts Downloader queue and resolution manager preview',
      isIllustrativeMockup: false,
      fit: 'contain',
    },
    requirements: [
      'Recognize supported short-form video URLs automatically and resolve clean stream metadata',
      'Allow users to pick target resolutions and queue concurrent background downloads safely',
    ],
    objectives: [
      'Maintain high reliability across Android device memory profiles and scoped storage rules',
      'Deliver a clean, distraction-free offline video playback library',
    ],
    challengesList: [
      'Handling diverse media container formats cleanly across mobile hardware decoders.',
      'Recovering paused transfers gracefully across mobile connectivity switches.',
    ],
    challengesNote:
      'Independent utility architecture complementing StackEarn’s published Play Store media tools.',
    solutionApproach: [
      'Modularized URL resolver adapters from background download workers and local media indexing.',
      'Implemented smooth offline gallery browsing with lightweight storage indexing.',
    ],
    solutionDelivered:
      'Built an extensible multi-source short-video utility engine featuring link detection, resolution selection, and local playback.',
    featureDetails: [
      {
        title: 'Multi-Source URL Detection',
        description: 'Fast clipboard & share-sheet link recognition for short clips.',
      },
      {
        title: 'Resolution Selection & Queueing',
        description: 'Clean background worker queue supporting pause, resume, and retry.',
      },
    ],
    keyFeatures: [
      'Multi-Source Short URL Detection',
      'Resolution Selection & Queueing',
      'Local Storage Media Organizer',
      'Lightweight Offline Playback',
    ],
    verifiedTechnologies: ['Android SDK', 'WorkManager', 'ExoPlayer', 'Scoped Storage API'],
    galleryItems: [
      {
        title: 'Download Queue & Media Organizer',
        caption: 'Active queue management and offline short-video playback interface.',
        viewType: 'primary-image',
        image: {
          src: '/images/portfolio/shorts-downloader/screen-2.webp',
          width: 540,
          height: 960,
          alt: 'Shorts downloader media queue preview',
          fit: 'contain',
        },
      },
    ],
    outcomesNote:
      'Modular media utility codebase supporting Android video workflow tools.',
    hasVerifiedAssetsNote:
      'Verified mobile utility interface preview.',
    visualVariant: 'shorts-downloader',
  },
  {
    slug: 'trading-market-python-app',
    title: 'Trading Market App (Python Engine)',
    category: 'Trading Applications',
    platform: 'Python & Desktop / API',
    frameType: 'dashboard',
    industry: 'Algorithmic Market Data & Quantitative Tools',
    linkType: 'none',
    shortSummary:
      'A Python-based trading market application featuring live market data ingestion, strategy alerts, position tracking, and broker API hooks.',
    overview:
      'Built with Python for quantitative market tracking and automated execution workflows, this trading market application ingests structured tick/candle feeds, evaluates rule-based strategy conditions, tracks positions & P&L states, and enforces pre-trade risk guardrails.',
    heroImage: {
      src: '/images/hero-stackearn-light-showcase.png',
      width: 948,
      height: 625,
      alt: 'Trading Market Python Application analytics and market tracking interface preview',
      isIllustrativeMockup: true,
      fit: 'contain',
    },
    requirements: [
      'Process structured market feeds and technical indicators reliably in Python',
      'Track open positions, stop-loss thresholds, and session logs accurately',
      'Provide configurable broker API adapters and manual override controls',
    ],
    objectives: [
      'Automate repetitive rule monitoring and alert generation without manual chart watching',
      'Enforce strict capital & exposure guardrails before order dispatch',
    ],
    challengesList: [
      'Handling rate limits and WebSocket reconnects smoothly during active market sessions.',
      'Ensuring deterministic logging of every signal, alert, and state transition.',
    ],
    challengesNote:
      'No financial advice or guaranteed trading return claims are made; represents software engineering scope only.',
    solutionApproach: [
      'Implemented modular Python data ingestion pipelines paired with async event queues and structured risk checks.',
      'Added desktop/web telemetry views for inspecting active signals, watchlists, and session logs.',
    ],
    solutionDelivered:
      'Delivered a Python-based trading market application covering data ingestion, rule monitoring, alert triggers, and audit logging.',
    featureDetails: [
      {
        title: 'Python Market Data Pipeline',
        description: 'Clean candle & tick ingestion with indicator calculation modules.',
      },
      {
        title: 'Strategy Signals & Risk Guardrails',
        description: 'Configurable entry/exit criteria with max-exposure validation.',
      },
    ],
    keyFeatures: [
      'Python Market Data Ingestion',
      'Rule-Based Strategy & Alerts',
      'Position & P&L Tracking Views',
      'Broker API & Risk Guardrails',
    ],
    verifiedTechnologies: ['Python', 'Pandas / Asyncio', 'Broker REST & WS APIs', 'Dashboard UI'],
    galleryItems: [
      {
        title: 'Market Analytics & System Interface',
        caption: 'Python-driven market feed tracking and position dashboard overview.',
        viewType: 'primary-image',
        image: {
          src: '/images/hero-stackearn-light-showcase.png',
          width: 948,
          height: 625,
          alt: 'Python trading market platform analytics preview',
          fit: 'contain',
        },
      },
    ],
    outcomesNote:
      'Software engineering case study only; no performance or profitability metrics are fabricated.',
    hasVerifiedAssetsNote:
      'Architectural preview representing the Python-based Trading Market Application.',
    visualVariant: 'trading-python',
  },
  {
    slug: 'raj-mataka-shyam-matka',
    title: 'Raj Mataka / Shyam Matka',
    category: 'Gaming Applications',
    platform: 'Android',
    frameType: 'mobile',
    industry: 'Number-Based Entertainment Software',
    linkType: 'none',
    defaultStatus: 'draft',
    shortSummary:
      'Internal archive of number-based game client & result administration software modules (held in draft pending compliance review).',
    overview:
      'This draft CMS record archives technical client-server UI, wallet accounting, and scheduled result table software components built for Raj Mataka / Shyam Matka—kept strictly unpublished unless explicitly approved and enabled by an administrator.',
    heroImage: {
      src: '/images/hero-stackearn-light-showcase.png',
      width: 948,
      height: 625,
      alt: 'Internal draft software archive card preview',
      isIllustrativeMockup: true,
      fit: 'contain',
    },
    requirements: [
      'Keep entry strictly unpublished (draft) on the public website until formal compliance authorization',
      'Maintain neutral technical documentation inside the Admin CMS only',
    ],
    objectives: [
      'Retain structured internal project history inside the Admin Panel without public promotional display',
    ],
    challengesList: [
      'Ensuring strict separation between draft compliance-held records and published corporate portfolio items.',
    ],
    challengesNote:
      'Maintained in draft status by default; zero gambling promotion or public CTA is exposed.',
    solutionApproach: [
      'Seeded as status: draft in CMS so administrators control visibility explicitly.',
    ],
    solutionDelivered:
      'Stored safely as an unpublished draft record in StackEarn Admin CMS.',
    featureDetails: [
      {
        title: 'Admin-Gated Visibility',
        description: 'Remains hidden from public portfolio and navigation unless manually published.',
      },
    ],
    keyFeatures: [
      'Result Schedule & Board Engine',
      'User Account & Ledger Administration',
      'Role-Based Admin Control Panel',
      'Held in Draft Pending Compliance Approval',
    ],
    verifiedTechnologies: ['Android', 'Node.js', 'Admin CMS Portal'],
    galleryItems: [],
    outcomesNote:
      'Draft record only. Publicly hidden unless explicitly published in Admin Panel.',
    hasVerifiedAssetsNote: 'Internal Admin draft record without public promotional imagery.',
    visualVariant: 'gaming-draft',
  },
];

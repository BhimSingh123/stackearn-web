import type {
  BlogRecord,
  IndustryRecord,
  ProjectRecord,
  ServiceRecord,
} from '@/packages/shared-types/src/index';
import {
  BLOG_ARTICLES,
  PORTFOLIO_PROJECTS,
  SERVICES,
  type ComputedBlogArticle,
  type PortfolioProject,
  type ServiceItem,
} from '@/lib/stackearn-data';
import {
  INDUSTRIES,
  type IndustryIconName,
  type IndustryItem,
} from '@/lib/industries-data';

const VALID_SERVICE_ICONS = new Set<ServiceItem['iconName']>([
  'Code2',
  'Smartphone',
  'Terminal',
  'GitBranch',
  'ShoppingBag',
  'PenTool',
  'TrendingUp',
  'Megaphone',
  'Briefcase',
  'Cloud',
  'Bot',
]);

const VALID_INDUSTRY_ICONS = new Set<IndustryIconName>([
  'HeartPulse',
  'ShoppingBag',
  'Building2',
  'Radio',
  'GraduationCap',
]);

export function mapServiceRecordToItem(record: ServiceRecord): ServiceItem {
  const staticMatch = SERVICES.find((s) => s.slug === record.slug);
  const iconName = VALID_SERVICE_ICONS.has(record.iconName as ServiceItem['iconName'])
    ? (record.iconName as ServiceItem['iconName'])
    : staticMatch?.iconName ?? 'Code2';

  return {
    slug: record.slug,
    index: record.index || staticMatch?.index || '01',
    title: record.title,
    shortTitle: record.shortTitle || record.title,
    tagline: record.tagline || staticMatch?.tagline || record.summary,
    summary: record.summary,
    overview: record.overview || record.summary,
    iconName,
    accentVariant: record.accentVariant === 'cyan' ? 'cyan' : 'blue',
    engagementModel:
      record.pricingLabel ||
      staticMatch?.engagementModel ||
      'Fixed-scope or dedicated engineering engagement',
    overviewDetails: staticMatch?.overviewDetails ?? {
      whatItIs: record.overview || record.summary,
      whyBusinessesNeedIt:
        'Helps businesses modernize customer operations, streamline workflows, and build reliable digital touchpoints.',
      problemsSolved:
        'Eliminates fragmented tools, slow manual processes, and inconsistent multi-device experiences.',
      howStackEarnDelivers:
        'Structured scoping, responsive UI/UX engineering, secure backend APIs, and cross-device QA.',
      idealClients: [
        'Startups launching digital products',
        'Growing businesses automating workflows',
        'Companies modernizing existing portals',
      ],
    },
    deliverables:
      record.deliverables && record.deliverables.length > 0
        ? record.deliverables
        : staticMatch?.deliverables ?? [
            'Requirements & architecture scoping',
            'Responsive UI/UX design',
            'Production-ready implementation',
            'Deployment & technical handoff',
          ],
    processSteps: staticMatch?.processSteps ?? [
      {
        step: '01',
        title: 'Requirement Discovery',
        description: 'Define business workflows, goals, and key user journeys.',
      },
      {
        step: '02',
        title: 'UX & Architecture',
        description: 'Structure screens, APIs, and database schemas.',
      },
      {
        step: '03',
        title: 'Engineering Sprint',
        description: 'Build frontend, backend, and third-party integrations.',
      },
      {
        step: '04',
        title: 'QA & Launch',
        description: 'Verify cross-device quality, security, and production rollout.',
      },
    ],
    technologies:
      record.technologies && record.technologies.length > 0
        ? record.technologies
        : staticMatch?.technologies ?? ['Next.js', 'TypeScript', 'Node.js'],
    relatedProjectSlugs:
      record.relatedProjectSlugs && record.relatedProjectSlugs.length > 0
        ? record.relatedProjectSlugs
        : staticMatch?.relatedProjectSlugs ?? [],
    seoTitle: record.seoTitle || record.title,
    metaDescription: record.metaDescription || record.summary,
    keywords:
      record.keywords && record.keywords.length > 0
        ? record.keywords
        : staticMatch?.keywords ?? [record.title, 'StackEarn IT Solutions'],
    faqs: staticMatch?.faqs ?? [
      {
        q: `How does StackEarn scope ${record.title} projects?`,
        a: 'Every project starts with a practical technical review covering features, timeline milestones, and integration requirements before kickoff.',
      },
      {
        q: 'Do you provide post-launch support?',
        a: 'Yes, ongoing maintenance, performance updates, and iterative enhancements are available after deployment.',
      },
    ],
  };
}

export function mapIndustryRecordToItem(record: IndustryRecord): IndustryItem {
  const staticMatch = INDUSTRIES.find((i) => i.slug === record.slug);
  const iconName = VALID_INDUSTRY_ICONS.has(record.iconName as IndustryIconName)
    ? (record.iconName as IndustryIconName)
    : staticMatch?.iconName ?? 'Building2';

  const heroSrc = record.heroImageUrl || staticMatch?.heroImage.src || '/images/stackearn-ai-it-solutions-hero.jpg';

  return {
    slug: record.slug,
    name: record.name,
    shortDescription: record.shortDescription,
    iconName,
    accentVariant: record.accentVariant === 'cyan' ? 'cyan' : 'blue',
    heroHeadline: record.heroHeadline || `${record.name} Digital Solutions`,
    heroSummary: record.heroSummary || record.shortDescription,
    heroImage: {
      src: heroSrc,
      alt: `${record.name} digital platform engineered by StackEarn IT Solutions`,
      width: staticMatch?.heroImage.width ?? 1376,
      height: staticMatch?.heroImage.height ?? 768,
    },
    secondaryImage: staticMatch?.secondaryImage ?? {
      src: heroSrc,
      alt: `${record.name} software workflow architecture`,
      width: 1376,
      height: 768,
      caption: `${record.name} software and portal delivery architecture by StackEarn IT Solutions.`,
    },
    overview:
      record.overview && record.overview.length > 0
        ? record.overview
        : [record.shortDescription],
    businessChallenges:
      record.businessChallenges && record.businessChallenges.length > 0
        ? record.businessChallenges
        : [
            'Fragmented operational tools and manual coordination',
            'Limited mobile accessibility for customers and staff',
            'Lack of real-time visibility into enquiries and workflows',
          ],
    solutionSummary:
      record.solutionSummary ||
      `Custom web, mobile, and workflow automation engineered for ${record.name}.`,
    digitalSolutions:
      record.digitalSolutions && record.digitalSolutions.length > 0
        ? record.digitalSolutions
        : [
            {
              title: `${record.name} Web & Customer Portal`,
              description:
                'Fast, mobile-responsive web application with lead capture and role-based workflows.',
            },
            {
              title: 'Mobile Companion App',
              description:
                'Native or cross-platform Android and iOS apps connected via secure APIs.',
            },
            {
              title: 'Operations & Analytics Dashboard',
              description:
                'Centralized admin panel for managing records, team permissions, and reporting.',
            },
          ],
    keyDeliverables:
      record.keyDeliverables && record.keyDeliverables.length > 0
        ? record.keyDeliverables
        : [
            'Responsive web & mobile user experience',
            'Role-based admin dashboard',
            'Secure REST API and database design',
            'Production deployment & handover',
          ],
    technologies:
      record.technologies && record.technologies.length > 0
        ? record.technologies
        : ['Next.js', 'React', 'Node.js', 'MongoDB'],
    relatedProjectSlugs: record.relatedProjectSlugs || [],
    relatedServiceSlugs:
      record.relatedServiceSlugs && record.relatedServiceSlugs.length > 0
        ? record.relatedServiceSlugs
        : ['website-development', 'mobile-app-development', 'crm-erp-development'],
    portfolioEmptyNote:
      staticMatch?.portfolioEmptyNote ??
      `StackEarn IT Solutions builds custom digital solutions tailored for ${record.name}. Contact our team to review relevant architecture demos.`,
    processSteps: staticMatch?.processSteps ?? [
      {
        step: '01',
        title: 'Domain Discovery',
        description: `Map ${record.name} workflows, compliance needs, and customer journeys.`,
      },
      {
        step: '02',
        title: 'UI/UX Wireframing',
        description: 'Design intuitive interfaces for customers, staff, and administrators.',
      },
      {
        step: '03',
        title: 'Full-Stack Engineering',
        description: 'Develop scalable web/mobile frontends and secure backend APIs.',
      },
      {
        step: '04',
        title: 'Testing & Rollout',
        description: 'Execute end-to-end QA, optimization, and production launch.',
      },
    ],
    faqs: staticMatch?.faqs ?? [
      {
        q: `What solutions does StackEarn build for ${record.name}?`,
        a: `We build tailored websites, mobile apps, CRM portals, and automated enquiry pipelines designed specifically for ${record.name} teams.`,
      },
      {
        q: 'Can you integrate with existing tools?',
        a: 'Yes, we build clean REST APIs and webhooks to connect payments, WhatsApp, email, and legacy software.',
      },
    ],
    seoTitle: record.seoTitle || `${record.name} Solutions | StackEarn IT Solutions`,
    metaDescription: record.metaDescription || record.shortDescription,
    keywords:
      record.keywords && record.keywords.length > 0
        ? record.keywords
        : [record.name, 'StackEarn IT Solutions'],
  };
}

import {
  inferProjectFrameType,
  isVerifiedPlayStoreUrl,
  isVerifiedWebsiteUrl,
} from '@/lib/portfolio-utils';

export function mapProjectRecordToPortfolio(
  record: ProjectRecord
): PortfolioProject {
  const staticMatch = PORTFOLIO_PROJECTS.find((p) => p.slug === record.slug);
  const googlePlayUrl = isVerifiedPlayStoreUrl(record.googlePlayUrl)
    ? record.googlePlayUrl!.trim()
    : staticMatch?.googlePlayUrl && isVerifiedPlayStoreUrl(staticMatch.googlePlayUrl)
      ? staticMatch.googlePlayUrl
      : undefined;
  const websiteUrl = isVerifiedWebsiteUrl(record.websiteUrl)
    ? record.websiteUrl!.trim()
    : staticMatch?.websiteUrl && isVerifiedWebsiteUrl(staticMatch.websiteUrl)
      ? staticMatch.websiteUrl
      : undefined;
  const appStoreUrl = record.appStoreUrl?.trim() || staticMatch?.appStoreUrl;

  const externalUrl =
    googlePlayUrl || websiteUrl || appStoreUrl || staticMatch?.externalUrl;
  const linkType: PortfolioProject['linkType'] = googlePlayUrl
    ? 'google-play'
    : websiteUrl
      ? 'website'
      : staticMatch?.linkType ?? 'none';

  const frameType = inferProjectFrameType({
    frameType: record.frameType || staticMatch?.frameType,
    category: record.category || staticMatch?.category,
    platform: record.platform || staticMatch?.platform,
    linkType,
    googlePlayUrl,
  });

  const isHeroStaticMatch = staticMatch?.heroImage?.src === record.featuredImageUrl;
  const isHeroPlayScreen = /\/images\/portfolio\/[^/]+\/screen-\d+\./.test(
    record.featuredImageUrl || ''
  );

  const heroImage = record.featuredImageUrl
    ? {
        src: record.featuredImageUrl,
        alt: `${record.title} — ${record.category}`,
        width: isHeroStaticMatch
          ? staticMatch!.heroImage!.width
          : isHeroPlayScreen
            ? 540
            : 1376,
        height: isHeroStaticMatch
          ? staticMatch!.heroImage!.height
          : isHeroPlayScreen
            ? 960
            : 768,
        fit: isHeroStaticMatch
          ? (staticMatch!.heroImage!.fit ?? ('contain' as const))
          : frameType === 'browser'
            ? ('cover' as const)
            : ('contain' as const),
        isIllustrativeMockup: staticMatch?.heroImage?.isIllustrativeMockup ?? false,
      }
    : staticMatch?.heroImage;

  const galleryItems =
    record.galleryImages && record.galleryImages.length > 0
      ? record.galleryImages.map((img, i) => {
          const matchedStaticImg =
            staticMatch?.galleryItems?.find((g) => g.image?.src === img.url)?.image ??
            (staticMatch?.heroImage?.src === img.url ? staticMatch.heroImage : undefined);
          const isGalleryPlayScreen = /\/images\/portfolio\/[^/]+\/screen-\d+\./.test(
            img.url || ''
          );
          const width = matchedStaticImg?.width ?? (isGalleryPlayScreen ? 540 : 1376);
          const height = matchedStaticImg?.height ?? (isGalleryPlayScreen ? 960 : 768);
          return {
            title: `Application View ${i + 1}`,
            caption: img.caption || record.title,
            viewType: 'primary-image' as const,
            image: {
              src: img.url,
              alt: img.caption || `${record.title} screenshot ${i + 1}`,
              width,
              height,
              fit:
                matchedStaticImg?.fit ??
                (height > width
                  ? ('contain' as const)
                  : frameType === 'browser'
                    ? ('cover' as const)
                    : ('contain' as const)),
            },
          };
        })
      : staticMatch?.galleryItems ?? [];

  return {
    slug: record.slug,
    title: record.title,
    category: (record.category ||
      staticMatch?.category ||
      'Other Software Projects') as PortfolioProject['category'],
    platform: record.platform || staticMatch?.platform || (frameType === 'mobile' ? 'Android' : 'Web'),
    frameType,
    iconUrl: record.iconUrl || staticMatch?.iconUrl,
    industry: record.industry || staticMatch?.industry || record.category,
    client: record.clientDetails || staticMatch?.client || undefined,
    association: record.association || staticMatch?.association,
    shortSummary: record.shortSummary,
    overview: record.overview || record.shortSummary,
    requirements:
      record.requirements && record.requirements.length > 0
        ? record.requirements
        : staticMatch?.requirements ?? [
            'Responsive modern frontend and mobile experience',
            'Scalable backend and secure data architecture',
            'Clean administrative management workflows',
          ],
    objectives:
      record.objectives && record.objectives.length > 0
        ? record.objectives
        : staticMatch?.objectives ?? [
            'Deliver reliable cross-device user journeys',
            'Maintain fast load times and clean visual hierarchy',
          ],
    challengesList:
      record.challengesList && record.challengesList.length > 0
        ? record.challengesList
        : staticMatch?.challengesList ?? [
            'Balancing rich interactive features with fast loading speeds',
            'Maintaining clean UI/UX across mobile, tablet, and desktop viewports',
          ],
    challengesNote:
      record.challengesNote ||
      staticMatch?.challengesNote ||
      'Technical trade-offs verified during milestone scoping and QA.',
    solutionDelivered:
      record.tagline || staticMatch?.solutionDelivered || record.shortSummary,
    solutionApproach:
      record.solutionApproach && record.solutionApproach.length > 0
        ? record.solutionApproach
        : staticMatch?.solutionApproach ?? [
            'Structured component architecture and clean API contracts',
            'Cross-device testing and production deployment checks',
          ],
    keyFeatures:
      record.features && record.features.length > 0
        ? record.features
        : staticMatch?.keyFeatures ?? ['Responsive Design', 'Admin Dashboard', 'Secure APIs'],
    featureDetails:
      staticMatch?.featureDetails ??
      (record.features && record.features.length > 0
        ? record.features.map((f) => ({
            title: f,
            description: `Engineered as part of the ${record.title} delivery scope.`,
          }))
        : [
            {
              title: 'Production Architecture',
              description: `Built for performance, reliability, and clear customer workflows.`,
            },
          ]),
    verifiedTechnologies:
      record.technologies && record.technologies.length > 0
        ? record.technologies
        : staticMatch?.verifiedTechnologies ?? ['React', 'Next.js', 'Node.js'],
    outcomesNote:
      record.outcomesNote ||
      staticMatch?.outcomesNote ||
      'Delivered to verified production scope without unsubstantiated claims.',
    externalUrl,
    externalUrlLabel:
      linkType === 'google-play'
        ? 'Open on Google Play'
        : linkType === 'website'
          ? 'Visit Live Website'
          : undefined,
    googlePlayUrl,
    appStoreUrl,
    websiteUrl,
    linkType,
    hasVerifiedAssetsNote:
      staticMatch?.hasVerifiedAssetsNote ??
      'Project details managed via StackEarn CMS.',
    visualVariant: staticMatch?.visualVariant ?? 'jeeva-estates',
    heroImage,
    galleryItems,
  };
}

function parseMarkdownToSections(content: string, fallbackTitle: string) {
  const lines = content.split(/\r?\n/);
  const sections: Array<{
    heading: string;
    paragraphs: string[];
    subsections?: Array<{ subheading: string; paragraphs: string[] }>;
  }> = [];

  let currentHeading = fallbackTitle || 'Overview';
  let currentParagraphs: string[] = [];

  const flush = () => {
    if (currentParagraphs.length > 0) {
      sections.push({
        heading: currentHeading,
        paragraphs: [...currentParagraphs],
      });
      currentParagraphs = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('## ')) {
      flush();
      currentHeading = line.replace(/^##\s+/, '').trim();
    } else if (line.startsWith('# ')) {
      flush();
      currentHeading = line.replace(/^#\s+/, '').trim();
    } else {
      currentParagraphs.push(line.replace(/^[-*]\s+/, '• '));
    }
  }
  flush();

  if (sections.length === 0) {
    sections.push({
      heading: fallbackTitle || 'Article Overview',
      paragraphs: [content || 'Published via StackEarn CMS.'],
    });
  }
  return sections;
}

export function mapBlogRecordToArticle(
  record: BlogRecord
): ComputedBlogArticle {
  const staticMatch = BLOG_ARTICLES.find((b) => b.slug === record.slug);
  const sections =
    staticMatch?.sections && record.contentHtmlOrMarkdown.includes(staticMatch.sections[0]?.heading || '___')
      ? staticMatch.sections
      : parseMarkdownToSections(record.contentHtmlOrMarkdown, record.title);

  const wordCount = record.contentHtmlOrMarkdown
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(2, Math.round(wordCount / 180));
  const toc = sections.map((s) => s.heading);

  return {
    slug: record.slug,
    title: record.title,
    category: (record.category || 'Website & SEO') as ComputedBlogArticle['category'],
    publishedAt: (record.publishedAt || record.createdAt).slice(0, 10),
    updatedAt: record.updatedAt.slice(0, 10),
    author: record.author || 'StackEarn Engineering Team',
    authorRole: staticMatch?.authorRole || 'StackEarn IT Solutions',
    excerpt: record.excerpt,
    featured: staticMatch?.featured ?? false,
    visualVariant: staticMatch?.visualVariant ?? 'website-seo',
    featuredImage: record.featuredImageUrl
      ? {
          src: record.featuredImageUrl,
          alt: record.title,
          width: staticMatch?.featuredImage?.width ?? 1376,
          height: staticMatch?.featuredImage?.height ?? 768,
          fit: staticMatch?.featuredImage?.fit ?? ('cover' as const),
        }
      : staticMatch?.featuredImage,
    sectionImage: staticMatch?.sectionImage,
    relatedServiceSlug: staticMatch?.relatedServiceSlug ?? 'website-development',
    relatedProjectSlug: staticMatch?.relatedProjectSlug,
    seoTitle: record.seoTitle || record.title,
    metaDescription: record.metaDescription || record.excerpt,
    sections,
    readingTime: `${minutes} min read`,
    toc,
  };
}

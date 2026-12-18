import type {
  BlogStatus,
  LeadSource,
  LeadStatus,
  PermissionKey,
  PublishStatus,
} from '../../shared-constants/src/index';

export interface RoleRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  isSystem: boolean;
  permissions: PermissionKey[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  roleSlug: string;
  status: 'active' | 'inactive';
  emailVerified?: boolean;
  verificationTokenHash?: string;
  verificationExpiresAt?: string;
  avatarUrl?: string;
  lastLoginAt?: string;
  lastLoginIp?: string;
  loginHistory: Array<{
    timestamp: string;
    ip: string;
    userAgent: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface SessionRecord {
  id: string;
  userId: string;
  email: string;
  roleSlug: string;
  ip: string;
  userAgent: string;
  active: boolean;
  expiresAt: string;
  createdAt: string;
}

export interface LeadAttachment {
  name: string;
  size: number;
  mimeType: string;
  url?: string;
}

export interface LeadNoteRecord {
  id: string;
  leadId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface LeadActivityRecord {
  id: string;
  leadId: string;
  actorId?: string;
  actorName: string;
  action: string;
  details: string;
  createdAt: string;
}

export interface LeadRecord {
  id: string;
  leadId: string;
  fullName: string;
  companyName?: string;
  email: string;
  phone: string;
  country: string;
  serviceRequired: string;
  estimatedBudget: string;
  preferredContact?: string;
  projectDetails: string;
  attachments: LeadAttachment[];
  leadSource: LeadSource | string;
  landingPageUrl: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  gclid?: string;
  assignedToId?: string;
  assignedToName?: string;
  status: LeadStatus;
  followUpDate?: string;
  duplicateOfLeadId?: string;
  submittedAt: string;
  updatedAt: string;
}

export interface HomeSectionConfig {
  id: string;
  key:
    | 'hero'
    | 'company_intro'
    | 'featured_services'
    | 'industries'
    | 'portfolio'
    | 'featured_app'
    | 'testimonials'
    | 'stats'
    | 'tech_stack'
    | 'process'
    | 'blogs'
    | 'quote';
  label: string;
  enabled: boolean;
  order: number;
}

export interface HomeHeroContent {
  badgeText: string;
  headlineLine1: string;
  headlineLine2: string;
  headlineHighlight: string;
  headlineEnd: string;
  subheadline: string;
  startingPriceLabel: string;
  startingPriceValue: string;
  primaryCtaText: string;
  primaryCtaUrl: string;
  secondaryCtaText: string;
  secondaryCtaUrl: string;
  heroImageUrl: string;
}

export interface AboutContent {
  heroBadge: string;
  heroHeadline: string;
  heroSummary: string;
  overviewTitle: string;
  overviewBody: string[];
  snapshotItems: Array<{ label: string; value: string }>;
  missionTitle: string;
  missionText: string;
  visionTitle: string;
  visionText: string;
  founderName: string;
  founderTitle: string;
  founderBio: string[];
  founderPhotoUrl: string;
  approachTitle: string;
  approachSummary: string;
  corePrinciples: Array<{ title: string; description: string }>;
  capabilitiesSummary: string;
  teamSummary: string;
}

export interface PageRecord {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  status: PublishStatus;
  heroBadge?: string;
  heroHeadline?: string;
  heroDescription?: string;
  heroImageUrl?: string;
  ctaText?: string;
  ctaUrl?: string;
  bodyMarkdown?: string;
  sections?: HomeSectionConfig[];
  homeHero?: HomeHeroContent;
  homeStats?: Array<{ label: string; value: string }>;
  aboutContent?: AboutContent;
  seoTitle: string;
  metaDescription: string;
  canonicalUrl?: string;
  ogImageUrl?: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceRecord {
  id: string;
  slug: string;
  index: string;
  title: string;
  shortTitle: string;
  iconName: string;
  accentVariant: 'blue' | 'cyan';
  tagline: string;
  summary: string;
  overview: string;
  featuredImageUrl?: string;
  deliverables: string[];
  technologies: string[];
  pricingLabel?: string;
  ctaText?: string;
  ctaUrl?: string;
  relatedProjectSlugs: string[];
  seoTitle: string;
  metaDescription: string;
  keywords: string[];
  featured: boolean;
  order: number;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export interface IndustryRecord {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  iconName: string;
  accentVariant: 'blue' | 'cyan';
  heroImageUrl: string;
  heroHeadline: string;
  heroSummary: string;
  overview: string[];
  businessChallenges: string[];
  solutionSummary: string;
  digitalSolutions: Array<{ title: string; description: string }>;
  keyDeliverables: string[];
  technologies: string[];
  relatedProjectSlugs: string[];
  relatedServiceSlugs: string[];
  seoTitle: string;
  metaDescription: string;
  keywords: string[];
  order: number;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectRecord {
  id: string;
  slug: string;
  title: string;
  category: string;
  platform: string;
  frameType?: 'mobile' | 'browser' | 'dashboard';
  iconUrl?: string;
  tagline: string;
  shortSummary: string;
  overview: string;
  clientDetails?: string;
  association?: string;
  industry?: string;
  featuredImageUrl: string;
  galleryImages: Array<{ url: string; caption?: string }>;
  technologies: string[];
  features: string[];
  requirements?: string[];
  objectives?: string[];
  challengesList?: string[];
  challengesNote?: string;
  solutionApproach?: string[];
  outcomesNote?: string;
  websiteUrl?: string;
  googlePlayUrl?: string;
  appStoreUrl?: string;
  featured: boolean;
  order: number;
  status: PublishStatus;
  seoTitle?: string;
  metaDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlogRecord {
  id: string;
  slug: string;
  title: string;
  category: string;
  tags: string[];
  author: string;
  excerpt: string;
  contentHtmlOrMarkdown: string;
  featuredImageUrl: string;
  ogImageUrl?: string;
  canonicalUrl?: string;
  seoTitle: string;
  metaDescription: string;
  relatedSlugs: string[];
  views: number;
  status: BlogStatus;
  scheduledAt?: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMemberRecord {
  id: string;
  name: string;
  designation: string;
  photoUrl: string;
  bio: string;
  email?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  order: number;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TestimonialRecord {
  id: string;
  clientName: string;
  role: string;
  company: string;
  avatarUrl?: string;
  quote: string;
  rating: number;
  projectTitle?: string;
  featured: boolean;
  status: PublishStatus;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface MediaAssetRecord {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  mediaType: 'image' | 'video' | 'document';
  altText?: string;
  uploadedBy: string;
  createdAt: string;
}

export interface FeaturedAppConfig {
  id: string;
  appName: string;
  badgeText: string;
  verified: boolean;
  iconUrl: string;
  previewImageUrl: string;
  bannerImageUrl?: string;
  shortDescription: string;
  highlights: string[];
  screenshots: string[];
  googlePlayUrl: string;
  ctaText: string;
  caseStudyUrl: string;
  visible: boolean;
  position: 'footer-column' | 'footer-banner' | 'homepage-section';
  updatedAt: string;
}

export interface FooterConfig {
  companyName: string;
  description: string;
  logoUrl: string;
  address: string;
  phoneDisplay: string;
  email: string;
  quickLinks: Array<{ label: string; href: string }>;
  serviceLinks: Array<{ label: string; href: string }>;
  solutionLinks: Array<{ label: string; href: string }>;
  socialLinks: Array<{ platform: string; url: string; enabled: boolean }>;
  showFeaturedApp: boolean;
  copyrightText: string;
  privacyPolicyUrl: string;
  termsUrl: string;
  sitemapUrl: string;
  updatedAt: string;
}

export interface NavigationConfig {
  headerLinks: Array<{
    id: string;
    label: string;
    href: string;
    hasDropdown?: 'services' | 'industries';
    enabled: boolean;
    order: number;
  }>;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  showServicesDropdown: boolean;
  showIndustriesDropdown: boolean;
  updatedAt: string;
}

export interface PopupConfig {
  id: string;
  enabled: boolean;
  badgeText: string;
  headline: string;
  priceHighlight: string;
  description: string;
  highlights: string[];
  primaryCtaText: string;
  primaryCtaUrl: string;
  whatsappCtaText: string;
  whatsappUrl: string;
  delayMs: number;
  updatedAt: string;
}

export interface FormConfigItem {
  key: string;
  name: string;
  enabled: boolean;
  captchaProtected: boolean;
  notifyAdmins: boolean;
  successMessage: string;
}

export interface SiteSettingsConfig {
  siteName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  contactEmail: string;
  phoneDisplay: string;
  whatsappNumber: string;
  whatsappUrl: string;
  address: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  announcementEnabled: boolean;
  announcementText: string;
  announcementUrl?: string;
  cookieNoticeEnabled: boolean;
  cookieNoticeText: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  forms: FormConfigItem[];
  emailSettings: {
    provider: 'smtp' | 'resend' | 'ses' | 'disabled';
    smtpHost: string;
    smtpPort: number;
    smtpUser?: string;
    smtpSecure?: boolean;
    awsRegion?: string;
    fromEmail: string;
    fromName: string;
    notifyRecipients: string[];
    notifySuperAdmins?: boolean;
    customerAckEnabled?: boolean;
    customerAckSubject?: string;
    configured: boolean;
  };
  securitySettings: {
    captchaMode: 'svg-captcha' | 'turnstile' | 'disabled';
    turnstileSiteKey: string;
    hasTurnstileSecret: boolean;
    rateLimitPer5Min: number;
    maxUploadMb: number;
    corsAllowlist: string[];
  };
  updatedAt: string;
}

export interface SeoSettingsConfig {
  defaultTitle: string;
  titleTemplate: string;
  defaultDescription: string;
  defaultKeywords: string[];
  defaultOgImage: string;
  googleAnalyticsId: string;
  googleSearchConsoleTag: string;
  robotsDisallowPaths: string[];
  updatedAt: string;
}

export interface RedirectRuleRecord {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302;
  active: boolean;
  createdAt: string;
}

export interface AiSettingsConfig {
  enabled: boolean;
  provider: 'gemini';
  model: string;
  welcomeMessage: string;
  systemInstructions: string;
  businessKnowledge: string;
  rateLimitPer5Min: number;
  hasEnvKey: boolean;
  hasManagedKey: boolean;
  updatedAt: string;
}

export interface AiLogRecord {
  id: string;
  type: 'usage' | 'error';
  model: string;
  promptPreview: string;
  status: number;
  message: string;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  type: 'lead' | 'system' | 'security';
  title: string;
  message: string;
  href?: string;
  read: boolean;
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorId: string;
  actorEmail: string;
  actorName: string;
  action: string;
  resource: string;
  resourceId?: string;
  details: string;
  ip: string;
  createdAt: string;
}

export interface EmailNotificationLogRecord {
  id: string;
  kind: 'lead_admin' | 'lead_customer' | 'email_verification' | 'test';
  provider: 'smtp' | 'resend' | 'ses' | 'disabled';
  recipient: string;
  subject: string;
  status: 'sent' | 'failed' | 'skipped';
  attempts: number;
  idempotencyKey?: string;
  leadId?: string;
  messageId?: string;
  error?: string;
  createdAt: string;
}

export interface AnalyticsEventRecord {
  id: string;
  eventType: 'page_view' | 'whatsapp_click' | 'form_view' | 'cta_click';
  path: string;
  source?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  createdAt: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: string;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
}

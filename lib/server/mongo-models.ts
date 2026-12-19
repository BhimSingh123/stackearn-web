import mongoose, { Schema, type Model } from 'mongoose';

function getOrCreateModel<T>(name: string, schema: Schema<T>): Model<T> {
  return (mongoose.models[name] as Model<T>) || mongoose.model<T>(name, schema);
}

const PermissionSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    label: { type: String, required: true },
    group: { type: String, required: true },
  },
  { timestamps: true, collection: 'permissions' }
);

const RoleSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: '' },
    isSystem: { type: Boolean, default: false },
    permissions: { type: [String], default: [] },
  },
  { timestamps: true, collection: 'roles' }
);

const UserSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },
    roleSlug: { type: String, required: true, index: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active', index: true },
    emailVerified: { type: Boolean, default: true, index: true },
    verificationTokenHash: { type: String, default: '' },
    verificationExpiresAt: { type: String, default: '' },
    avatarUrl: { type: String, default: '' },
    lastLoginAt: { type: String },
    lastLoginIp: { type: String },
    loginHistory: { type: Schema.Types.Mixed, default: [] },
  },
  { timestamps: true, collection: 'users' }
);

const SessionSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    email: { type: String, required: true },
    roleSlug: { type: String, required: true },
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    active: { type: Boolean, default: true, index: true },
    expiresAt: { type: String, required: true },
  },
  { timestamps: true, collection: 'sessions' }
);

const PageSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'published', index: true },
    heroBadge: String,
    heroHeadline: String,
    heroDescription: String,
    heroImageUrl: String,
    ctaText: String,
    ctaUrl: String,
    bodyMarkdown: String,
    sections: { type: Schema.Types.Mixed },
    homeHero: { type: Schema.Types.Mixed },
    homeStats: { type: Schema.Types.Mixed },
    aboutContent: { type: Schema.Types.Mixed },
    seoTitle: { type: String, required: true },
    metaDescription: { type: String, required: true },
    canonicalUrl: String,
    ogImageUrl: String,
    updatedBy: String,
  },
  { timestamps: true, collection: 'pages' }
);

const NavigationSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true },
    headerLinks: { type: Schema.Types.Mixed, default: [] },
    primaryCtaLabel: { type: String, default: 'Get a Quote' },
    primaryCtaHref: { type: String, default: '/contact#quote-section' },
    showServicesDropdown: { type: Boolean, default: true },
    showIndustriesDropdown: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'navigation' }
);

const ServiceSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    index: { type: String, default: '01' },
    title: { type: String, required: true },
    shortTitle: { type: String, required: true },
    iconName: { type: String, default: 'Code2' },
    accentVariant: { type: String, enum: ['blue', 'cyan'], default: 'blue' },
    tagline: { type: String, default: '' },
    summary: { type: String, required: true },
    overview: { type: String, required: true },
    featuredImageUrl: { type: String, default: '' },
    deliverables: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    pricingLabel: { type: String, default: '' },
    ctaText: { type: String, default: 'Get a Quote' },
    ctaUrl: { type: String, default: '/contact#quote-section' },
    relatedProjectSlugs: { type: [String], default: [] },
    seoTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
    keywords: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0, index: true },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'published', index: true },
  },
  { timestamps: true, collection: 'services' }
);

const IndustrySchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    shortDescription: { type: String, required: true },
    iconName: { type: String, default: 'Building2' },
    accentVariant: { type: String, enum: ['blue', 'cyan'], default: 'blue' },
    heroImageUrl: { type: String, default: '' },
    heroHeadline: { type: String, required: true },
    heroSummary: { type: String, required: true },
    overview: { type: [String], default: [] },
    businessChallenges: { type: [String], default: [] },
    solutionSummary: { type: String, default: '' },
    digitalSolutions: { type: Schema.Types.Mixed, default: [] },
    keyDeliverables: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    relatedProjectSlugs: { type: [String], default: [] },
    relatedServiceSlugs: { type: [String], default: [] },
    seoTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
    keywords: { type: [String], default: [] },
    order: { type: Number, default: 0, index: true },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'published', index: true },
  },
  { timestamps: true, collection: 'industries' }
);

const ProjectCategorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true, index: true },
  },
  { timestamps: true, collection: 'project_categories' }
);

const ProjectSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, index: 'text' },
    category: { type: String, required: true, index: true },
    platform: { type: String, default: 'Web' },
    frameType: {
      type: String,
      enum: ['mobile', 'browser', 'dashboard'],
      default: 'browser',
    },
    iconUrl: { type: String, default: '' },
    tagline: { type: String, default: '' },
    shortSummary: { type: String, required: true },
    overview: { type: String, required: true },
    clientDetails: { type: String, default: '' },
    association: { type: String, default: '' },
    industry: { type: String, default: '' },
    featuredImageUrl: { type: String, default: '' },
    galleryImages: { type: Schema.Types.Mixed, default: [] },
    technologies: { type: [String], default: [] },
    features: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
    objectives: { type: [String], default: [] },
    challengesList: { type: [String], default: [] },
    challengesNote: { type: String, default: '' },
    solutionApproach: { type: [String], default: [] },
    outcomesNote: { type: String, default: '' },
    websiteUrl: { type: String, default: '' },
    googlePlayUrl: { type: String, default: '' },
    appStoreUrl: { type: String, default: '' },
    featured: { type: Boolean, default: false, index: true },
    order: { type: Number, default: 0, index: true },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'published', index: true },
    seoTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
  },
  { timestamps: true, collection: 'projects' }
);

const BlogCategorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true, index: true },
  },
  { timestamps: true, collection: 'blog_categories' }
);

const TagSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true, index: true },
  },
  { timestamps: true, collection: 'tags' }
);

const BlogSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, index: 'text' },
    category: { type: String, required: true, index: true },
    tags: { type: [String], default: [], index: true },
    author: { type: String, default: 'Bhim Singh Saini' },
    excerpt: { type: String, required: true },
    contentHtmlOrMarkdown: { type: String, required: true },
    featuredImageUrl: { type: String, default: '' },
    ogImageUrl: { type: String, default: '' },
    canonicalUrl: { type: String, default: '' },
    seoTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
    relatedSlugs: { type: [String], default: [] },
    views: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'published', 'scheduled', 'archived'], default: 'draft', index: true },
    scheduledAt: { type: String, default: '' },
    publishedAt: { type: String, default: '' },
  },
  { timestamps: true, collection: 'blogs' }
);

const TeamMemberSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    designation: { type: String, required: true },
    photoUrl: { type: String, default: '' },
    bio: { type: String, default: '' },
    email: { type: String, default: '' },
    linkedinUrl: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'published', index: true },
  },
  { timestamps: true, collection: 'team_members' }
);

const TestimonialSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    clientName: { type: String, required: true },
    role: { type: String, default: '' },
    company: { type: String, required: true },
    avatarUrl: { type: String, default: '' },
    quote: { type: String, required: true },
    rating: { type: Number, default: 5 },
    projectTitle: { type: String, default: '' },
    featured: { type: Boolean, default: true },
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'published', index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'testimonials' }
);

const MediaSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    url: { type: String, required: true, index: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, default: 0 },
    mediaType: { type: String, enum: ['image', 'video', 'document'], default: 'image', index: true },
    altText: { type: String, default: '' },
    uploadedBy: { type: String, default: 'Admin' },
  },
  { timestamps: true, collection: 'media' }
);

const LeadSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    leadId: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, index: 'text' },
    companyName: { type: String, default: '' },
    email: { type: String, required: true, lowercase: true, index: true },
    phone: { type: String, required: true, index: true },
    country: { type: String, default: 'India' },
    serviceRequired: { type: String, default: 'Not specified', index: true },
    estimatedBudget: { type: String, default: 'Not specified' },
    preferredContact: { type: String, default: '' },
    projectDetails: { type: String, required: true },
    attachments: { type: Schema.Types.Mixed, default: [] },
    leadSource: { type: String, default: 'get-a-quote', index: true },
    landingPageUrl: { type: String, default: '/' },
    utmSource: { type: String, default: '' },
    utmMedium: { type: String, default: '' },
    utmCampaign: { type: String, default: '' },
    gclid: { type: String, default: '' },
    assignedToId: { type: String, default: '', index: true },
    assignedToName: { type: String, default: '' },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost', 'Closed'],
      default: 'New',
      index: true,
    },
    followUpDate: { type: String, default: '' },
    duplicateOfLeadId: { type: String, default: '' },
    submittedAt: { type: String, required: true, index: true },
  },
  { timestamps: true, collection: 'leads' }
);

const LeadNoteSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    leadId: { type: String, required: true, index: true },
    authorId: { type: String, required: true },
    authorName: { type: String, required: true },
    content: { type: String, required: true },
  },
  { timestamps: true, collection: 'lead_notes' }
);

const LeadActivitySchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    leadId: { type: String, required: true, index: true },
    actorId: { type: String, default: '' },
    actorName: { type: String, required: true },
    action: { type: String, required: true },
    details: { type: String, required: true },
  },
  { timestamps: true, collection: 'lead_activities' }
);

const NotificationSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    type: { type: String, enum: ['lead', 'system', 'security'], default: 'lead' },
    title: { type: String, required: true },
    message: { type: String, required: true },
    href: { type: String, default: '' },
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: true, collection: 'notifications' }
);

const FeaturedAppSchema = new Schema(
  {
    id: { type: String, default: 'featured-app-beego-live', unique: true },
    appName: { type: String, required: true },
    badgeText: { type: String, default: 'Featured App' },
    verified: { type: Boolean, default: true },
    iconUrl: { type: String, default: '' },
    previewImageUrl: { type: String, default: '' },
    bannerImageUrl: { type: String, default: '' },
    shortDescription: { type: String, default: '' },
    highlights: { type: [String], default: [] },
    screenshots: { type: [String], default: [] },
    googlePlayUrl: { type: String, default: '' },
    ctaText: { type: String, default: 'Open App' },
    caseStudyUrl: { type: String, default: '/portfolio/beego-live' },
    visible: { type: Boolean, default: true },
    position: { type: String, default: 'footer-column' },
  },
  { timestamps: true, collection: 'featured_apps' }
);

const FooterSettingsSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true },
    payload: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, collection: 'footer_settings' }
);

const PopupSettingsSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true },
    payload: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, collection: 'popup_settings' }
);

const SiteSettingsSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true },
    payload: { type: Schema.Types.Mixed, required: true },
    encryptedSecrets: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, collection: 'site_settings' }
);

const SeoSettingsSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true },
    payload: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, collection: 'seo_settings' }
);

const RedirectSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    fromPath: { type: String, required: true, unique: true, index: true },
    toPath: { type: String, required: true },
    statusCode: { type: Number, default: 301 },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, collection: 'redirects' }
);

const AuditLogSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    actorId: { type: String, required: true },
    actorEmail: { type: String, required: true, index: true },
    actorName: { type: String, required: true },
    action: { type: String, required: true, index: true },
    resource: { type: String, required: true, index: true },
    resourceId: { type: String, default: '' },
    details: { type: String, required: true },
    ip: { type: String, default: '' },
  },
  { timestamps: true, collection: 'audit_logs' }
);

const AnalyticsEventSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    eventType: { type: String, required: true, index: true },
    path: { type: String, required: true, index: true },
    source: { type: String, default: '' },
    utmSource: { type: String, default: '' },
    utmMedium: { type: String, default: '' },
    utmCampaign: { type: String, default: '' },
  },
  { timestamps: true, collection: 'analytics_events' }
);

const AiSettingsSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true },
    payload: { type: Schema.Types.Mixed, required: true },
    encryptedGeminiKey: { type: String, default: '' },
    logs: { type: Schema.Types.Mixed, default: [] },
  },
  { timestamps: true, collection: 'ai_settings' }
);

const AiLogSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    type: { type: String, enum: ['usage', 'error'], required: true, index: true },
    model: { type: String, required: true },
    promptPreview: { type: String, default: '' },
    status: { type: Number, required: true },
    message: { type: String, required: true },
  },
  { timestamps: true, collection: 'ai_logs' }
);

const EmailLogSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    kind: { type: String, required: true, index: true },
    provider: { type: String, required: true },
    recipient: { type: String, required: true, index: true },
    subject: { type: String, required: true },
    status: { type: String, enum: ['sent', 'failed', 'skipped'], required: true, index: true },
    attempts: { type: Number, default: 1 },
    idempotencyKey: { type: String, default: '', index: true },
    leadId: { type: String, default: '' },
    messageId: { type: String, default: '' },
    error: { type: String, default: '' },
  },
  { timestamps: true, collection: 'email_logs' }
);

const EncryptedSecretSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    cipherText: { type: String, default: '' },
    algorithm: { type: String, default: 'aes-256-gcm' },
  },
  { timestamps: true, collection: 'encrypted_secrets' }
);

ServiceSchema.index({ status: 1, order: 1 });
IndustrySchema.index({ status: 1, order: 1 });
ProjectSchema.index({ status: 1, order: 1 });
ProjectSchema.index({ status: 1, featured: 1, order: 1 });
ProjectSchema.index({ status: 1, category: 1, order: 1 });
BlogSchema.index({ status: 1, publishedAt: -1, createdAt: -1 });
BlogSchema.index({ status: 1, category: 1, publishedAt: -1 });
TeamMemberSchema.index({ status: 1, order: 1 });
TestimonialSchema.index({ status: 1, order: 1 });
LeadSchema.index({ status: 1, submittedAt: -1 });
LeadSchema.index({ email: 1, submittedAt: -1 });
LeadSchema.index({ phone: 1, submittedAt: -1 });
LeadSchema.index({ assignedToId: 1, status: 1 });
SessionSchema.index({ id: 1, userId: 1, active: 1 });
SessionSchema.index({ userId: 1, createdAt: -1 });
AuditLogSchema.index({ createdAt: -1 });
AuditLogSchema.index({ action: 1, createdAt: -1 });
AnalyticsEventSchema.index({ createdAt: -1 });
AnalyticsEventSchema.index({ eventType: 1, createdAt: -1 });
NotificationSchema.index({ read: 1, createdAt: -1 });
AiLogSchema.index({ createdAt: -1 });
EmailLogSchema.index({ idempotencyKey: 1, status: 1 });
RedirectSchema.index({ active: 1, fromPath: 1 });

export function getMongoModels() {
  return {
    Permission: getOrCreateModel('Permission', PermissionSchema),
    Role: getOrCreateModel('Role', RoleSchema),
    User: getOrCreateModel('User', UserSchema),
    Session: getOrCreateModel('Session', SessionSchema),
    Page: getOrCreateModel('Page', PageSchema),
    Navigation: getOrCreateModel('Navigation', NavigationSchema),
    Service: getOrCreateModel('Service', ServiceSchema),
    Industry: getOrCreateModel('Industry', IndustrySchema),
    ProjectCategory: getOrCreateModel('ProjectCategory', ProjectCategorySchema),
    Project: getOrCreateModel('Project', ProjectSchema),
    BlogCategory: getOrCreateModel('BlogCategory', BlogCategorySchema),
    Tag: getOrCreateModel('Tag', TagSchema),
    Blog: getOrCreateModel('Blog', BlogSchema),
    TeamMember: getOrCreateModel('TeamMember', TeamMemberSchema),
    Testimonial: getOrCreateModel('Testimonial', TestimonialSchema),
    Media: getOrCreateModel('Media', MediaSchema),
    Lead: getOrCreateModel('Lead', LeadSchema),
    LeadNote: getOrCreateModel('LeadNote', LeadNoteSchema),
    LeadActivity: getOrCreateModel('LeadActivity', LeadActivitySchema),
    Notification: getOrCreateModel('Notification', NotificationSchema),
    FeaturedApp: getOrCreateModel('FeaturedApp', FeaturedAppSchema),
    FooterSettings: getOrCreateModel('FooterSettings', FooterSettingsSchema),
    PopupSettings: getOrCreateModel('PopupSettings', PopupSettingsSchema),
    SiteSettings: getOrCreateModel('SiteSettings', SiteSettingsSchema),
    SeoSettings: getOrCreateModel('SeoSettings', SeoSettingsSchema),
    Redirect: getOrCreateModel('Redirect', RedirectSchema),
    AuditLog: getOrCreateModel('AuditLog', AuditLogSchema),
    AnalyticsEvent: getOrCreateModel('AnalyticsEvent', AnalyticsEventSchema),
    AiSettings: getOrCreateModel('AiSettings', AiSettingsSchema),
    AiLog: getOrCreateModel('AiLog', AiLogSchema),
    EmailLog: getOrCreateModel('EmailLog', EmailLogSchema),
    EncryptedSecret: getOrCreateModel('EncryptedSecret', EncryptedSecretSchema),
  };
}

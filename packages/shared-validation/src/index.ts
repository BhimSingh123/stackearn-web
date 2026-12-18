import { z } from 'zod';
import {
  ALL_PERMISSIONS,
  BLOG_STATUSES,
  LEAD_STATUSES,
  PUBLISH_STATUSES,
} from '../../shared-constants/src/index';

export function hasNoSqlOperators(value: unknown): boolean {
  if (value === null || typeof value !== 'object') return false;
  if (Array.isArray(value)) return value.some(hasNoSqlOperators);
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (k.startsWith('$') || k.includes('.')) return true;
    if (hasNoSqlOperators(v)) return true;
  }
  return false;
}

export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const safeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(isSafeUrl, 'URL must start with /, http://, or https://');

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').max(180),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
});

export const claimSuperAdminSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(180),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const signupSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Valid email address is required').max(180),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(16, 'Verification token is invalid').max(256),
});

export const resendVerificationSchema = z.object({
  email: z.string().trim().email('Valid email address is required').max(180),
});

export const publicLeadSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  companyName: z.string().trim().max(140).optional().default(''),
  email: z.string().trim().email('Valid email address is required').max(180),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => {
        const digits = v.replace(/[^0-9]/g, '');
        return digits.length >= 7 && digits.length <= 15;
      },
      { message: 'Please enter a valid phone number (7–15 digits).' }
    ),
  country: z.string().trim().max(100).optional().default('India'),
  serviceRequired: z.string().trim().max(140).optional().default('Not specified'),
  estimatedBudget: z.string().trim().max(100).optional().default('Not specified'),
  preferredContact: z.string().trim().max(60).optional().default(''),
  projectDetails: z
    .string()
    .trim()
    .min(10, 'Please enter at least 10 characters describing your project.')
    .max(4000),
  leadSource: z.string().trim().max(80).optional().default('get-a-quote'),
  landingPageUrl: z.string().trim().max(500).optional().default('/'),
  utmSource: z.string().trim().max(120).optional().default(''),
  utmMedium: z.string().trim().max(120).optional().default(''),
  utmCampaign: z.string().trim().max(120).optional().default(''),
  gclid: z.string().trim().max(160).optional().default(''),
});

export const updateLeadSchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  assignedToId: z.string().trim().max(80).optional().nullable(),
  assignedToName: z.string().trim().max(120).optional().nullable(),
  followUpDate: z.string().trim().max(40).optional().nullable(),
  serviceRequired: z.string().trim().max(140).optional(),
  estimatedBudget: z.string().trim().max(100).optional(),
  country: z.string().trim().max(100).optional(),
});

export const leadNoteSchema = z.object({
  content: z.string().trim().min(1, 'Note cannot be empty').max(2000),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  category: z.string().trim().min(2).max(80),
  platform: z.string().trim().min(2).max(80),
  frameType: z.enum(['mobile', 'browser', 'dashboard']).optional().default('browser'),
  iconUrl: safeUrlSchema.optional().default(''),
  tagline: z.string().trim().max(260).optional().default(''),
  shortSummary: z.string().trim().min(10).max(500),
  overview: z.string().trim().min(10).max(6000),
  clientDetails: z.string().trim().max(300).optional().default(''),
  association: z.string().trim().max(300).optional().default(''),
  industry: z.string().trim().max(200).optional().default(''),
  featuredImageUrl: safeUrlSchema.default('/assets/aistudio/image_93978ed1.png'),
  galleryImages: z
    .array(
      z.object({
        url: safeUrlSchema,
        caption: z.string().trim().max(200).optional(),
      })
    )
    .optional()
    .default([]),
  technologies: z.array(z.string().trim().max(60)).optional().default([]),
  features: z.array(z.string().trim().max(200)).optional().default([]),
  requirements: z.array(z.string().trim().max(400)).optional().default([]),
  objectives: z.array(z.string().trim().max(400)).optional().default([]),
  challengesList: z.array(z.string().trim().max(400)).optional().default([]),
  challengesNote: z.string().trim().max(400).optional().default(''),
  solutionApproach: z.array(z.string().trim().max(400)).optional().default([]),
  outcomesNote: z.string().trim().max(400).optional().default(''),
  websiteUrl: safeUrlSchema.optional().default(''),
  googlePlayUrl: safeUrlSchema.optional().default(''),
  appStoreUrl: safeUrlSchema.optional().default(''),
  featured: z.boolean().optional().default(false),
  order: z.number().int().min(0).max(999).optional().default(0),
  status: z.enum(PUBLISH_STATUSES).optional().default('published'),
  seoTitle: z.string().trim().max(180).optional().default(''),
  metaDescription: z.string().trim().max(320).optional().default(''),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(2).max(140),
  shortTitle: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/),
  index: z.string().trim().max(10).optional().default('01'),
  iconName: z.string().trim().max(40).optional().default('Code2'),
  accentVariant: z.enum(['blue', 'cyan']).optional().default('blue'),
  tagline: z.string().trim().max(220),
  summary: z.string().trim().min(10).max(600),
  overview: z.string().trim().min(10).max(6000),
  featuredImageUrl: safeUrlSchema.optional().default(''),
  deliverables: z.array(z.string().trim().max(240)).optional().default([]),
  technologies: z.array(z.string().trim().max(60)).optional().default([]),
  pricingLabel: z.string().trim().max(120).optional().default(''),
  ctaText: z.string().trim().max(80).optional().default('Request Quote'),
  ctaUrl: safeUrlSchema.optional().default('/contact#quote-section'),
  relatedProjectSlugs: z.array(z.string().trim().max(140)).optional().default([]),
  seoTitle: z.string().trim().max(180).optional().default(''),
  metaDescription: z.string().trim().max(320).optional().default(''),
  keywords: z.array(z.string().trim().max(80)).optional().default([]),
  featured: z.boolean().optional().default(false),
  order: z.number().int().min(0).max(999).optional().default(0),
  status: z.enum(PUBLISH_STATUSES).optional().default('published'),
});

export const industrySchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/),
  shortDescription: z.string().trim().min(10).max(400),
  iconName: z.string().trim().max(40).optional().default('Building2'),
  accentVariant: z.enum(['blue', 'cyan']).optional().default('blue'),
  heroImageUrl: safeUrlSchema.optional().default('/images/stackearn-ai-it-solutions-hero.jpg'),
  heroHeadline: z.string().trim().min(5).max(220),
  heroSummary: z.string().trim().min(10).max(600),
  overview: z.array(z.string().trim().max(1500)).optional().default([]),
  businessChallenges: z.array(z.string().trim().max(400)).optional().default([]),
  solutionSummary: z.string().trim().max(500).optional().default(''),
  digitalSolutions: z
    .array(
      z.object({
        title: z.string().trim().max(140),
        description: z.string().trim().max(500),
      })
    )
    .optional()
    .default([]),
  keyDeliverables: z.array(z.string().trim().max(240)).optional().default([]),
  technologies: z.array(z.string().trim().max(60)).optional().default([]),
  relatedProjectSlugs: z.array(z.string().trim().max(140)).optional().default([]),
  relatedServiceSlugs: z.array(z.string().trim().max(140)).optional().default([]),
  seoTitle: z.string().trim().max(180).optional().default(''),
  metaDescription: z.string().trim().max(320).optional().default(''),
  keywords: z.array(z.string().trim().max(80)).optional().default([]),
  order: z.number().int().min(0).max(999).optional().default(0),
  status: z.enum(PUBLISH_STATUSES).optional().default('published'),
});

export const blogSchema = z.object({
  title: z.string().trim().min(3).max(220),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(180)
    .regex(/^[a-z0-9-]+$/),
  category: z.string().trim().min(2).max(80),
  tags: z.array(z.string().trim().max(60)).optional().default([]),
  author: z.string().trim().min(2).max(120).default('Bhim Singh Saini'),
  excerpt: z.string().trim().min(10).max(500),
  contentHtmlOrMarkdown: z.string().trim().min(20).max(30000),
  featuredImageUrl: safeUrlSchema.optional().default('/assets/aistudio/image_9bbb4f97.png'),
  ogImageUrl: safeUrlSchema.optional().default(''),
  canonicalUrl: safeUrlSchema.optional().default(''),
  seoTitle: z.string().trim().max(180).optional().default(''),
  metaDescription: z.string().trim().max(320).optional().default(''),
  relatedSlugs: z.array(z.string().trim().max(180)).optional().default([]),
  status: z.enum(BLOG_STATUSES).optional().default('draft'),
  scheduledAt: z.string().trim().max(40).optional().default(''),
});

export const teamMemberSchema = z.object({
  name: z.string().trim().min(2).max(120),
  designation: z.string().trim().min(2).max(120),
  photoUrl: safeUrlSchema.default('/assets/aistudio/founder-bhim.jpg'),
  bio: z.string().trim().max(1000).optional().default(''),
  email: z.string().trim().email().optional().or(z.literal('')).default(''),
  linkedinUrl: safeUrlSchema.optional().default(''),
  githubUrl: safeUrlSchema.optional().default(''),
  order: z.number().int().min(0).max(999).optional().default(0),
  status: z.enum(PUBLISH_STATUSES).optional().default('published'),
});

export const testimonialSchema = z.object({
  clientName: z.string().trim().min(2).max(120),
  role: z.string().trim().max(120).optional().default(''),
  company: z.string().trim().min(2).max(140),
  avatarUrl: safeUrlSchema.optional().default(''),
  quote: z.string().trim().min(10).max(1200),
  rating: z.number().int().min(1).max(5).optional().default(5),
  projectTitle: z.string().trim().max(140).optional().default(''),
  featured: z.boolean().optional().default(true),
  status: z.enum(PUBLISH_STATUSES).optional().default('published'),
  order: z.number().int().min(0).max(999).optional().default(0),
});

export const roleCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9_]+$/),
  description: z.string().trim().max(300).optional().default(''),
  permissions: z.array(z.enum(ALL_PERMISSIONS)).min(1),
});

export const userCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(180),
  password: z.string().min(8).max(128),
  roleSlug: z.string().trim().min(2).max(80),
  status: z.enum(['active', 'inactive']).optional().default('active'),
});

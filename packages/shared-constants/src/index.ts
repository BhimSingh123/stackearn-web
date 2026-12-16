export const BRAND_COLORS = {
  navy: '#002060',
  primaryBlue: '#1274C0',
  orange: '#FF6C00',
  surfaceLight: '#F7FAFF',
  surfaceTint: '#EFF5FE',
  border: '#DCE7F5',
} as const;

export const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Qualified',
  'Proposal Sent',
  'Negotiation',
  'Won',
  'Lost',
  'Closed',
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const PUBLISH_STATUSES = ['draft', 'published', 'archived'] as const;
export type PublishStatus = (typeof PUBLISH_STATUSES)[number];

export const BLOG_STATUSES = ['draft', 'published', 'scheduled', 'archived'] as const;
export type BlogStatus = (typeof BLOG_STATUSES)[number];

export const LEAD_SOURCES = [
  'get-a-quote',
  'contact-us',
  'hire-stackearn',
  'start-project',
  'website-development',
  'whatsapp',
  'custom-form',
  'manual-admin',
] as const;

export type LeadSource = (typeof LEAD_SOURCES)[number];

export const SYSTEM_ROLE_SLUGS = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  CONTENT_MANAGER: 'content_manager',
  LEAD_MANAGER: 'lead_manager',
  SEO_MANAGER: 'seo_manager',
  STAFF_MEMBER: 'staff_member',
} as const;

export const ALL_PERMISSIONS = [
  'dashboard:view',
  'leads:read',
  'leads:create',
  'leads:update',
  'leads:delete',
  'leads:export',
  'leads:assign',
  'projects:read',
  'projects:write',
  'projects:publish',
  'projects:delete',
  'services:read',
  'services:write',
  'services:delete',
  'industries:read',
  'industries:write',
  'industries:delete',
  'pages:read',
  'pages:write',
  'pages:publish',
  'blogs:read',
  'blogs:write',
  'blogs:publish',
  'blogs:delete',
  'team:manage',
  'testimonials:manage',
  'media:read',
  'media:upload',
  'media:delete',
  'featured_app:manage',
  'footer:manage',
  'navigation:manage',
  'popups:manage',
  'ai:manage',
  'forms:manage',
  'security:manage',
  'email:manage',
  'seo:manage',
  'analytics:view',
  'users:manage',
  'roles:manage',
  'audit:view',
  'settings:manage',
] as const;

export type PermissionKey = (typeof ALL_PERMISSIONS)[number];

export const DEFAULT_ROLE_DEFINITIONS: Array<{
  name: string;
  slug: string;
  description: string;
  isSystem: boolean;
  permissions: PermissionKey[];
}> = [
  {
    name: 'Super Admin',
    slug: SYSTEM_ROLE_SLUGS.SUPER_ADMIN,
    description:
      'Complete system access including users, roles, security, API keys, and all CMS/CRM modules.',
    isSystem: true,
    permissions: [...ALL_PERMISSIONS],
  },
  {
    name: 'Admin',
    slug: SYSTEM_ROLE_SLUGS.ADMIN,
    description:
      'Manage website content, projects, services, industries, blogs, and customer enquiries.',
    isSystem: true,
    permissions: [
      'dashboard:view',
      'leads:read',
      'leads:create',
      'leads:update',
      'leads:export',
      'leads:assign',
      'projects:read',
      'projects:write',
      'projects:publish',
      'projects:delete',
      'services:read',
      'services:write',
      'services:delete',
      'industries:read',
      'industries:write',
      'industries:delete',
      'pages:read',
      'pages:write',
      'pages:publish',
      'blogs:read',
      'blogs:write',
      'blogs:publish',
      'blogs:delete',
      'team:manage',
      'testimonials:manage',
      'media:read',
      'media:upload',
      'media:delete',
      'featured_app:manage',
      'footer:manage',
      'navigation:manage',
      'popups:manage',
      'forms:manage',
      'seo:manage',
      'analytics:view',
    ],
  },
  {
    name: 'Content Manager',
    slug: SYSTEM_ROLE_SLUGS.CONTENT_MANAGER,
    description:
      'Manage pages, blog articles, portfolio projects, media assets, team, and testimonials.',
    isSystem: true,
    permissions: [
      'dashboard:view',
      'projects:read',
      'projects:write',
      'projects:publish',
      'services:read',
      'industries:read',
      'pages:read',
      'pages:write',
      'pages:publish',
      'blogs:read',
      'blogs:write',
      'blogs:publish',
      'team:manage',
      'testimonials:manage',
      'media:read',
      'media:upload',
      'featured_app:manage',
    ],
  },
  {
    name: 'Lead Manager',
    slug: SYSTEM_ROLE_SLUGS.LEAD_MANAGER,
    description:
      'Manage website enquiries, lead assignments, internal notes, follow-ups, statuses, and exports.',
    isSystem: true,
    permissions: [
      'dashboard:view',
      'leads:read',
      'leads:create',
      'leads:update',
      'leads:export',
      'leads:assign',
      'analytics:view',
    ],
  },
  {
    name: 'SEO Manager',
    slug: SYSTEM_ROLE_SLUGS.SEO_MANAGER,
    description:
      'Manage metadata, sitemaps, URL redirects, Open Graph defaults, and search analytics.',
    isSystem: true,
    permissions: [
      'dashboard:view',
      'pages:read',
      'blogs:read',
      'seo:manage',
      'analytics:view',
    ],
  },
  {
    name: 'Staff Member',
    slug: SYSTEM_ROLE_SLUGS.STAFF_MEMBER,
    description:
      'Verified workspace member with read-only dashboard overview until granted module roles by Super Admin.',
    isSystem: true,
    permissions: ['dashboard:view'],
  },
];

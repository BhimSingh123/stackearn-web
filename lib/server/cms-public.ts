import { readDb } from './db';

export async function getPublicNavigationAndFooter() {
  const db = await readDb();
  return {
    navigation: db.navigation,
    footer: db.footer,
    featuredApp: db.featuredApp,
    popup: db.popup,
    services: db.services
      .filter((s) => s.status === 'published')
      .sort((a, b) => a.order - b.order)
      .map((s) => ({ title: s.title, slug: s.slug })),
    siteSettings: {
      siteName: db.siteSettings.siteName,
      tagline: db.siteSettings.tagline,
      logoUrl: db.siteSettings.logoUrl,
      faviconUrl: db.siteSettings.faviconUrl,
      contactEmail: db.siteSettings.contactEmail,
      phoneDisplay: db.siteSettings.phoneDisplay,
      whatsappNumber: db.siteSettings.whatsappNumber,
      whatsappUrl: db.siteSettings.whatsappUrl,
      address: db.siteSettings.address,
      primaryColor: db.siteSettings.primaryColor,
      secondaryColor: db.siteSettings.secondaryColor,
      accentColor: db.siteSettings.accentColor,
      announcementEnabled: db.siteSettings.announcementEnabled,
      announcementText: db.siteSettings.announcementText,
      announcementUrl: db.siteSettings.announcementUrl,
      cookieNoticeEnabled: db.siteSettings.cookieNoticeEnabled,
      cookieNoticeText: db.siteSettings.cookieNoticeText,
      maintenanceMode: db.siteSettings.maintenanceMode,
      maintenanceMessage: db.siteSettings.maintenanceMessage,
      securitySettings: {
        captchaMode: db.siteSettings.securitySettings.captchaMode,
        turnstileSiteKey: db.siteSettings.securitySettings.turnstileSiteKey,
      },
      forms: (db.siteSettings.forms || []).map((f) => ({
        key: f.key,
        name: f.name,
        enabled: f.enabled,
        captchaProtected: f.captchaProtected,
        successMessage: f.successMessage,
      })),
    },
    seoSettings: db.seoSettings,
    redirects: (db.redirects || [])
      .filter((r) => r.active)
      .map((r) => ({
        fromPath: r.fromPath,
        toPath: r.toPath,
        statusCode: r.statusCode,
      })),
    aiSettings: {
      enabled: db.aiSettings.enabled,
      welcomeMessage: db.aiSettings.welcomeMessage,
    },
  };
}

export async function getPublishedServices() {
  const db = await readDb();
  return db.services
    .filter((s) => s.status === 'published')
    .sort((a, b) => a.order - b.order);
}

export async function getPublishedServiceBySlug(slug: string) {
  const db = await readDb();
  return db.services.find(
    (s) => s.slug === slug && s.status === 'published'
  );
}

export async function getPublishedIndustries() {
  const db = await readDb();
  return db.industries
    .filter((i) => i.status === 'published')
    .sort((a, b) => a.order - b.order);
}

export async function getPublishedIndustryBySlug(slug: string) {
  const db = await readDb();
  return db.industries.find(
    (i) => i.slug === slug && i.status === 'published'
  );
}

export async function getPublishedProjects() {
  const db = await readDb();
  return db.projects
    .filter((p) => p.status === 'published')
    .sort((a, b) => a.order - b.order);
}

export async function getPublishedProjectBySlug(slug: string) {
  const db = await readDb();
  return db.projects.find(
    (p) => p.slug === slug && p.status === 'published'
  );
}

export async function getPublishedBlogs() {
  const db = await readDb();
  return db.blogs
    .filter((b) => b.status === 'published')
    .sort((a, b) =>
      (b.publishedAt || b.createdAt).localeCompare(a.publishedAt || a.createdAt)
    );
}

export async function getPublishedBlogBySlug(slug: string) {
  const db = await readDb();
  return db.blogs.find(
    (b) => b.slug === slug && b.status === 'published'
  );
}

export async function getPublishedTeamMembers() {
  const db = await readDb();
  return db.teamMembers
    .filter((m) => m.status === 'published')
    .sort((a, b) => a.order - b.order);
}

export async function getPublishedTestimonials() {
  const db = await readDb();
  return db.testimonials
    .filter((t) => t.status === 'published')
    .sort((a, b) => a.order - b.order);
}

export async function getPublishedPageBySlug(slug: string) {
  const db = await readDb();
  return db.pages.find(
    (p) => p.slug === slug && p.status === 'published'
  );
}

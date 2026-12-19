'use client';

export interface PublicBundleData {
  navigation?: {
    headerLinks?: Array<{
      id: string;
      label: string;
      href: string;
      hasDropdown?: 'services' | 'industries';
      enabled: boolean;
      order: number;
    }>;
    primaryCtaLabel?: string;
    primaryCtaHref?: string;
  };
  services?: Array<{
    slug: string;
    title: string;
    tagline: string;
  }>;
  industries?: Array<{
    slug: string;
    name: string;
    shortDescription: string;
    iconName: string;
    accentVariant?: string;
  }>;
  redirects?: Array<{
    fromPath: string;
    toPath: string;
    statusCode: 301 | 302;
  }>;
  popup?: {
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
  };
  aiSettings?: {
    enabled?: boolean;
    welcomeMessage?: string;
  };
  seoSettings?: {
    googleAnalyticsId?: string;
  };
  siteSettings?: {
    siteName?: string;
    faviconUrl?: string;
    primaryColor?: string;
    secondaryColor?: string;
    accentColor?: string;
    announcementEnabled?: boolean;
    announcementText?: string;
    announcementUrl?: string;
    cookieNoticeEnabled?: boolean;
    cookieNoticeText?: string;
    maintenanceMode?: boolean;
    maintenanceMessage?: string;
    securitySettings?: {
      captchaMode?: 'svg-captcha' | 'turnstile' | 'disabled' | 'none';
      turnstileSiteKey?: string;
    };
    forms?: Array<{
      key: string;
      enabled: boolean;
      captchaProtected: boolean;
      successMessage: string;
    }>;
  };
}

const CLIENT_BUNDLE_TTL_MS = 60 * 1000;

let cachedBundle: PublicBundleData | null = null;
let cachedAtMs = 0;
let inFlightPromise: Promise<PublicBundleData | null> | null = null;

export function invalidatePublicBundleClientCache(): void {
  cachedBundle = null;
  cachedAtMs = 0;
  inFlightPromise = null;
}

export async function fetchPublicBundleOnce(): Promise<PublicBundleData | null> {
  const now = Date.now();
  if (cachedBundle && now - cachedAtMs < CLIENT_BUNDLE_TTL_MS) {
    return cachedBundle;
  }
  if (inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = (async () => {
    try {
      const res = await fetch('/api/v1/public-bundle');
      if (!res.ok) return null;
      const payload = (await res.json()) as { data?: PublicBundleData };
      if (!payload?.data) return null;
      cachedBundle = payload.data;
      cachedAtMs = Date.now();
      return cachedBundle;
    } catch {
      return null;
    } finally {
      inFlightPromise = null;
    }
  })();

  return inFlightPromise;
}

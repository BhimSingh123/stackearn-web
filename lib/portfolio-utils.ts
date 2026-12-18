export type ProjectFrameType = 'mobile' | 'browser' | 'dashboard';

export interface PortfolioFilterItem {
  category: string;
  platform?: string;
  linkType?: 'website' | 'google-play' | 'none';
  frameType?: ProjectFrameType;
  externalUrl?: string;
  googlePlayUrl?: string;
  appStoreUrl?: string;
  websiteUrl?: string;
  title: string;
  shortSummary: string;
  verifiedTechnologies?: string[];
  technologies?: string[];
  status?: string;
}

export interface PortfolioCategoryTab {
  id: string;
  label: string;
  shortLabel: string;
  primaryInBar: boolean;
  hideIfEmpty?: boolean;
}

export const PORTFOLIO_CATEGORY_TABS: PortfolioCategoryTab[] = [
  { id: 'all', label: 'All Projects', shortLabel: 'All Projects', primaryInBar: true },
  { id: 'mobile-apps', label: 'Mobile Apps', shortLabel: 'Mobile Apps', primaryInBar: true },
  { id: 'websites', label: 'Websites', shortLabel: 'Websites', primaryInBar: true },
  {
    id: 'sports-tournament',
    label: 'Sports & Tournament Management',
    shortLabel: 'Sports & Tournament',
    primaryInBar: true,
  },
  {
    id: 'live-streaming',
    label: 'Live Streaming Applications',
    shortLabel: 'Live Streaming',
    primaryInBar: true,
  },
  {
    id: 'social-audio',
    label: 'Social Audio & Communication',
    shortLabel: 'Social Audio',
    primaryInBar: true,
  },
  {
    id: 'ecommerce',
    label: 'E-Commerce & Multi-Vendor',
    shortLabel: 'E-Commerce',
    primaryInBar: true,
  },
  {
    id: 'multi-vendor',
    label: 'Multi-Vendor Platforms',
    shortLabel: 'Multi-Vendor',
    primaryInBar: false,
  },
  {
    id: 'society-management',
    label: 'Society Management',
    shortLabel: 'Society Management',
    primaryInBar: true,
  },
  {
    id: 'taxi-dispatch',
    label: 'Taxi & Dispatch',
    shortLabel: 'Taxi & Dispatch',
    primaryInBar: true,
  },
  {
    id: 'inspection-systems',
    label: 'Inspection Systems',
    shortLabel: 'Inspection',
    primaryInBar: false,
  },
  {
    id: 'video-utility',
    label: 'Video Utility Applications',
    shortLabel: 'Video Utility',
    primaryInBar: false,
  },
  {
    id: 'trading-applications',
    label: 'Trading Applications',
    shortLabel: 'Trading Apps',
    primaryInBar: false,
  },
  {
    id: 'real-estate',
    label: 'Real Estate Platforms',
    shortLabel: 'Real Estate',
    primaryInBar: false,
  },
  {
    id: 'gaming-applications',
    label: 'Gaming Applications',
    shortLabel: 'Gaming Apps',
    primaryInBar: false,
    hideIfEmpty: true,
  },
  {
    id: 'other-software',
    label: 'Other Software Projects',
    shortLabel: 'Other Software',
    primaryInBar: false,
  },
];

export const ADMIN_PROJECT_CATEGORIES: string[] = [
  'Sports & Tournament Management',
  'Live Streaming Applications',
  'Social Audio & Communication',
  'E-Commerce & Multi-Vendor',
  'Multi-Vendor Platform',
  'Real Estate Website',
  'Society Management',
  'Taxi & Dispatch',
  'Inspection Systems',
  'Video Utility Applications',
  'Trading Applications',
  'Gaming Applications',
  'Other Software Projects',
];

export function slugifyProjectTitle(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function isVerifiedPlayStoreUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname.toLowerCase() === 'play.google.com' &&
      parsed.pathname.includes('/store/apps') &&
      Boolean(parsed.searchParams.get('id'))
    );
  } catch {
    return false;
  }
}

export function isVerifiedWebsiteUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      !parsed.hostname.toLowerCase().includes('play.google.com') &&
      !parsed.hostname.toLowerCase().includes('apps.apple.com')
    );
  } catch {
    return false;
  }
}

export function inferProjectFrameType(item: {
  frameType?: string;
  category?: string;
  platform?: string;
  linkType?: string;
  googlePlayUrl?: string;
}): ProjectFrameType {
  if (
    item.frameType === 'mobile' ||
    item.frameType === 'browser' ||
    item.frameType === 'dashboard'
  ) {
    return item.frameType;
  }
  const cat = (item.category || '').toLowerCase();
  const plat = (item.platform || '').toLowerCase();
  if (
    cat.includes('inspection') ||
    cat.includes('trading') ||
    cat.includes('crm') ||
    cat.includes('dashboard') ||
    cat.includes('other software') ||
    plat.includes('desktop') ||
    plat.includes('python')
  ) {
    return 'dashboard';
  }
  if (
    item.linkType === 'google-play' ||
    isVerifiedPlayStoreUrl(item.googlePlayUrl) ||
    plat.includes('android') ||
    plat.includes('ios') ||
    plat.includes('flutter') ||
    cat.includes('mobile') ||
    cat.includes('live streaming') ||
    cat.includes('social audio') ||
    cat.includes('voice chat') ||
    cat.includes('taxi') ||
    cat.includes('society') ||
    cat.includes('video utility')
  ) {
    return 'mobile';
  }
  return 'browser';
}

export function isMobilePortfolioProject(item: PortfolioFilterItem): boolean {
  const frame = inferProjectFrameType(item);
  const plat = (item.platform || '').toLowerCase();
  const cat = (item.category || '').toLowerCase();
  return (
    frame === 'mobile' ||
    item.linkType === 'google-play' ||
    isVerifiedPlayStoreUrl(item.googlePlayUrl || item.externalUrl) ||
    plat.includes('android') ||
    plat.includes('ios') ||
    cat.includes('mobile')
  );
}

export function isWebPortfolioProject(item: PortfolioFilterItem): boolean {
  const frame = inferProjectFrameType(item);
  const plat = (item.platform || '').toLowerCase();
  const cat = (item.category || '').toLowerCase();
  return (
    frame === 'browser' ||
    frame === 'dashboard' ||
    item.linkType === 'website' ||
    isVerifiedWebsiteUrl(item.websiteUrl || item.externalUrl) ||
    plat.includes('web') ||
    cat.includes('website') ||
    cat.includes('e-commerce') ||
    cat.includes('ecommerce') ||
    cat.includes('multi-vendor') ||
    cat.includes('real estate') ||
    cat.includes('inspection') ||
    cat.includes('trading') ||
    cat.includes('other software')
  );
}

export function matchesPortfolioFilter(
  item: PortfolioFilterItem,
  filterId: string
): boolean {
  if (!filterId || filterId === 'all') return true;
  const cat = (item.category || '').toLowerCase();
  const plat = (item.platform || '').toLowerCase();
  const title = (item.title || '').toLowerCase();

  switch (filterId) {
    case 'mobile-apps':
      return isMobilePortfolioProject(item);
    case 'websites':
      return isWebPortfolioProject(item);
    case 'sports-tournament':
      return cat.includes('sports') || cat.includes('tournament');
    case 'live-streaming':
      return cat.includes('live streaming') || cat.includes('streaming');
    case 'social-audio':
      return (
        cat.includes('social audio') ||
        cat.includes('voice chat') ||
        cat.includes('audio') ||
        cat.includes('communication')
      );
    case 'ecommerce':
      return (
        cat.includes('e-commerce') ||
        cat.includes('ecommerce') ||
        cat.includes('shopify')
      );
    case 'multi-vendor':
      return (
        cat.includes('multi-vendor') ||
        cat.includes('marketplace') ||
        cat.includes('offers')
      );
    case 'society-management':
      return cat.includes('society') || cat.includes('property');
    case 'taxi-dispatch':
      return cat.includes('taxi') || cat.includes('dispatch');
    case 'inspection-systems':
      return cat.includes('inspection');
    case 'video-utility':
      return cat.includes('video utility') || cat.includes('downloader');
    case 'trading-applications':
      return cat.includes('trading');
    case 'real-estate':
      return cat.includes('real estate');
    case 'gaming-applications':
      return cat.includes('gaming');
    case 'other-software':
      return (
        cat.includes('other software') ||
        cat.includes('software') ||
        cat.includes('crm') ||
        cat.includes('erp') ||
        plat.includes('python') ||
        title.includes('trading market')
      );
    default: {
      // Custom dynamic category slug or exact category name match
      const normalizedFilter = filterId.toLowerCase().trim();
      return (
        slugifyProjectTitle(cat) === normalizedFilter ||
        cat === normalizedFilter ||
        cat.includes(normalizedFilter)
      );
    }
  }
}

export function getVisiblePortfolioTabs<T extends PortfolioFilterItem>(
  projects: T[]
): Array<PortfolioCategoryTab & { count: number }> {
  const knownTabs = PORTFOLIO_CATEGORY_TABS.map((tab) => ({
    ...tab,
    count: projects.filter((p) => matchesPortfolioFilter(p, tab.id)).length,
  })).filter((tab) => {
    if (tab.id === 'all') return true;
    if (tab.hideIfEmpty && tab.count === 0) return false;
    return tab.count > 0 || tab.primaryInBar;
  });

  // Dynamically add any custom category from CMS projects not matched by named category tabs
  const categorySpecificTabs = PORTFOLIO_CATEGORY_TABS.filter(
    (t) =>
      t.id !== 'all' &&
      t.id !== 'mobile-apps' &&
      t.id !== 'websites' &&
      t.id !== 'other-software'
  );
  const customTabs: Array<PortfolioCategoryTab & { count: number }> = [];
  const seenCustom = new Set<string>();

  for (const p of projects) {
    const slug = slugifyProjectTitle(p.category || '');
    if (!slug || seenCustom.has(slug)) continue;
    const categoryLower = (p.category || '').toLowerCase();
    const coveredByStandard =
      categoryLower.includes('other software') ||
      categorySpecificTabs.some((t) => matchesPortfolioFilter(p, t.id));
    if (!coveredByStandard) {
      seenCustom.add(slug);
      customTabs.push({
        id: slug,
        label: p.category,
        shortLabel: p.category,
        primaryInBar: false,
        count: projects.filter((item) => matchesPortfolioFilter(item, slug)).length,
      });
    }
  }

  return [...knownTabs, ...customTabs];
}

export function groupProjectsForAllView<T extends PortfolioFilterItem>(projects: T[]): {
  mobileApps: T[];
  webAndPlatforms: T[];
} {
  const mobileApps: T[] = [];
  const webAndPlatforms: T[] = [];
  for (const project of projects) {
    if (isMobilePortfolioProject(project)) {
      mobileApps.push(project);
    } else {
      webAndPlatforms.push(project);
    }
  }
  return { mobileApps, webAndPlatforms };
}

export function matchesSearchQuery(
  item: PortfolioFilterItem,
  query: string
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const techs = (item.verifiedTechnologies || item.technologies || []).join(' ').toLowerCase();
  return (
    item.title.toLowerCase().includes(q) ||
    item.category.toLowerCase().includes(q) ||
    item.shortSummary.toLowerCase().includes(q) ||
    (item.platform || '').toLowerCase().includes(q) ||
    techs.includes(q)
  );
}

import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getVisiblePortfolioTabs,
  groupProjectsForAllView,
  inferProjectFrameType,
  isVerifiedPlayStoreUrl,
  isVerifiedWebsiteUrl,
  matchesPortfolioFilter,
  matchesSearchQuery,
  slugifyProjectTitle,
  type PortfolioFilterItem,
} from './portfolio-utils';

const SAMPLE_PROJECTS: PortfolioFilterItem[] = [
  {
    title: 'TennisKhelo',
    category: 'Sports & Tournament Management',
    platform: 'Android & iOS, Web',
    linkType: 'google-play',
    googlePlayUrl: 'https://play.google.com/store/apps/details?id=com.fp.tennis',
    websiteUrl: 'https://tenniskhelo.com/',
    shortSummary: 'Multi-sport and tournament management platform.',
    verifiedTechnologies: ['Android', 'iOS', 'REST APIs'],
  },
  {
    title: 'ZIGO Live',
    category: 'Live Streaming Applications',
    platform: 'Android',
    linkType: 'google-play',
    googlePlayUrl: 'https://play.google.com/store/apps/details?id=com.stackearn.zigo.live&hl=en_IN',
    shortSummary: 'Live streaming and video rooms app.',
    verifiedTechnologies: ['Android', 'WebRTC'],
  },
  {
    title: 'Ethno Shop',
    category: 'E-Commerce & Multi-Vendor',
    platform: 'Web & Mobile (Shopify)',
    linkType: 'none',
    frameType: 'browser',
    shortSummary: 'Modern e-commerce website and mobile store.',
    verifiedTechnologies: ['Shopify', 'Liquid'],
  },
  {
    title: 'Inspection Management System',
    category: 'Inspection Systems',
    platform: 'Web & Dashboard',
    linkType: 'none',
    frameType: 'dashboard',
    shortSummary: 'Digital inspection checklists and fleet audit system.',
    verifiedTechnologies: ['Next.js', 'PostgreSQL'],
  },
];

test('slugifyProjectTitle generates clean lowercase slugs', () => {
  assert.equal(slugifyProjectTitle('TennisKhelo App & Portal!'), 'tenniskhelo-app-portal');
  assert.equal(slugifyProjectTitle('  Taximo Dispatch  '), 'taximo-dispatch');
});

test('Play Store and Website URL verifiers reject invalid or swapped links', () => {
  assert.equal(
    isVerifiedPlayStoreUrl('https://play.google.com/store/apps/details?id=com.fp.tennis'),
    true
  );
  assert.equal(isVerifiedPlayStoreUrl('https://tenniskhelo.com/'), false);
  assert.equal(isVerifiedPlayStoreUrl('javascript:alert(1)'), false);

  assert.equal(isVerifiedWebsiteUrl('https://tenniskhelo.com/'), true);
  assert.equal(
    isVerifiedWebsiteUrl('https://play.google.com/store/apps/details?id=com.fp.tennis'),
    false
  );
});

test('inferProjectFrameType picks mobile, browser, and dashboard frames accurately', () => {
  assert.equal(inferProjectFrameType(SAMPLE_PROJECTS[0]), 'mobile');
  assert.equal(inferProjectFrameType(SAMPLE_PROJECTS[2]), 'browser');
  assert.equal(inferProjectFrameType(SAMPLE_PROJECTS[3]), 'dashboard');
});

test('matchesPortfolioFilter and groupProjectsForAllView separate mobile vs web/platforms', () => {
  assert.equal(matchesPortfolioFilter(SAMPLE_PROJECTS[0], 'sports-tournament'), true);
  assert.equal(matchesPortfolioFilter(SAMPLE_PROJECTS[1], 'live-streaming'), true);
  assert.equal(matchesPortfolioFilter(SAMPLE_PROJECTS[2], 'ecommerce'), true);
  assert.equal(matchesPortfolioFilter(SAMPLE_PROJECTS[3], 'inspection-systems'), true);
  assert.equal(matchesPortfolioFilter(SAMPLE_PROJECTS[0], 'gaming-applications'), false);

  const grouped = groupProjectsForAllView(SAMPLE_PROJECTS);
  assert.equal(grouped.mobileApps.length, 2);
  assert.equal(grouped.webAndPlatforms.length, 2);
});

test('getVisiblePortfolioTabs hides unpublished empty gaming category and adds custom categories', () => {
  const tabsWithoutGaming = getVisiblePortfolioTabs(SAMPLE_PROJECTS);
  assert.equal(
    tabsWithoutGaming.some((t) => t.id === 'gaming-applications'),
    false
  );

  const withCustom = getVisiblePortfolioTabs([
    ...SAMPLE_PROJECTS,
    {
      title: 'Clinic SaaS',
      category: 'Healthcare CRM',
      platform: 'Web',
      shortSummary: 'Clinic system',
    },
  ]);
  assert.equal(
    withCustom.some((t) => t.id === 'healthcare-crm' && t.label === 'Healthcare CRM'),
    true
  );
});

test('matchesSearchQuery searches across title, category, platform, and tech', () => {
  assert.equal(matchesSearchQuery(SAMPLE_PROJECTS[0], 'tennis'), true);
  assert.equal(matchesSearchQuery(SAMPLE_PROJECTS[2], 'shopify'), true);
  assert.equal(matchesSearchQuery(SAMPLE_PROJECTS[3], 'nonexistent-xyz'), false);
});

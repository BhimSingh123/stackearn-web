'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Building2,
  ChevronDown,
  ClipboardCheck,
  Cpu,
  Gamepad2,
  Globe,
  Layers,
  LayoutGrid,
  Mic,
  Monitor,
  Navigation,
  PlayCircle,
  Search,
  ShoppingCart,
  Smartphone,
  Store,
  Trophy,
  Video,
  X,
} from 'lucide-react';
import PortfolioCard from './PortfolioCard';
import type { PortfolioProject } from '@/lib/stackearn-data';
import {
  getVisiblePortfolioTabs,
  groupProjectsForAllView,
  matchesPortfolioFilter,
  matchesSearchQuery,
} from '@/lib/portfolio-utils';

function getTabIcon(tabId: string): React.ComponentType<{ className?: string }> {
  switch (tabId) {
    case 'all':
      return LayoutGrid;
    case 'mobile-apps':
      return Smartphone;
    case 'websites':
      return Monitor;
    case 'sports-tournament':
      return Trophy;
    case 'live-streaming':
      return PlayCircle;
    case 'social-audio':
      return Mic;
    case 'ecommerce':
      return ShoppingCart;
    case 'multi-vendor':
      return Store;
    case 'society-management':
      return Building2;
    case 'taxi-dispatch':
      return Navigation;
    case 'inspection-systems':
      return ClipboardCheck;
    case 'video-utility':
      return Video;
    case 'trading-applications':
      return Activity;
    case 'real-estate':
      return Globe;
    case 'gaming-applications':
      return Gamepad2;
    case 'other-software':
      return Cpu;
    default:
      return Layers;
  }
}

export default function PortfolioGridClient({
  projects,
}: {
  projects: PortfolioProject[];
}) {
  const [selectedId, setSelectedId] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [moreOpen, setMoreOpen] = useState<boolean>(false);
  const moreRef = useRef<HTMLDivElement>(null);

  const visibleTabs = useMemo(() => getVisiblePortfolioTabs(projects), [projects]);
  const primaryTabs = useMemo(
    () => visibleTabs.filter((t) => t.primaryInBar),
    [visibleTabs]
  );
  const overflowTabs = useMemo(
    () => visibleTabs.filter((t) => !t.primaryInBar),
    [visibleTabs]
  );

  const activeOverflowTab = useMemo(
    () => overflowTabs.find((t) => t.id === selectedId),
    [overflowTabs, selectedId]
  );

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const filtered = useMemo(() => {
    return projects.filter(
      (project) =>
        matchesPortfolioFilter(project, selectedId) &&
        matchesSearchQuery(project, search)
    );
  }, [projects, selectedId, search]);

  const { mobileApps, webAndPlatforms } = useMemo(
    () => groupProjectsForAllView(filtered),
    [filtered]
  );

  const showGroupedAllView = selectedId === 'all' && !search.trim();
  const activeTabObj = visibleTabs.find((t) => t.id === selectedId);

  return (
    <div>
      {/* Top Category Filter Bar & Compact Search */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#DCE7F5] bg-[#F4F8FE]/80 p-3 shadow-xs">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-2"
          >
            {primaryTabs.map((tab) => {
              const active = selectedId === tab.id;
              const Icon = getTabIcon(tab.id);

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedId(tab.id);
                    setMoreOpen(false);
                  }}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1274C0] ${
                    active
                      ? 'bg-[#0B2447] text-white shadow-[0_8px_20px_-4px_rgba(11,36,71,0.42)]'
                      : 'border border-[#DCE7F5] bg-white text-[#385073] hover:border-[#1274C0]/60 hover:text-[#002060]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      active ? 'text-white' : 'text-[#1274C0]'
                    }`}
                  />
                  <span>{tab.shortLabel}</span>
                </button>
              );
            })}

            {overflowTabs.length > 0 && (
              <div ref={moreRef} className="relative">
                <button
                  type="button"
                  aria-expanded={moreOpen}
                  aria-haspopup="menu"
                  onClick={() => setMoreOpen((prev) => !prev)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1274C0] ${
                    activeOverflowTab
                      ? 'bg-[#0B2447] text-white shadow-[0_8px_20px_-4px_rgba(11,36,71,0.42)]'
                      : 'border border-[#DCE7F5] bg-white text-[#385073] hover:border-[#1274C0]/60 hover:text-[#002060]'
                  }`}
                >
                  <span>
                    {activeOverflowTab ? activeOverflowTab.shortLabel : 'More'}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      moreOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {moreOpen && (
                  <div
                    role="menu"
                    className="absolute left-0 top-full z-40 mt-2 w-60 rounded-2xl border border-[#DCE7F5] bg-white p-1.5 shadow-[0_20px_44px_rgba(0,32,96,0.16)] sm:left-auto sm:right-0"
                  >
                    {overflowTabs.map((tab) => {
                      const active = selectedId === tab.id;
                      const Icon = getTabIcon(tab.id);
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setSelectedId(tab.id);
                            setMoreOpen(false);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-[#0B2447] text-white'
                              : 'text-[#1E3A5F] hover:bg-[#F2F7FE] hover:text-[#002060]'
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <Icon
                              className={`h-3.5 w-3.5 shrink-0 ${
                                active ? 'text-white' : 'text-[#1274C0]'
                              }`}
                            />
                            <span className="truncate">{tab.label}</span>
                          </span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                              active
                                ? 'bg-white/20 text-white'
                                : 'bg-[#EEF5FE] text-[#1274C0]'
                            }`}
                          >
                            {tab.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Search Input */}
          <div className="relative w-full xl:w-64 shrink-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4C6285]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search apps, tech, category..."
              aria-label="Search portfolio projects"
              className="h-[38px] w-full rounded-xl border border-[#DCE7F5] bg-white pl-9 pr-8 text-xs font-medium text-[#002060] placeholder:text-[#6B82A6] focus:border-[#1274C0] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4C6285] hover:text-[#002060]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grouped View ("All Projects" default without active search) */}
      {showGroupedAllView ? (
        <div className="mt-10 space-y-14">
          {mobileApps.length > 0 && (
            <section aria-labelledby="portfolio-mobile-heading">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E6EFFA] pb-3.5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF3FE] text-[#1274C0]">
                    <Smartphone className="h-5 w-5" />
                  </span>
                  <h2
                    id="portfolio-mobile-heading"
                    className="font-display text-xl font-extrabold text-[#002060] sm:text-2xl"
                  >
                    Mobile Applications
                  </h2>
                  <span className="rounded-lg border border-[#DCE7F5] bg-[#F2F7FE] px-3 py-1 text-xs font-semibold text-[#1274C0]">
                    Production-Ready Apps on Google Play &amp; Mobile
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedId('mobile-apps')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1274C0] transition-colors hover:text-[#FF6C00] sm:text-sm"
                >
                  <span>View All Mobile Apps</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {mobileApps.map((project, idx) => (
                  <PortfolioCard
                    key={project.slug}
                    project={project}
                    variant="wide"
                    indexNumber={idx + 1}
                  />
                ))}
              </div>
            </section>
          )}

          {webAndPlatforms.length > 0 && (
            <section aria-labelledby="portfolio-web-heading">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E6EFFA] pb-3.5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF3FE] text-[#1274C0]">
                    <Monitor className="h-5 w-5" />
                  </span>
                  <h2
                    id="portfolio-web-heading"
                    className="font-display text-xl font-extrabold text-[#002060] sm:text-2xl"
                  >
                    Website &amp; Web Platforms
                  </h2>
                  <span className="rounded-lg border border-[#DCE7F5] bg-[#F2F7FE] px-3 py-1 text-xs font-semibold text-[#1274C0]">
                    Business Websites, Portals &amp; Enterprise Systems
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedId('websites')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1274C0] transition-colors hover:text-[#FF6C00] sm:text-sm"
                >
                  <span>View All Websites</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {webAndPlatforms.map((project, idx) => (
                  <PortfolioCard
                    key={project.slug}
                    project={project}
                    variant="wide"
                    indexNumber={idx + 1}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        /* Filtered / Search View */
        <div className="mt-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-semibold text-[#4C6285] sm:text-sm">
              Showing <strong className="text-[#002060]">{filtered.length}</strong>{' '}
              {filtered.length === 1 ? 'project' : 'projects'}
              {activeTabObj && activeTabObj.id !== 'all'
                ? ` in ${activeTabObj.label}`
                : ''}
              {search.trim() ? ` matching "${search.trim()}"` : ''}
            </div>
            {(selectedId !== 'all' || search.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedId('all');
                  setSearch('');
                }}
                className="text-xs font-bold text-[#1274C0] hover:text-[#FF6C00]"
              >
                Reset Filters
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#DCE7F5] bg-[#F7FAFF] p-12 text-center">
              <p className="font-display text-lg font-bold text-[#002060]">
                No matching portfolio projects found
              </p>
              <p className="mt-1.5 text-sm text-[#4C6285]">
                Try clearing your search term or switching back to All Projects.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedId('all');
                  setSearch('');
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0B2447] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1274C0]"
              >
                <span>Show All Projects</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {filtered.map((project, idx) => (
                <PortfolioCard
                  key={project.slug}
                  project={project}
                  variant="wide"
                  indexNumber={idx + 1}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

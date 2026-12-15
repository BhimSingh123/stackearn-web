'use client';

import React, { useState } from 'react';
import {
  Home,
  LayoutGrid,
  Mic,
  PlayCircle,
  ShoppingCart,
  Smartphone,
} from 'lucide-react';
import PortfolioCard from './PortfolioCard';
import type { PortfolioProject } from '@/lib/stackearn-data';

type FilterId =
  | 'all'
  | 'ecommerce'
  | 'live-streaming'
  | 'voice-chat'
  | 'real-estate'
  | 'mobile-apps';

const FILTER_TABS: {
  id: FilterId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  match: (p: PortfolioProject) => boolean;
}[] = [
  {
    id: 'all',
    label: 'All Projects',
    icon: LayoutGrid,
    match: () => true,
  },
  {
    id: 'ecommerce',
    label: 'E-commerce',
    icon: ShoppingCart,
    match: (p) => p.category.toLowerCase().includes('e-commerce') || p.category.toLowerCase().includes('ecommerce'),
  },
  {
    id: 'live-streaming',
    label: 'Live Streaming',
    icon: PlayCircle,
    match: (p) => p.category.toLowerCase().includes('live streaming'),
  },
  {
    id: 'voice-chat',
    label: 'Voice Chat',
    icon: Mic,
    match: (p) => p.category.toLowerCase().includes('voice chat'),
  },
  {
    id: 'real-estate',
    label: 'Real Estate',
    icon: Home,
    match: (p) => p.category.toLowerCase().includes('real estate'),
  },
  {
    id: 'mobile-apps',
    label: 'Mobile Apps',
    icon: Smartphone,
    match: (p) =>
      p.linkType === 'google-play' ||
      p.category.toLowerCase().includes('mobile') ||
      p.category.toLowerCase().includes('live streaming') ||
      p.category.toLowerCase().includes('voice chat'),
  },
];

export default function PortfolioGridClient({
  projects,
}: {
  projects: PortfolioProject[];
}) {
  const [selectedId, setSelectedId] = useState<FilterId>('all');

  const activeTab =
    FILTER_TABS.find((tab) => tab.id === selectedId) ?? FILTER_TABS[0];
  const filtered = projects.filter(activeTab.match);

  return (
    <div>
      {/* Category Filter Bar */}
      <div
        role="tablist"
        aria-label="Filter projects by category"
        className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#DCE7F5] bg-[#F3F8FE] p-2"
      >
        {FILTER_TABS.map((tab) => {
          const active = selectedId === tab.id;
          const Icon = tab.icon;
          const label =
            tab.id === 'all' ? `${tab.label} (${projects.length})` : tab.label;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(tab.id)}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all duration-150 whitespace-nowrap shrink-0 sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1274C0] ${
                active
                  ? 'bg-[#1274C0] text-white shadow-[0_8px_20px_-4px_rgba(18,116,192,0.45)]'
                  : 'border border-[#DCE7F5] bg-white text-[#385073] hover:border-[#1274C0]/55 hover:text-[#002060]'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  active
                    ? 'text-white'
                    : tab.id === 'ecommerce' || tab.id === 'real-estate'
                      ? 'text-[#FF6C00]'
                      : 'text-[#1274C0]'
                }`}
              />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Responsive 3-Column Project Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((project) => (
          <PortfolioCard key={project.slug} project={project} />
        ))}
      </div>
    </div>
  );
}

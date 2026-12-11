'use client';

import React, { useState } from 'react';
import PortfolioCard from './PortfolioCard';
import type { PortfolioCategory, PortfolioProject } from '@/lib/stackearn-data';

const FILTER_CATEGORIES: PortfolioCategory[] = [
  'All Projects',
  'E-commerce / Food & Lifestyle',
  'Live Streaming Mobile Application',
  'Voice Chat & Party Room Mobile Application',
  'Real Estate Website',
  'Mobile Application / Property Management',
];

export default function PortfolioGridClient({
  projects,
}: {
  projects: PortfolioProject[];
}) {
  const [selectedCategory, setSelectedCategory] =
    useState<PortfolioCategory>('All Projects');

  const filtered =
    selectedCategory === 'All Projects'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  return (
    <div>
      {/* Filter Bar */}
      <div
        role="tablist"
        aria-label="Filter projects by category"
        className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[#1B2B43] bg-[#050816]/85 p-1.5"
      >
        {FILTER_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 sm:text-sm ${
                active
                  ? 'bg-[#0866D5] text-white shadow-[0_6px_18px_-4px_rgba(0,200,240,0.45)]'
                  : 'text-[#AAB8CC] hover:text-white'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((project) => (
          <PortfolioCard key={project.slug} project={project} />
        ))}
      </div>
    </div>
  );
}

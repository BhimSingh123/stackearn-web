'use client';

import React, { useState } from 'react';
import { TECH_STACK_CATEGORIES } from '@/lib/stackearn-data';

export default function TechStackExplorer() {
  const [activeId, setActiveId] = useState(TECH_STACK_CATEGORIES[0].id);
  const current =
    TECH_STACK_CATEGORIES.find((cat) => cat.id === activeId) ??
    TECH_STACK_CATEGORIES[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div
          role="tablist"
          aria-label="Technology Stack Categories"
          className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[#1B2B43] bg-[#0B1428]/90 p-1.5"
        >
          {TECH_STACK_CATEGORIES.map((category) => {
            const isActive = category.id === activeId;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(category.id)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C8F0] ${
                  isActive
                    ? 'bg-[#0866D5] text-white shadow-[0_6px_18px_-4px_rgba(8,102,213,0.5)]'
                    : 'text-[#AAB8CC] hover:text-white'
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        <p className="max-w-md text-sm text-[#AAB8CC]">{current.description}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {current.items.map((tech) => (
          <div
            key={tech.name}
            className="glass-card flex items-center justify-between rounded-xl px-5 py-4 transition-colors hover:border-[#00C8F0]/50"
          >
            <div>
              <div className="font-display text-base font-bold text-white">
                {tech.name}
              </div>
              <div className="mt-0.5 text-xs text-[#AAB8CC]">{tech.role}</div>
            </div>
            <span className="h-2 w-2 rounded-full bg-[#00C8F0]/80" />
          </div>
        ))}
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { TECH_STACK_CATEGORIES } from '@/lib/stackearn-data';

export default function TechStackExplorer() {
  const [activeId, setActiveId] = useState(TECH_STACK_CATEGORIES[0].id);
  const current =
    TECH_STACK_CATEGORIES.find((cat) => cat.id === activeId) ??
    TECH_STACK_CATEGORIES[0];

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center lg:gap-6">
        <div
          role="tablist"
          aria-label="Technology Stack Categories"
          className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[#DCE7F5] bg-[#EFF5FE] p-1.5"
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
                className={`rounded-lg px-4 py-2 text-xs font-bold transition-all duration-150 whitespace-nowrap shrink-0 sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1274C0] ${
                  isActive
                    ? 'bg-[#1274C0] text-white shadow-[0_6px_18px_-4px_rgba(18,116,192,0.42)]'
                    : 'text-[#4C6285] hover:bg-white hover:text-[#002060]'
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        <p className="border-[#D5E3F5] text-sm leading-relaxed text-[#4C6285] lg:max-w-md lg:border-l lg:pl-6">
          {current.description}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {current.items.map((tech, idx) => (
          <div
            key={tech.name}
            className="glass-card flex items-center justify-between rounded-2xl px-5 py-4 transition-colors hover:border-[#1274C0]/55"
          >
            <div>
              <div className="font-display text-base font-extrabold text-[#002060]">
                {tech.name}
              </div>
              <div className="mt-0.5 text-xs text-[#4C6285]">{tech.role}</div>
            </div>
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                idx % 2 === 1 ? 'bg-[#FF6C00]' : 'bg-[#1274C0]'
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

import React from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  ExternalLink,
  Home,
  Mic,
  PlayCircle,
  ShoppingCart,
  Smartphone,
} from 'lucide-react';
import type { PortfolioProject } from '@/lib/stackearn-data';
import { PortfolioProjectThumbnail } from './ProjectVisual';

function getCategoryBadge(category: PortfolioProject['category']) {
  if (category.includes('E-commerce')) {
    return {
      label: 'E-commerce',
      icon: ShoppingCart,
      iconColor: 'text-[#FF6C00]',
    };
  }
  if (category.includes('Live Streaming')) {
    return {
      label: 'Live Streaming',
      icon: PlayCircle,
      iconColor: 'text-[#1274C0]',
    };
  }
  if (category.includes('Voice Chat')) {
    return {
      label: 'Voice Chat',
      icon: Mic,
      iconColor: 'text-[#1274C0]',
    };
  }
  if (category.includes('Real Estate')) {
    return {
      label: 'Real Estate',
      icon: Home,
      iconColor: 'text-[#FF6C00]',
    };
  }
  return {
    label: 'Mobile App',
    icon: Smartphone,
    iconColor: 'text-[#1274C0]',
  };
}

export default function PortfolioCard({
  project,
}: {
  project: PortfolioProject;
}) {
  const badge = getCategoryBadge(project.category);
  const BadgeIcon = badge.icon;

  return (
    <article className="glass-card group flex flex-col overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white shadow-[0_12px_30px_rgba(0,32,96,0.06)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1274C0]/55 hover:shadow-[0_20px_42px_rgba(0,32,96,0.11)]">
      {/* Large Full-Width Edge-to-Edge Media Container */}
      <Link
        href={`/portfolio/${project.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden border-b border-[#DCE7F5] bg-[#EAF2FC]"
      >
        <PortfolioProjectThumbnail project={project} />
        <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#DCE7F5] bg-white/95 px-3 py-1 text-[11px] font-extrabold text-[#002060] shadow-sm backdrop-blur-xs">
          <BadgeIcon className={`h-3.5 w-3.5 shrink-0 ${badge.iconColor}`} />
          <span>{badge.label}</span>
        </span>
      </Link>

      {/* Card Content */}
      <div className="flex flex-1 flex-col gap-2.5 p-5 sm:p-6">
        <div className="text-xs font-extrabold text-[#FF6C00]">
          {project.category}
        </div>

        <h3 className="font-display text-lg font-extrabold leading-snug text-[#002060] transition-colors group-hover:text-[#1274C0]">
          <Link href={`/portfolio/${project.slug}`}>{project.title}</Link>
        </h3>

        <p className="text-sm leading-relaxed text-[#4C6285]">
          {project.shortSummary}
        </p>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {project.verifiedTechnologies.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-[#DCE7F5] bg-[#F4F8FE] px-2.5 py-0.5 text-[11px] font-semibold text-[#1274C0]"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Aligned Card Footer with Divider */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#E1EBF7] pt-3.5">
          <Link
            href={`/portfolio/${project.slug}`}
            className="inline-flex items-center gap-1 text-sm font-bold text-[#1274C0] transition-colors hover:text-[#FF6C00] whitespace-nowrap"
          >
            <span>View Details</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          {project.externalUrl && (
            <a
              href={project.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#4C6285] transition-colors hover:text-[#002060] whitespace-nowrap"
            >
              <span>
                {project.linkType === 'google-play'
                  ? 'Google Play'
                  : 'Visit Website'}
              </span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

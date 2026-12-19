import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ExternalLink,
  Globe,
  Home,
  Mic,
  Monitor,
  PlayCircle,
  ShoppingCart,
  Smartphone,
} from 'lucide-react';
import type { PortfolioProject } from '@/lib/stackearn-data';
import {
  inferProjectFrameType,
  isVerifiedPlayStoreUrl,
  isVerifiedWebsiteUrl,
} from '@/lib/portfolio-utils';
import { PortfolioProjectThumbnail } from './ProjectVisual';
import { ProjectFrameVisual } from './PortfolioDeviceFrame';

function getCategoryBadge(category: string) {
  const lower = category.toLowerCase();
  if (lower.includes('e-commerce') || lower.includes('ecommerce') || lower.includes('multi-vendor')) {
    return {
      label: category,
      icon: ShoppingCart,
      iconColor: 'text-[#FF6C00]',
    };
  }
  if (lower.includes('live streaming') || lower.includes('video')) {
    return {
      label: category,
      icon: PlayCircle,
      iconColor: 'text-[#1274C0]',
    };
  }
  if (lower.includes('voice') || lower.includes('audio')) {
    return {
      label: category,
      icon: Mic,
      iconColor: 'text-[#1274C0]',
    };
  }
  if (lower.includes('real estate') || lower.includes('society')) {
    return {
      label: category,
      icon: Home,
      iconColor: 'text-[#FF6C00]',
    };
  }
  if (lower.includes('inspection') || lower.includes('trading') || lower.includes('software')) {
    return {
      label: category,
      icon: Monitor,
      iconColor: 'text-[#1274C0]',
    };
  }
  return {
    label: category,
    icon: Smartphone,
    iconColor: 'text-[#1274C0]',
  };
}

export function GooglePlayBadgeButton({
  url,
  appName,
}: {
  url: string;
  appName: string;
}) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Get ${appName} on Google Play`}
      className="inline-flex h-[40px] items-center gap-2 rounded-xl border border-[#CBD9EE] bg-white px-3 py-1.5 text-left text-[#0F172A] shadow-xs transition-all hover:border-[#1274C0] hover:bg-[#F7FAFF] whitespace-nowrap shrink-0"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5 shrink-0"
        aria-hidden="true"
      >
        <path
          fill="#4285F4"
          d="M3.61 1.814L13.793 12 3.61 22.186a1.73 1.73 0 0 1-.41-.995V2.81c0-.39.15-.748.41-.995z"
        />
        <path
          fill="#34A853"
          d="M17.203 8.59L13.793 12 3.61 1.814c.385-.356.98-.467 1.545-.148l12.048 6.924z"
        />
        <path
          fill="#FBBC05"
          d="M20.698 10.6c1.05.603 1.05 2.197 0 2.8l-3.495 2.01L13.793 12l3.41-3.41 3.495 2.01z"
        />
        <path
          fill="#EA4335"
          d="M13.793 12l3.41 3.41-12.048 6.924c-.565.319-1.16.208-1.545-.148L13.793 12z"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-[8px] font-bold uppercase tracking-wider text-[#4C6285]">
          Get it on
        </span>
        <span className="text-xs font-extrabold tracking-tight text-[#0F172A]">
          Google Play
        </span>
      </span>
    </a>
  );
}

function ProjectAppIcon({ project }: { project: PortfolioProject }) {
  const frameType = inferProjectFrameType({
    frameType: project.frameType,
    category: project.category,
    platform: project.platform,
    linkType: project.linkType,
    googlePlayUrl: project.googlePlayUrl,
  });

  if (project.iconUrl) {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DCE7F5] bg-white p-1 shadow-xs sm:h-13 sm:w-13">
        <Image
          src={project.iconUrl}
          alt={`${project.title} icon`}
          width={52}
          height={52}
          sizes="52px"
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full rounded-lg object-contain"
        />
      </div>
    );
  }

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B2A5B] to-[#1274C0] text-white shadow-xs sm:h-13 sm:w-13">
      {frameType === 'mobile' ? (
        <Smartphone className="h-5 w-5" />
      ) : frameType === 'browser' ? (
        <Globe className="h-5 w-5" />
      ) : (
        <Monitor className="h-5 w-5" />
      )}
    </div>
  );
}

export default function PortfolioCard({
  project,
  variant = 'compact',
  indexNumber,
}: {
  project: PortfolioProject;
  variant?: 'wide' | 'compact';
  indexNumber?: number;
}) {
  const badge = getCategoryBadge(project.category);
  const BadgeIcon = badge.icon;

  const hasVerifiedPlay = isVerifiedPlayStoreUrl(project.googlePlayUrl);
  const hasVerifiedWeb = isVerifiedWebsiteUrl(project.websiteUrl);
  const playUrl = hasVerifiedPlay ? project.googlePlayUrl! : undefined;
  const webUrl = hasVerifiedWeb ? project.websiteUrl! : undefined;

  if (variant === 'wide') {
    const formattedIndex = String(indexNumber ?? 1).padStart(2, '0');
    return (
      <article className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#DCE7F5] bg-[linear-gradient(135deg,#FFFFFF_50%,#F1F7FF_100%)] p-5 shadow-[0_12px_30px_rgba(0,32,96,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1274C0]/55 hover:shadow-[0_22px_46px_rgba(0,32,96,0.11)] sm:p-6">
        {/* Top Index Badge + Category Label */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex h-7 min-w-[32px] items-center justify-center rounded-md bg-[#0B2A5B] px-2 font-mono text-xs font-extrabold tabular-nums text-white shadow-xs">
              {formattedIndex}
            </span>
            <span className="truncate text-xs font-bold text-[#1274C0]">
              {project.category}
            </span>
          </div>
          {project.platform && (
            <span className="hidden rounded-md border border-[#DCE7F5] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#4C6285] sm:inline-block shrink-0">
              {project.platform}
            </span>
          )}
        </div>

        {/* Split Content + Framed Visual */}
        <div className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-12 sm:items-center">
          {/* Left Column: Icon, Title, Description, Features, Tech, Actions */}
          <div className="flex h-full flex-col justify-between sm:col-span-7">
            <div>
              <div className="flex items-start gap-3">
                <ProjectAppIcon project={project} />
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-extrabold leading-snug text-[#002060] transition-colors group-hover:text-[#1274C0] sm:text-xl">
                    <Link href={`/portfolio/${project.slug}`}>
                      {project.title}
                    </Link>
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4C6285] sm:text-[13px]">
                    {project.shortSummary}
                  </p>
                </div>
              </div>

              <ul className="mt-4 space-y-1.5">
                {project.keyFeatures.slice(0, 4).map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 text-xs font-medium text-[#1E3A5F]"
                  >
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                    <span className="line-clamp-1">{feat}</span>
                  </li>
                ))}
              </ul>

              {project.verifiedTechnologies.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.verifiedTechnologies.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[#DCE7F5] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#1274C0]"
                    >
                      {tech}
                    </span>
                  ))}
                  {project.verifiedTechnologies.length > 3 && (
                    <span className="rounded-md border border-[#DCE7F5] bg-[#F7FAFF] px-2 py-0.5 text-[10px] font-semibold text-[#4C6285]">
                      +{project.verifiedTechnologies.length - 3}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Bottom CTA Buttons */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href={`/portfolio/${project.slug}`}
                className="inline-flex h-[40px] items-center gap-1.5 rounded-xl bg-[#0B5DB8] px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#002060] whitespace-nowrap"
              >
                <span>See in Action</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              {playUrl ? (
                <GooglePlayBadgeButton url={playUrl} appName={project.title} />
              ) : webUrl ? (
                <a
                  href={webUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-[40px] items-center gap-1.5 rounded-xl border border-[#CBD9EE] bg-white px-3.5 text-xs font-bold text-[#002060] shadow-xs transition-colors hover:border-[#1274C0] hover:bg-[#F7FAFF] whitespace-nowrap"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#1274C0]" />
                  <span>Visit Website</span>
                </a>
              ) : null}
            </div>
          </div>

          {/* Right Column: Framed Device / Browser / Dashboard Mockup */}
          <div className="sm:col-span-5">
            <ProjectFrameVisual project={project} size="card" />
          </div>
        </div>
      </article>
    );
  }

  // Compact variant for 3-column homepage, services, industries, and related grids
  return (
    <article className="glass-card group flex flex-col overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white shadow-[0_12px_30px_rgba(0,32,96,0.06)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1274C0]/55 hover:shadow-[0_20px_42px_rgba(0,32,96,0.11)]">
      <Link
        href={`/portfolio/${project.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden border-b border-[#DCE7F5] bg-[#EAF2FC]"
      >
        <PortfolioProjectThumbnail project={project} />
        <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#DCE7F5] bg-white/95 px-3 py-1 text-[11px] font-extrabold text-[#002060] shadow-sm backdrop-blur-xs">
          <BadgeIcon className={`h-3.5 w-3.5 shrink-0 ${badge.iconColor}`} />
          <span className="max-w-[160px] truncate">{badge.label}</span>
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-2.5 p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          {project.iconUrl && (
            <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#DCE7F5] bg-white p-0.5">
              <Image
                src={project.iconUrl}
                alt={`${project.title} icon`}
                width={36}
                height={36}
                sizes="36px"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full rounded object-contain"
              />
            </div>
          )}
          <div className="min-w-0">
            <div className="truncate text-[11px] font-extrabold text-[#FF6C00]">
              {project.category}
            </div>
            <h3 className="truncate font-display text-lg font-extrabold leading-snug text-[#002060] transition-colors group-hover:text-[#1274C0]">
              <Link href={`/portfolio/${project.slug}`}>{project.title}</Link>
            </h3>
          </div>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-[#4C6285]">
          {project.shortSummary}
        </p>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {project.verifiedTechnologies.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-[#DCE7F5] bg-[#F4F8FE] px-2.5 py-0.5 text-[11px] font-semibold text-[#1274C0]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#E1EBF7] pt-3.5">
          <Link
            href={`/portfolio/${project.slug}`}
            className="inline-flex items-center gap-1 text-sm font-bold text-[#1274C0] transition-colors hover:text-[#FF6C00] whitespace-nowrap"
          >
            <span>See in Action</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          {playUrl ? (
            <a
              href={playUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#4C6285] transition-colors hover:text-[#002060] whitespace-nowrap"
            >
              <span>Google Play</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : webUrl ? (
            <a
              href={webUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#4C6285] transition-colors hover:text-[#002060] whitespace-nowrap"
            >
              <span>Visit Website</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

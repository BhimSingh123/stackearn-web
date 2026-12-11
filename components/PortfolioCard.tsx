import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import type { PortfolioProject } from '@/lib/stackearn-data';
import { PortfolioProjectThumbnail } from './ProjectVisual';

export default function PortfolioCard({
  project,
}: {
  project: PortfolioProject;
}) {
  return (
    <article className="glass-card group flex flex-col overflow-hidden rounded-xl transition-all duration-150 hover:-translate-y-0.5 hover:border-[#00C8F0]/60 hover:shadow-[0_20px_40px_-12px_rgba(0,200,240,0.22)]">
      <Link
        href={`/portfolio/${project.slug}`}
        className="relative aspect-video w-full overflow-hidden border-b border-[#1B2B43] bg-[#080E20] block"
      >
        <PortfolioProjectThumbnail project={project} />
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="text-xs font-semibold text-[#00C8F0]">
          {project.category}
        </div>

        <h3 className="font-display text-lg font-bold leading-snug text-white transition-colors group-hover:text-[#00C8F0]">
          <Link href={`/portfolio/${project.slug}`}>{project.title}</Link>
        </h3>

        <p className="text-sm leading-relaxed text-[#AAB8CC]">
          {project.shortSummary}
        </p>

        {project.client && (
          <div className="text-xs text-[#AAB8CC]">Client: {project.client}</div>
        )}
        {!project.client && project.association && (
          <div className="text-xs text-[#AAB8CC]">
            Association: {project.association}
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {project.verifiedTechnologies.map((tech) => (
            <span
              key={tech}
              className="rounded border border-[#1B2B43] bg-[#050816]/80 px-2 py-0.5 text-[11px] font-medium text-[#AAB8CC]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#1B2B43] pt-4">
          <Link
            href={`/portfolio/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00C8F0] transition-colors hover:text-white"
          >
            <span>View Details</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          {project.externalUrl && (
            <a
              href={project.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#AAB8CC] transition-colors hover:text-white"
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

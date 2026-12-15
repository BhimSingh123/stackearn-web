import React from 'react';
import Image from 'next/image';
import {
  BarChart3,
  Bot,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Cpu,
  Globe,
  Layers,
  LayoutGrid,
  Megaphone,
  Mic,
  Radio,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  TrendingUp,
  Users,
  Video,
  Workflow,
} from 'lucide-react';
import type {
  ComputedBlogArticle,
  PortfolioGalleryItem,
  PortfolioProject,
} from '@/lib/stackearn-data';

export function HeroPlatformShowcase() {
  return (
    <div className="relative w-full">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-3xl bg-[radial-gradient(circle_at_55%_45%,rgba(18,116,192,0.16),rgba(255,108,0,0.08)_55%,transparent_75%)] blur-2xl"
      />

      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white p-2 shadow-[0_14px_34px_rgba(0,32,96,0.08)]">
        <Image
          src="/images/hero-stackearn-light-showcase.png"
          alt="StackEarn IT Solutions enterprise software engineering, AI automation workflows, web portals, mobile applications, CRM dashboards, and cloud architecture"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 52vw"
          referrerPolicy="no-referrer"
          className="object-contain"
        />
      </div>
    </div>
  );
}

export function PortfolioProjectThumbnail({
  project,
  size = 'card',
}: {
  project: PortfolioProject;
  size?: 'card' | 'hero';
}) {
  if (project.visualVariant === 'bindash-voice' && project.heroImage) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_74%_24%,rgba(236,72,153,0.34),transparent_54%),radial-gradient(circle_at_18%_82%,rgba(79,70,229,0.28),transparent_55%),linear-gradient(135deg,#08051E_0%,#150D3A_55%,#070517_100%)]">
        <div className="relative h-[78%] aspect-[550/608] overflow-hidden rounded-2xl shadow-[0_18px_38px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-[1.04]">
          <Image
            src={project.heroImage.src}
            alt={project.heroImage.alt}
            fill
            priority={size === 'hero'}
            loading={size === 'hero' ? undefined : 'lazy'}
            sizes={
              size === 'hero'
                ? '(max-width: 1024px) 100vw, 45vw'
                : '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
            }
            referrerPolicy="no-referrer"
            className="scale-[1.16] object-cover object-center"
          />
        </div>
      </div>
    );
  }

  if (project.heroImage) {
    const isHeroDetailContain = size === 'hero' && project.heroImage.fit === 'contain';
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#EBF2FC]">
        <Image
          src={project.heroImage.src}
          alt={project.heroImage.alt}
          width={project.heroImage.width}
          height={project.heroImage.height}
          priority={size === 'hero'}
          loading={size === 'hero' ? undefined : 'lazy'}
          sizes={
            size === 'hero'
              ? '(max-width: 1024px) 100vw, 45vw'
              : '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
          }
          referrerPolicy="no-referrer"
          className={
            isHeroDetailContain
              ? 'h-full w-full object-contain p-1.5'
              : 'h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]'
          }
        />
        {project.heroImage.isIllustrativeMockup && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#002060]/70 via-transparent to-transparent"
            />
            <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-[11px]">
              <span className="rounded border border-[#DCE7F5] bg-white/95 px-2 py-0.5 font-semibold text-[#1274C0] shadow-xs">
                Illustrative Mockup
              </span>
              {project.linkType === 'website' && project.externalUrl && (
                <span className="truncate font-mono text-white">
                  {project.externalUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                </span>
              )}
              {project.linkType === 'google-play' && (
                <span className="font-mono text-white">Google Play App</span>
              )}
            </div>
          </>
        )}
      </div>
    );
  }

  if (project.visualVariant === 'jeeva-estates') {
    return (
      <div
        role="img"
        aria-label="Jeeva Estates responsive real estate website UI presentation for property information and digital services"
        className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#FFFFFF] via-[#F3F8FF] to-[#E5EFFC] p-5 transition-transform duration-300 group-hover:scale-[1.02]"
      >
        <div className="flex items-center justify-between">
          <span className="service-tile-blue flex h-9 w-9 items-center justify-center rounded-lg text-white">
            <Building2 className="h-4 w-4" />
          </span>
          <span className="font-mono text-[11px] font-medium text-[#1274C0]">
            jivaestates.vercel.app
          </span>
        </div>

        <div className="mt-3 rounded-lg border border-[#DCE7F5] bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#DCE7F5] pb-2">
            <span className="text-xs font-bold text-[#002060]">Jeeva Estates</span>
            <span className="text-[10px] font-semibold text-[#FF6C00]">
              Property Services
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px] text-[#4C6285]">
            <div className="rounded border border-[#DCE7F5] bg-[#F7FAFF] px-2.5 py-2">
              <div className="font-semibold text-[#002060]">Listings</div>
              <div className="text-[10px] text-[#4C6285]">Property Overview</div>
            </div>
            <div className="rounded border border-[#DCE7F5] bg-[#F7FAFF] px-2.5 py-2">
              <div className="font-semibold text-[#002060]">Advisory</div>
              <div className="text-[10px] text-[#4C6285]">Direct Enquiries</div>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-[#4C6285]">
          <span>Real Estate Web Portal</span>
          <span className="font-mono font-medium text-[#1274C0]">Vercel Cloud</span>
        </div>
      </div>
    );
  }

  // Neutral architectural product showcase for Property & Visitor Management App
  return (
    <div
      role="img"
      aria-label="Neutral architectural mobile and dashboard preview of Property and Visitor Management application workflows"
      className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#FFFFFF] via-[#F3F8FF] to-[#E5EFFC] p-5 transition-transform duration-300 group-hover:scale-[1.02]"
    >
      <div className="flex items-center justify-between">
        <span className="service-tile-cyan flex h-9 w-9 items-center justify-center rounded-lg text-white">
          <ShieldCheck className="h-4 w-4" />
        </span>
        <span className="rounded border border-[#DCE7F5] bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-[#4C6285]">
          Neutral Architecture
        </span>
      </div>

      <div className="mt-3 grid grid-cols-12 gap-2.5">
        <div className="col-span-7 rounded-lg border border-[#DCE7F5] bg-white p-3 shadow-xs">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#002060]">
            <LayoutGrid className="h-3.5 w-3.5 text-[#1274C0]" />
            <span>Property Oversight</span>
          </div>
          <div className="mt-2 space-y-1.5 text-[10px] text-[#4C6285]">
            <div className="rounded border border-[#DCE7F5] bg-[#F7FAFF] px-2 py-1">
              Unit Directory Structure
            </div>
            <div className="rounded border border-[#DCE7F5] bg-[#F7FAFF] px-2 py-1">
              Gate Entry Log Flow
            </div>
          </div>
        </div>

        <div className="col-span-5 flex flex-col items-center justify-center rounded-lg border border-[#FF6C00]/35 bg-[#FFF7F0] p-2.5 text-center">
          <ClipboardCheck className="h-5 w-5 text-[#FF6C00]" />
          <div className="mt-1.5 text-[10px] font-semibold text-[#002060]">
            Visitor Check-In
          </div>
          <div className="mt-0.5 text-[9px] text-[#4C6285]">Mobile Workflow</div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1.5 text-[11px] text-[#4C6285]">
        <Layers className="h-3.5 w-3.5 text-[#1274C0]" />
        <span>Mobile Application / Property Management</span>
      </div>
    </div>
  );
}

export function PortfolioGalleryPanel({
  project,
  item,
}: {
  project: PortfolioProject;
  item: PortfolioGalleryItem;
}) {
  if (item.image) {
    const isContain = item.image.fit === 'contain';
    return (
      <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg border border-[#DCE7F5] bg-[#EEF4FC]">
        <Image
          src={item.image.src}
          alt={item.image.alt}
          width={item.image.width}
          height={item.image.height}
          loading="lazy"
          sizes="(max-width: 768px) 100vw, 33vw"
          referrerPolicy="no-referrer"
          className={
            isContain
              ? 'h-full w-full object-contain p-1.5'
              : 'h-full w-full object-cover'
          }
        />
      </div>
    );
  }

  if (item.viewType === 'primary-image' && project.heroImage) {
    const isContain = project.heroImage.fit === 'contain';
    return (
      <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-lg border border-[#DCE7F5] bg-[#EEF4FC]">
        <Image
          src={project.heroImage.src}
          alt={`${project.title} — ${item.title}`}
          width={project.heroImage.width}
          height={project.heroImage.height}
          loading="lazy"
          sizes="(max-width: 768px) 100vw, 33vw"
          referrerPolicy="no-referrer"
          className={
            isContain
              ? 'h-full w-full object-contain p-1.5'
              : 'h-full w-full object-cover'
          }
        />
      </div>
    );
  }

  if (item.viewType === 'mobile-flow') {
    const isVoice = project.visualVariant === 'bindash-voice';
    const isLive = project.visualVariant === 'beego-live';
    const isCommerce = project.visualVariant === 'tirthankara';

    return (
      <div
        role="img"
        aria-label={`${project.title} mobile workflow visualization`}
        className="flex aspect-video w-full items-center justify-center rounded-lg border border-[#DCE7F5] bg-gradient-to-br from-[#FFFFFF] via-[#F2F7FE] to-[#E5EFFC] p-4"
      >
        <div className="flex w-full max-w-[260px] flex-col gap-2 rounded-xl border border-[#DCE7F5] bg-white p-3.5 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#DCE7F5] pb-2">
            <span className="flex items-center gap-1.5 text-xs font-bold text-[#002060]">
              {isVoice ? (
                <Mic className="h-3.5 w-3.5 text-[#1274C0]" />
              ) : isLive ? (
                <Radio className="h-3.5 w-3.5 text-[#FF6C00]" />
              ) : isCommerce ? (
                <ShoppingBag className="h-3.5 w-3.5 text-[#1274C0]" />
              ) : (
                <Smartphone className="h-3.5 w-3.5 text-[#1274C0]" />
              )}
              <span>{project.title.split(' / ')[0]}</span>
            </span>
            <span className="font-mono text-[10px] font-semibold text-[#1274C0]">
              Mobile
            </span>
          </div>
          <div className="space-y-1.5">
            {project.keyFeatures.slice(0, 2).map((feat) => (
              <div
                key={feat}
                className="flex items-start gap-2 rounded border border-[#DCE7F5] bg-[#F7FAFF] px-2.5 py-1.5 text-[11px] text-[#4C6285]"
              >
                <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-[#1274C0]" />
                <span className="line-clamp-1">{feat}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (item.viewType === 'interface-preview') {
    return (
      <div
        role="img"
        aria-label={`${project.title} user interface structure preview`}
        className="flex aspect-video w-full flex-col justify-between rounded-lg border border-[#DCE7F5] bg-gradient-to-br from-[#FFFFFF] via-[#F2F7FE] to-[#E5EFFC] p-4"
      >
        <div className="flex items-center justify-between border-b border-[#DCE7F5] pb-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#FF6C00]" />
            <span className="h-2 w-2 rounded-full bg-[#1274C0]" />
          </div>
          <span className="font-mono text-[10px] font-medium text-[#4C6285]">
            {project.category}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 py-2">
          {project.objectives.slice(0, 2).map((obj, idx) => (
            <div
              key={obj}
              className="rounded-md border border-[#DCE7F5] bg-white p-2.5 text-[11px] text-[#4C6285] shadow-xs"
            >
              <div className="font-mono text-[10px] font-semibold text-[#FF6C00]">
                0{idx + 1}
              </div>
              <div className="mt-1 line-clamp-2 font-medium text-[#002060]">
                {obj}
              </div>
            </div>
          ))}
        </div>
        <div className="text-[10px] font-semibold text-[#1274C0]">
          Verified Interface Structure
        </div>
      </div>
    );
  }

  // architecture-overview
  return (
    <div
      role="img"
      aria-label={`${project.title} verified platform and deployment architecture`}
      className="flex aspect-video w-full flex-col justify-between rounded-lg border border-[#DCE7F5] bg-gradient-to-br from-[#FFFFFF] via-[#F2F7FE] to-[#E5EFFC] p-4"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-[#002060]">Verified Scope</span>
        <Globe className="h-4 w-4 text-[#1274C0]" />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {project.verifiedTechnologies.map((tech) => (
          <span
            key={tech}
            className="rounded border border-[#DCE7F5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#1274C0]"
          >
            {tech}
          </span>
        ))}
      </div>
      <div className="text-[11px] text-[#4C6285]">
        {project.externalUrl
          ? project.externalUrl.replace(/^https?:\/\//, '')
          : 'Confidential / Internal Scope'}
      </div>
    </div>
  );
}

export function BlogArticleVisual({
  article,
  priority = false,
}: {
  article: ComputedBlogArticle;
  priority?: boolean;
}) {
  if (article.featuredImage) {
    const isContain = article.featuredImage.fit === 'contain';
    return (
      <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden bg-[#EEF4FC]">
        <Image
          src={article.featuredImage.src}
          alt={article.featuredImage.alt}
          width={article.featuredImage.width}
          height={article.featuredImage.height}
          priority={priority}
          loading={priority ? undefined : 'lazy'}
          sizes={
            priority
              ? '(max-width: 1024px) 100vw, 800px'
              : '(max-width: 768px) 100vw, 33vw'
          }
          referrerPolicy="no-referrer"
          className={
            isContain
              ? 'h-full w-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-[1.02]'
              : 'h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]'
          }
        />
      </div>
    );
  }

  switch (article.visualVariant) {
    case 'website-seo':
      return (
        <div
          role="img"
          aria-label="Modern website architecture, semantic HTML landmarks, and Schema.org technical SEO blueprint"
          className="flex aspect-video w-full flex-col justify-between bg-gradient-to-br from-[#FFFFFF] via-[#F2F7FE] to-[#E3EEFC] p-5"
        >
          <div className="flex items-center justify-between">
            <span className="service-tile-blue flex h-9 w-9 items-center justify-center rounded-lg text-white">
              <Code2 className="h-4 w-4" />
            </span>
            <span className="font-mono text-[11px] font-medium text-[#1274C0]">
              Next.js SSR · JSON-LD
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded border border-[#DCE7F5] bg-white p-2.5 text-center shadow-xs">
              <Globe className="mx-auto h-4 w-4 text-[#1274C0]" />
              <div className="mt-1 text-[10px] font-semibold text-[#002060]">
                Semantic URL
              </div>
            </div>
            <div className="rounded border border-[#DCE7F5] bg-white p-2.5 text-center shadow-xs">
              <Search className="mx-auto h-4 w-4 text-[#FF6C00]" />
              <div className="mt-1 text-[10px] font-semibold text-[#002060]">
                Sitemap XML
              </div>
            </div>
            <div className="rounded border border-[#DCE7F5] bg-white p-2.5 text-center shadow-xs">
              <Layers className="mx-auto h-4 w-4 text-[#1274C0]" />
              <div className="mt-1 text-[10px] font-semibold text-[#002060]">
                Schema.org
              </div>
            </div>
          </div>
          <div className="text-[11px] font-medium text-[#4C6285]">
            Website Architecture &amp; Technical SEO
          </div>
        </div>
      );

    case 'flutter-mobile':
      return (
        <div
          role="img"
          aria-label="Flutter and Android mobile app development UI wireframe and release pipeline visual"
          className="flex aspect-video w-full flex-col justify-between bg-gradient-to-br from-[#FFFFFF] via-[#F2F7FE] to-[#E3EEFC] p-5"
        >
          <div className="flex items-center justify-between">
            <span className="service-tile-cyan flex h-9 w-9 items-center justify-center rounded-lg text-white">
              <Smartphone className="h-4 w-4" />
            </span>
            <span className="font-mono text-[11px] font-medium text-[#FF6C00]">
              Flutter · Android SDK
            </span>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-[#DCE7F5] bg-white p-3 shadow-xs">
            <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded-md border border-[#1274C0]/30 bg-[#EAF3FE]">
              <Smartphone className="h-5 w-5 text-[#1274C0]" />
            </div>
            <div className="space-y-1 text-xs">
              <div className="font-semibold text-[#002060]">
                Cross-Platform Mobile Engineering
              </div>
              <div className="text-[11px] text-[#4C6285]">
                REST APIs · Real-Time Sync · Play Release
              </div>
            </div>
          </div>
          <div className="text-[11px] font-medium text-[#4C6285]">
            Mobile App &amp; Flutter Release Guide
          </div>
        </div>
      );

    case 'crm-automation':
      return (
        <div
          role="img"
          aria-label="Custom CRM and ERP business automation pipeline and team permission dashboard illustration"
          className="flex aspect-video w-full flex-col justify-between bg-gradient-to-br from-[#FFFFFF] via-[#F2F7FE] to-[#E3EEFC] p-5"
        >
          <div className="flex items-center justify-between">
            <span className="service-tile-blue flex h-9 w-9 items-center justify-center rounded-lg text-white">
              <Workflow className="h-4 w-4" />
            </span>
            <span className="font-mono text-[11px] font-medium text-[#1274C0]">
              CRM · ERP Pipeline
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-[#DCE7F5] bg-white p-3 shadow-xs">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#002060]">
                <Users className="h-3.5 w-3.5 text-[#1274C0]" />
                <span>Lead Stages</span>
              </div>
              <div className="mt-1 text-[10px] text-[#4C6285]">
                Enquiry → Qualified → Proposal
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#002060]">
                <Cpu className="h-3.5 w-3.5 text-[#FF6C00]" />
                <span>Role Rules</span>
              </div>
              <div className="mt-1 text-[10px] text-[#4C6285]">
                Access Control &amp; Logs
              </div>
            </div>
          </div>
          <div className="text-[11px] font-medium text-[#4C6285]">
            Custom Software &amp; CRM Automation
          </div>
        </div>
      );

    case 'jeeva-estates':
      return (
        <div
          role="img"
          aria-label="Jeeva Estates real estate website layout preview showing property information and advisory links"
          className="flex aspect-video w-full flex-col justify-between bg-gradient-to-br from-[#FFFFFF] via-[#F2F7FE] to-[#E3EEFC] p-5"
        >
          <div className="flex items-center justify-between">
            <span className="service-tile-blue flex h-9 w-9 items-center justify-center rounded-lg text-white">
              <Building2 className="h-4 w-4" />
            </span>
            <span className="font-mono text-[11px] font-medium text-[#1274C0]">
              jivaestates.vercel.app
            </span>
          </div>
          <div className="rounded-lg border border-[#DCE7F5] bg-white p-3.5 shadow-xs">
            <div className="text-xs font-bold text-[#002060]">
              Jeeva Estates Web Platform
            </div>
            <div className="mt-1 text-[11px] text-[#4C6285]">
              Property discovery &amp; real estate advisory web portal
            </div>
          </div>
          <div className="text-[11px] font-medium text-[#4C6285]">
            Real Estate Website Case Overview
          </div>
        </div>
      );

    case 'property-visitor':
      return (
        <div
          role="img"
          aria-label="Property and Visitor Management mobile check-in and unit oversight architectural blueprint"
          className="flex aspect-video w-full flex-col justify-between bg-gradient-to-br from-[#FFFFFF] via-[#F2F7FE] to-[#E3EEFC] p-5"
        >
          <div className="flex items-center justify-between">
            <span className="service-tile-cyan flex h-9 w-9 items-center justify-center rounded-lg text-white">
              <ClipboardCheck className="h-4 w-4" />
            </span>
            <span className="font-mono text-[11px] font-medium text-[#FF6C00]">
              Mobile Workflow
            </span>
          </div>
          <div className="rounded-lg border border-[#DCE7F5] bg-white p-3.5 shadow-xs">
            <div className="text-xs font-bold text-[#002060]">
              Property &amp; Visitor Check-In Architecture
            </div>
            <div className="mt-1 text-[11px] text-[#4C6285]">
              Structured entry logging &amp; unit management screens
            </div>
          </div>
          <div className="text-[11px] font-medium text-[#4C6285]">
            Neutral Product Workflow Spotlight
          </div>
        </div>
      );

    case 'seo-meta-ads':
    default:
      return (
        <div
          role="img"
          aria-label="Technical SEO analytics and Meta Ads conversion landing page alignment diagram"
          className="flex aspect-video w-full flex-col justify-between bg-gradient-to-br from-[#FFFFFF] via-[#F2F7FE] to-[#E3EEFC] p-5"
        >
          <div className="flex items-center justify-between">
            <span className="service-tile-cyan flex h-9 w-9 items-center justify-center rounded-lg text-white">
              <TrendingUp className="h-4 w-4" />
            </span>
            <span className="font-mono text-[11px] font-medium text-[#FF6C00]">
              SEO · Meta Ads
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-[#DCE7F5] bg-white p-3 shadow-xs">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 shrink-0 text-[#1274C0]" />
              <span className="text-[11px] font-semibold text-[#002060]">
                Organic Search
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Megaphone className="h-4 w-4 shrink-0 text-[#FF6C00]" />
              <span className="text-[11px] font-semibold text-[#002060]">
                Meta Campaigns
              </span>
            </div>
          </div>
          <div className="text-[11px] font-medium text-[#4C6285]">
            Digital Marketing &amp; Funnel Alignment
          </div>
        </div>
      );
  }
}

export function BlogSectionIllustration({
  article,
}: {
  article: ComputedBlogArticle;
}) {
  return (
    <div className="glass-card rounded-xl p-5 sm:p-6">
      {article.sectionImage && (
        <div className="mb-5">
          <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-[#DCE7F5] bg-[#EEF4FC]">
            <Image
              src={article.sectionImage.src}
              alt={article.sectionImage.alt}
              width={article.sectionImage.width}
              height={article.sectionImage.height}
              loading="lazy"
              sizes="(max-width: 1024px) 100vw, 680px"
              referrerPolicy="no-referrer"
              className={
                article.sectionImage.fit === 'contain'
                  ? 'h-full w-full object-contain p-1.5'
                  : 'h-full w-full object-cover'
              }
            />
          </div>
          <p className="mt-2 text-xs text-[#4C6285]">
            {article.sectionImage.caption}
          </p>
        </div>
      )}

      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1274C0]">
        {article.visualVariant === 'ai-software' ? (
          <Bot className="h-4 w-4" />
        ) : article.visualVariant === 'beego-live' ? (
          <Video className="h-4 w-4" />
        ) : article.visualVariant === 'bindash-voice' ? (
          <Mic className="h-4 w-4" />
        ) : article.visualVariant === 'tirthankara' ? (
          <ShoppingBag className="h-4 w-4" />
        ) : (
          <Layers className="h-4 w-4" />
        )}
        <span>Architecture &amp; Takeaway Summary</span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-[#4C6285]">
        {article.metaDescription}
      </p>
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {article.toc.map((heading, i) => (
          <div
            key={heading}
            className="flex items-start gap-2 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] px-3 py-2 text-xs font-medium text-[#002060]"
          >
            <span className="font-mono font-semibold text-[#FF6C00]">
              0{i + 1}.
            </span>
            <span>{heading}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ServiceHeroVisual({
  slug,
  title,
  shortTitle,
  technologies,
}: {
  slug: string;
  title: string;
  shortTitle: string;
  technologies: string[];
}) {
  const imageBySlug: Record<
    string,
    {
      src: string;
      width: number;
      height: number;
      fit?: 'cover' | 'contain';
      alt: string;
      badge: string;
    }
  > = {
    'ai-development-automation': {
      src: '/images/hero-stackearn-light-showcase.png',
      width: 948,
      height: 625,
      fit: 'contain',
      alt: `${title} — StackEarn AI workflow orchestration and business automation illustration`,
      badge: 'AI Workflows & API Automation',
    },
    'ecommerce-development': {
      src: '/images/industry-ecommerce-platform.jpg',
      width: 1376,
      height: 768,
      fit: 'contain',
      alt: `${title} — Branded online storefront presentation engineered by StackEarn IT Solutions`,
      badge: 'Storefront & Checkout UX',
    },
    'mobile-app-development': {
      src: '/images/industry-live-streaming-apps.jpg',
      width: 1376,
      height: 768,
      fit: 'contain',
      alt: `${title} — Android and cross-platform mobile application showcase by StackEarn IT Solutions`,
      badge: 'Android · iOS · Flutter',
    },
    'website-development': {
      src: '/images/industry-real-estate-software.jpg',
      width: 1376,
      height: 768,
      fit: 'contain',
      alt: `${title} — Responsive Next.js corporate web platform showcase by StackEarn IT Solutions`,
      badge: 'Next.js · Responsive Web',
    },
    'crm-erp-development': {
      src: '/images/property-visitor-management-showcase.jpg',
      width: 1376,
      height: 768,
      fit: 'contain',
      alt: `${title} — Custom CRM and enterprise operational dashboard platform`,
      badge: 'Lead Pipelines & Role Access',
    },
    'custom-software-development': {
      src: '/images/stackearn-ai-it-solutions-hero.jpg',
      width: 1376,
      height: 768,
      fit: 'contain',
      alt: `${title} — Custom business software portals and backend workflow engineering`,
      badge: 'Bespoke Web & Backend Systems',
    },
  };

  const photo = imageBySlug[slug];
  if (photo) {
    return (
      <div className="glass-card-elevated overflow-hidden rounded-2xl p-2.5">
        <div className="relative aspect-video overflow-hidden rounded-xl border border-[#DCE7F5] bg-[#EEF4FC]">
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            priority
            sizes="(max-width: 1024px) 100vw, 45vw"
            referrerPolicy="no-referrer"
            className={
              photo.fit === 'contain'
                ? 'h-full w-full object-contain p-1.5'
                : 'h-full w-full object-cover'
            }
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#002060]/70 via-transparent to-transparent"
          />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-lg border border-[#DCE7F5] bg-white/95 px-3.5 py-2 text-xs shadow-sm backdrop-blur-md">
            <span className="font-semibold text-[#002060]">{shortTitle}</span>
            <span className="font-mono text-[11px] font-semibold text-[#1274C0]">
              {photo.badge}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`${title} architecture and engineering overview diagram`}
      className="glass-card-elevated relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFFFFF] via-[#F2F7FE] to-[#E5EFFC] p-6"
    >
      <div className="flex items-center justify-between border-b border-[#DCE7F5] pb-4">
        <div className="flex items-center gap-3">
          <span className="glow-tile flex h-10 w-10 items-center justify-center rounded-xl text-white">
            {slug === 'ui-ux-design' ? (
              <LayoutGrid className="h-5 w-5" />
            ) : slug === 'cloud-backend-solutions' ? (
              <Cpu className="h-5 w-5" />
            ) : slug === 'seo-digital-marketing' ? (
              <Search className="h-5 w-5" />
            ) : slug === 'meta-ads-management' ? (
              <Megaphone className="h-5 w-5" />
            ) : slug === 'crm-erp-development' ? (
              <Workflow className="h-5 w-5" />
            ) : (
              <Code2 className="h-5 w-5" />
            )}
          </span>
          <div>
            <div className="font-display text-base font-bold text-[#002060]">
              {title}
            </div>
            <div className="text-xs font-medium text-[#1274C0]">
              StackEarn Engineering Blueprint
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2.5">
        {technologies.slice(0, 6).map((tech) => (
          <div
            key={tech}
            className="flex items-center gap-2 rounded-lg border border-[#DCE7F5] bg-white px-3 py-2.5 text-xs font-medium text-[#002060] shadow-xs"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1274C0]" />
            <span className="truncate">{tech}</span>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between rounded-lg border border-[#DCE7F5] bg-white px-3.5 py-2.5 text-xs text-[#4C6285]">
        <span>Structured Scope → Clean Delivery</span>
        <span className="font-mono font-semibold text-[#FF6C00]">
          stackearn.com
        </span>
      </div>
    </div>
  );
}

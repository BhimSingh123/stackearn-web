'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Globe,
  Monitor,
  Smartphone,
  X,
  ZoomIn,
} from 'lucide-react';
import type { PortfolioProject } from '@/lib/stackearn-data';
import {
  inferProjectFrameType,
  isVerifiedWebsiteUrl,
  type ProjectFrameType,
} from '@/lib/portfolio-utils';

export interface FrameSlide {
  src: string;
  alt: string;
  caption: string;
  isPortrait?: boolean;
}

export function extractProjectSlides(project: PortfolioProject): FrameSlide[] {
  const seen = new Set<string>();
  const slides: FrameSlide[] = [];

  const pushSlide = (
    src?: string,
    alt?: string,
    caption?: string,
    width?: number,
    height?: number
  ) => {
    if (!src || seen.has(src)) return;
    seen.add(src);
    const isPlayPortraitScreen =
      src.includes('/images/portfolio/') && /\/screen-\d+\./.test(src);
    const isPortrait =
      typeof width === 'number' && typeof height === 'number'
        ? height > width
        : isPlayPortraitScreen;
    slides.push({
      src,
      alt: alt || project.title,
      caption: caption || project.title,
      isPortrait,
    });
  };

  for (const item of project.galleryItems || []) {
    if (item.image?.src) {
      pushSlide(
        item.image.src,
        item.image.alt,
        item.caption || item.title,
        item.image.width,
        item.image.height
      );
    }
  }

  if (project.heroImage?.src) {
    pushSlide(
      project.heroImage.src,
      project.heroImage.alt,
      project.solutionDelivered || project.shortSummary,
      project.heroImage.width,
      project.heroImage.height
    );
  }

  return slides;
}

export function ImageLightboxModal({
  open,
  title,
  slides,
  activeIndex,
  onClose,
  onChangeIndex,
}: {
  open: boolean;
  title: string;
  slides: FrameSlide[];
  activeIndex: number;
  onClose: () => void;
  onChangeIndex: (next: number) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && slides.length > 1) {
        onChangeIndex((activeIndex + 1) % slides.length);
      } else if (e.key === 'ArrowLeft' && slides.length > 1) {
        onChangeIndex((activeIndex - 1 + slides.length) % slides.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, activeIndex, slides.length, onClose, onChangeIndex]);

  if (!open || slides.length === 0 || typeof document === 'undefined') return null;

  const current = slides[activeIndex] ?? slides[0];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} image preview`}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#06132D]/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0B1C3D] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-5">
          <div className="min-w-0 pr-4">
            <div className="truncate font-display text-sm font-bold text-white sm:text-base">
              {title}
            </div>
            <div className="truncate text-xs text-slate-300">{current.caption}</div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {slides.length > 1 && (
              <span className="rounded-md bg-white/10 px-2.5 py-1 font-mono text-xs text-slate-200">
                {activeIndex + 1} / {slides.length}
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative flex flex-1 items-center justify-center bg-[#071226] p-4 sm:p-6">
          <div className="relative h-[62vh] w-full max-w-3xl">
            <Image
              src={current.src}
              alt={current.alt}
              fill
              sizes="(max-width: 1024px) 92vw, 820px"
              referrerPolicy="no-referrer"
              className="rounded-xl object-contain"
            />
          </div>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous screenshot"
                onClick={() =>
                  onChangeIndex((activeIndex - 1 + slides.length) % slides.length)
                }
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0B1C3D]/85 text-white shadow-lg transition-colors hover:bg-[#1274C0]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next screenshot"
                onClick={() => onChangeIndex((activeIndex + 1) % slides.length)}
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0B1C3D]/85 text-white shadow-lg transition-colors hover:bg-[#1274C0]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {slides.length > 1 && (
          <div className="flex items-center justify-center gap-2 overflow-x-auto border-t border-white/10 bg-[#091834] px-4 py-3">
            {slides.map((slide, idx) => (
              <button
                key={slide.src}
                type="button"
                onClick={() => onChangeIndex(idx)}
                aria-label={`Select screenshot ${idx + 1}`}
                className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                  idx === activeIndex
                    ? 'border-[#FF6C00] ring-2 ring-[#FF6C00]/40'
                    : 'border-white/15 opacity-70 hover:opacity-100'
                }`}
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  sizes="48px"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

export function ProjectFrameVisual({
  project,
  size = 'card',
}: {
  project: PortfolioProject;
  size?: 'card' | 'hero';
}) {
  const slides = useMemo(() => extractProjectSlides(project), [project]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const frameType: ProjectFrameType = useMemo(
    () =>
      inferProjectFrameType({
        frameType: project.frameType,
        category: project.category,
        platform: project.platform,
        linkType: project.linkType,
        googlePlayUrl: project.googlePlayUrl,
      }),
    [project]
  );

  const safeIndex = activeIndex < slides.length ? activeIndex : 0;
  const currentSlide = slides[safeIndex];
  const nextSlide = slides[(safeIndex + 1) % Math.max(1, slides.length)];
  const hasPortraitScreens = slides.some((s) => s.isPortrait);

  const verifiedHost = useMemo(() => {
    const raw = project.websiteUrl || project.externalUrl;
    if (!isVerifiedWebsiteUrl(raw)) return undefined;
    try {
      return new URL(raw!).hostname.replace(/^www\./, '');
    } catch {
      return undefined;
    }
  }, [project.websiteUrl, project.externalUrl]);

  const handlePrev = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (slides.length <= 1) return;
      setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
    },
    [slides.length]
  );

  const handleNext = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (slides.length <= 1) return;
      setActiveIndex((prev) => (prev + 1) % slides.length);
    },
    [slides.length]
  );

  if (slides.length === 0) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-2xl border border-[#DCE7F5] bg-gradient-to-br from-[#F6FAFF] to-[#E8F1FD] p-5 text-center">
        <Monitor className="h-8 w-8 text-[#1274C0]" />
        <div className="mt-2 font-display text-sm font-bold text-[#002060]">
          {project.title}
        </div>
        <div className="mt-1 text-xs text-[#4C6285]">{project.category}</div>
      </div>
    );
  }

  return (
    <>
      <div className="group/frame relative flex w-full flex-col items-center justify-center">
        {/* Interactive clickable mockup area */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={`Zoom preview of ${project.title}`}
          className="relative block w-full cursor-zoom-in text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1274C0] rounded-2xl"
        >
          {frameType === 'mobile' && hasPortraitScreens ? (
            /* Dual / Single Portrait Mobile Device Mockup */
            <div
              className={`relative flex w-full items-center justify-center overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_60%_45%,rgba(18,116,192,0.14),transparent_72%)] ${
                size === 'hero' ? 'min-h-[300px] px-4 py-5 sm:min-h-[360px]' : 'min-h-[228px] px-3 py-3'
              }`}
            >
              {/* Primary front phone */}
              <div
                className={`relative z-10 overflow-hidden rounded-[22px] border-[4px] border-[#0F172A] bg-[#0B1220] p-1 shadow-[0_18px_36px_rgba(11,36,71,0.24)] transition-transform duration-300 group-hover/frame:-translate-y-1 ${
                  slides.length >= 2
                    ? size === 'hero'
                      ? 'w-[172px] sm:w-[196px] -mr-5'
                      : 'w-[118px] sm:w-[132px] -mr-4'
                    : size === 'hero'
                      ? 'w-[196px] sm:w-[220px]'
                      : 'w-[138px] sm:w-[152px]'
                }`}
              >
                <div className="mx-auto mb-1 h-1 w-9 rounded-full bg-slate-700" />
                <div className="relative aspect-[9/18] w-full overflow-hidden rounded-[15px] bg-[#0B1220]">
                  <Image
                    src={currentSlide.src}
                    alt={currentSlide.alt}
                    fill
                    sizes={
                      size === 'hero'
                        ? '(max-width: 640px) 172px, 196px'
                        : '(max-width: 640px) 128px, 144px'
                    }
                    priority={size === 'hero'}
                    loading={size === 'hero' ? undefined : 'lazy'}
                    referrerPolicy="no-referrer"
                    className="object-contain"
                  />
                </div>
              </div>

              {/* Secondary angled overlapping phone (when >= 2 screenshots) */}
              {slides.length >= 2 && nextSlide && (
                <div
                  className={`relative z-0 translate-y-2.5 rotate-[2deg] overflow-hidden rounded-[20px] border-[4px] border-[#1E293B] bg-[#0F172A] p-1 shadow-[0_14px_28px_rgba(11,36,71,0.18)] transition-transform duration-300 group-hover/frame:translate-y-1 group-hover/frame:rotate-[3deg] ${
                    size === 'hero'
                      ? 'w-[158px] sm:w-[180px]'
                      : 'w-[106px] sm:w-[118px]'
                  }`}
                >
                  <div className="mx-auto mb-1 h-1 w-8 rounded-full bg-slate-700" />
                  <div className="relative aspect-[9/18] w-full overflow-hidden rounded-[13px] bg-[#0F172A]">
                    <Image
                      src={nextSlide.src}
                      alt={nextSlide.alt}
                      fill
                      sizes={
                        size === 'hero'
                          ? '(max-width: 640px) 158px, 180px'
                          : '(max-width: 640px) 106px, 118px'
                      }
                      priority={size === 'hero'}
                      loading={size === 'hero' ? undefined : 'lazy'}
                      referrerPolicy="no-referrer"
                      className="object-contain"
                    />
                  </div>
                </div>
              )}

              <span className="pointer-events-none absolute right-2.5 top-2.5 z-20 inline-flex items-center gap-1 rounded-full border border-[#DCE7F5] bg-white/95 px-2 py-1 text-[10px] font-bold text-[#002060] opacity-0 shadow-sm transition-opacity group-hover/frame:opacity-100">
                <ZoomIn className="h-3 w-3 text-[#1274C0]" />
                <span>Zoom</span>
              </span>
            </div>
          ) : frameType === 'browser' ? (
            /* Website / Laptop Browser Window Mockup */
            <div className="w-full transition-transform duration-300 group-hover/frame:-translate-y-0.5">
              <div className="overflow-hidden rounded-t-xl rounded-b-lg border border-[#CBD9EE] bg-white shadow-[0_16px_34px_rgba(11,36,71,0.14)]">
                {/* Browser Top Bar */}
                <div className="flex items-center justify-between border-b border-[#DCE7F5] bg-[#F1F6FD] px-3 py-2">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#F87171]" />
                    <span className="h-2 w-2 rounded-full bg-[#FBBF24]" />
                    <span className="h-2 w-2 rounded-full bg-[#34D399]" />
                  </div>
                  <div className="mx-2 flex max-w-[180px] flex-1 items-center justify-center gap-1 truncate rounded-md border border-[#DCE7F5] bg-white px-2 py-0.5 font-mono text-[10px] text-[#4C6285]">
                    <Globe className="h-2.5 w-2.5 shrink-0 text-[#1274C0]" />
                    <span className="truncate">{verifiedHost || project.title}</span>
                  </div>
                  <ZoomIn className="h-3.5 w-3.5 text-[#1274C0] opacity-75 transition-opacity group-hover/frame:opacity-100" />
                </div>

                {/* Browser Viewport */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F8FBFF]">
                  <Image
                    src={currentSlide.src}
                    alt={currentSlide.alt}
                    fill
                    sizes={
                      size === 'hero'
                        ? '(max-width: 1024px) 100vw, 50vw'
                        : '(max-width: 640px) 92vw, 240px'
                    }
                    priority={size === 'hero'}
                    loading={size === 'hero' ? undefined : 'lazy'}
                    referrerPolicy="no-referrer"
                    className="object-cover object-top transition-transform duration-300 group-hover/frame:scale-[1.03]"
                  />
                </div>
              </div>
              {/* Subtle laptop lip */}
              <div className="mx-auto h-2 w-[92%] rounded-b-lg bg-gradient-to-b from-[#CBD9EE] to-[#94A3B8]/60 shadow-xs" />
            </div>
          ) : (
            /* Dashboard / Landscape Mobile Mockup Window Frame */
            <div className="w-full transition-transform duration-300 group-hover/frame:-translate-y-0.5">
              <div className="overflow-hidden rounded-xl border border-[#CBD9EE] bg-white shadow-[0_14px_30px_rgba(11,36,71,0.12)]">
                <div className="flex items-center justify-between gap-2 bg-[#0B2A5B] px-3 py-1.5 text-white">
                  <div className="flex min-w-0 flex-1 items-center gap-1.5 text-[10px] font-semibold">
                    {frameType === 'mobile' ? (
                      <Smartphone className="h-3 w-3 shrink-0 text-[#FF8A2E]" />
                    ) : (
                      <Monitor className="h-3 w-3 shrink-0 text-[#60A5FA]" />
                    )}
                    <span className="truncate">{project.platform || project.category}</span>
                  </div>
                  <ZoomIn className="h-3.5 w-3.5 shrink-0 text-white/80 transition-opacity group-hover/frame:text-white" />
                </div>
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EEF4FC]">
                  <Image
                    src={currentSlide.src}
                    alt={currentSlide.alt}
                    fill
                    sizes={
                      size === 'hero'
                        ? '(max-width: 1024px) 100vw, 50vw'
                        : '(max-width: 640px) 92vw, 240px'
                    }
                    priority={size === 'hero'}
                    loading={size === 'hero' ? undefined : 'lazy'}
                    referrerPolicy="no-referrer"
                    className="object-contain p-1 transition-transform duration-300 group-hover/frame:scale-[1.02]"
                  />
                </div>
              </div>
            </div>
          )}
        </button>

        {/* Mini Screenshot Switcher when >= 2 images exist */}
        {slides.length > 1 && (
          <div className="mt-2.5 flex items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous preview"
              className="flex h-6 w-6 items-center justify-center rounded-full border border-[#DCE7F5] bg-white text-[#4C6285] transition-colors hover:border-[#1274C0] hover:text-[#1274C0]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <div className="flex items-center gap-1 px-1">
              {slides.slice(0, 6).map((slide, idx) => (
                <button
                  key={slide.src}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(idx);
                  }}
                  aria-label={`Show screenshot ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === safeIndex
                      ? 'w-4 bg-[#1274C0]'
                      : 'w-1.5 bg-[#CBD9EE] hover:bg-[#94B5DE]'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next preview"
              className="flex h-6 w-6 items-center justify-center rounded-full border border-[#DCE7F5] bg-white text-[#4C6285] transition-colors hover:border-[#1274C0] hover:text-[#1274C0]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      <ImageLightboxModal
        open={lightboxOpen}
        title={project.title}
        slides={slides}
        activeIndex={safeIndex}
        onClose={() => setLightboxOpen(false)}
        onChangeIndex={setActiveIndex}
      />
    </>
  );
}

export function ProjectGalleryGrid({
  project,
}: {
  project: PortfolioProject;
}) {
  const slides = useMemo(() => extractProjectSlides(project), [project]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (slides.length === 0) return null;

  return (
    <>
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {slides.map((slide, idx) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => setLightboxIndex(idx)}
            className="glass-card group flex flex-col overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white p-3 text-left transition-all hover:-translate-y-0.5 hover:border-[#1274C0] hover:shadow-md"
          >
            <div
              className={`relative w-full overflow-hidden rounded-xl border border-[#DCE7F5] bg-[#F1F6FD] ${
                slide.isPortrait ? 'aspect-[3/4]' : 'aspect-video'
              }`}
            >
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="object-contain p-1.5 transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <span className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#1274C0] opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                <ZoomIn className="h-3.5 w-3.5" />
              </span>
            </div>
            <div className="mt-2.5 px-1">
              <div className="text-[11px] font-bold text-[#1274C0]">
                View {String(idx + 1).padStart(2, '0')}
              </div>
              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#4C6285]">
                {slide.caption}
              </p>
            </div>
          </button>
        ))}
      </div>

      <ImageLightboxModal
        open={lightboxIndex !== null}
        title={project.title}
        slides={slides}
        activeIndex={lightboxIndex ?? 0}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(next) => setLightboxIndex(next)}
      />
    </>
  );
}

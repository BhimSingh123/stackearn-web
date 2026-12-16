'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Megaphone, ShieldAlert, X } from 'lucide-react';

interface PublicSiteBannerState {
  faviconUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  announcementEnabled?: boolean;
  announcementText?: string;
  announcementUrl?: string;
  cookieNoticeEnabled?: boolean;
  cookieNoticeText?: string;
  maintenanceMode?: boolean;
  maintenanceMessage?: string;
}

interface RedirectEntry {
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302;
}

export default function SiteTelemetryTracker() {
  const pathname = usePathname();
  const router = useRouter();
  const [siteState, setSiteState] = useState<PublicSiteBannerState | null>(null);
  const [cookieDismissed, setCookieDismissed] = useState(false);

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;

    const params = new URLSearchParams(window.location.search);
    void fetch('/api/v1/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'page_view',
        path: pathname,
        source: document.referrer ? new URL(document.referrer).hostname : 'Direct',
        utmSource: params.get('utm_source') || '',
        utmMedium: params.get('utm_medium') || '',
        utmCampaign: params.get('utm_campaign') || '',
      }),
    }).catch(() => {});
  }, [pathname]);

  useEffect(() => {
    if (pathname?.startsWith('/admin')) return;
    let active = true;
    fetch('/api/v1/public-bundle')
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (!active || !res?.data) return;

        // Check active CMS URL redirects
        const redirects = (res.data.redirects || []) as RedirectEntry[];
        if (pathname && redirects.length > 0) {
          const normalized = pathname.replace(/\/+$/, '') || '/';
          const match = redirects.find(
            (r) => (r.fromPath.replace(/\/+$/, '') || '/') === normalized
          );
          if (match && match.toPath && match.toPath !== pathname) {
            if (/^https?:\/\//.test(match.toPath)) {
              window.location.replace(match.toPath);
            } else {
              router.replace(match.toPath);
            }
            return;
          }
        }

        const settings = res.data.siteSettings as PublicSiteBannerState | undefined;
        if (settings) {
          setSiteState(settings);
          if (settings.primaryColor) {
            document.documentElement.style.setProperty(
              '--brand-navy',
              settings.primaryColor
            );
          }
          if (settings.secondaryColor) {
            document.documentElement.style.setProperty(
              '--brand-blue',
              settings.secondaryColor
            );
          }
          if (settings.accentColor) {
            document.documentElement.style.setProperty(
              '--brand-orange',
              settings.accentColor
            );
          }
          if (settings.faviconUrl) {
            let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
            if (!link) {
              link = document.createElement('link');
              link.rel = 'icon';
              document.head.appendChild(link);
            }
            if (link.href !== settings.faviconUrl) {
              link.href = settings.faviconUrl;
            }
          }
        }

        const gaId = res.data.seoSettings?.googleAnalyticsId as string | undefined;
        if (
          gaId &&
          /^(G|AW|UA)-[A-Z0-9-]+$/i.test(gaId.trim()) &&
          !document.querySelector('script[data-stackearn-ga="1"]')
        ) {
          const script = document.createElement('script');
          script.async = true;
          script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId.trim())}`;
          script.dataset.stackearnGa = '1';
          document.head.appendChild(script);

          const inline = document.createElement('script');
          inline.dataset.stackearnGaInit = '1';
          inline.textContent = `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId.trim()}');`;
          document.head.appendChild(inline);
        }
      })
      .catch(() => {});

    const handleWhatsAppClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement)?.closest('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (href.includes('wa.me') || href.includes('whatsapp.com')) {
        const params = new URLSearchParams(window.location.search);
        void fetch('/api/v1/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventType: 'whatsapp_click',
            path: window.location.pathname,
            source: 'whatsapp',
            utmSource: params.get('utm_source') || '',
            utmMedium: params.get('utm_medium') || '',
            utmCampaign: params.get('utm_campaign') || '',
          }),
        }).catch(() => {});
      }
    };

    document.addEventListener('click', handleWhatsAppClick);
    return () => {
      active = false;
      document.removeEventListener('click', handleWhatsAppClick);
    };
  }, [pathname, router]);

  if (!pathname || pathname.startsWith('/admin') || !siteState) {
    return null;
  }

  return (
    <>
      {siteState.maintenanceMode && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#002060]/95 p-6 text-white backdrop-blur-md">
          <div className="max-w-lg rounded-2xl border border-white/20 bg-white/10 p-8 text-center">
            <ShieldAlert className="mx-auto h-12 w-12 text-[#FF6C00]" />
            <h2 className="mt-4 font-display text-2xl font-extrabold">
              Scheduled Maintenance
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/85">
              {siteState.maintenanceMessage}
            </p>
            <Link
              href="/admin/login"
              className="mt-6 inline-flex rounded-xl bg-[#FF6C00] px-5 py-2.5 text-xs font-bold text-white"
            >
              Admin Sign In
            </Link>
          </div>
        </div>
      )}

      {siteState.announcementEnabled && siteState.announcementText && (
        <div className="w-full bg-[#002060] px-4 py-2 text-center text-xs font-semibold text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
            <Megaphone className="h-3.5 w-3.5 shrink-0 text-[#FF6C00]" />
            <span>{siteState.announcementText}</span>
            {siteState.announcementUrl && (
              <Link
                href={siteState.announcementUrl}
                className="ml-1 underline decoration-[#FF6C00] underline-offset-4 hover:text-[#FF8A2E]"
              >
                Explore
              </Link>
            )}
          </div>
        </div>
      )}

      {siteState.cookieNoticeEnabled &&
        !cookieDismissed &&
        siteState.cookieNoticeText && (
          <div className="fixed bottom-4 left-4 z-40 max-w-sm rounded-2xl border border-[#DCE7F5] bg-white p-4 shadow-[0_14px_34px_rgba(0,32,96,0.16)]">
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs leading-relaxed text-[#4C6285]">
                {siteState.cookieNoticeText}
              </p>
              <button
                type="button"
                onClick={() => setCookieDismissed(true)}
                aria-label="Accept cookie notice"
                className="rounded-lg bg-[#1274C0] p-1.5 text-white hover:bg-[#0e60a3]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
    </>
  );
}

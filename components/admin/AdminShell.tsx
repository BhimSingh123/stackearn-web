'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileCode2,
  FileText,
  FolderKanban,
  FormInput,
  Globe,
  History,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageSquareText,
  Navigation as NavIcon,
  PanelBottom,
  Settings,
  Shield,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { PermissionKey } from '@/packages/shared-constants/src/index';
import { useAdminAuth } from './AdminAuthContext';

interface NavLinkItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: PermissionKey;
  badgeCount?: number;
}

interface AdminShellProps {
  title: string;
  subtitle?: string;
  requiredPermission?: PermissionKey;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export default function AdminShell({
  title,
  subtitle,
  requiredPermission,
  actions,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    loading,
    hasPermission,
    notifications,
    unreadCount,
    liveToast,
    dismissToast,
    markNotificationRead,
    logout,
    apiFetch,
  } = useAdminAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [formsGroupOpen, setFormsGroupOpen] = useState(true);
  const [seoGroupOpen, setSeoGroupOpen] = useState(true);
  const [usersGroupOpen, setUsersGroupOpen] = useState(true);
  const [newLeadsBadge, setNewLeadsBadge] = useState<number | undefined>(
    undefined
  );

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/admin/login');
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user || !hasPermission('leads:read')) return;
    let active = true;
    apiFetch('/api/v1/leads?limit=1').then((res) => {
      if (active && res.ok && res.counts && typeof res.counts.New === 'number') {
        setNewLeadsBadge(res.counts.New);
      }
    });
    return () => {
      active = false;
    };
  }, [user, hasPermission, apiFetch, pathname]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7FAFF]">
        <div className="rounded-2xl border border-[#DCE7F5] bg-white px-8 py-6 text-center shadow-sm">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#1274C0] border-t-transparent" />
          <p className="text-sm font-semibold text-[#002060]">
            Loading StackEarn Admin Workspace...
          </p>
        </div>
      </div>
    );
  }

  const primaryItems: NavLinkItem[] = [
    {
      label: 'Dashboard',
      href: '/admin/dashboard',
      icon: LayoutDashboard,
      permission: 'dashboard:view',
    },
    {
      label: 'Leads & Enquiries',
      href: '/admin/leads',
      icon: MessageSquareText,
      permission: 'leads:read',
      badgeCount: newLeadsBadge,
    },
    {
      label: 'Projects / Portfolio',
      href: '/admin/projects',
      icon: FolderKanban,
      permission: 'projects:read',
    },
    {
      label: 'Services',
      href: '/admin/services',
      icon: Briefcase,
      permission: 'services:read',
    },
    {
      label: 'Industries',
      href: '/admin/industries',
      icon: Building2,
      permission: 'industries:read',
    },
    {
      label: 'Pages',
      href: '/admin/pages',
      icon: FileText,
      permission: 'pages:read',
    },
    {
      label: 'Blog / News',
      href: '/admin/blogs',
      icon: FileCode2,
      permission: 'blogs:read',
    },
    {
      label: 'Team',
      href: '/admin/team',
      icon: Users,
      permission: 'team:manage',
    },
    {
      label: 'Testimonials',
      href: '/admin/testimonials',
      icon: Award,
      permission: 'testimonials:manage',
    },
    {
      label: 'Media Library',
      href: '/admin/media',
      icon: ImageIcon,
      permission: 'media:read',
    },
    {
      label: 'AI Assistant',
      href: '/admin/ai-assistant',
      icon: Sparkles,
      permission: 'ai:manage',
    },
  ];

  const formsItems: NavLinkItem[] = [
    {
      label: 'Forms Control',
      href: '/admin/forms',
      icon: FormInput,
      permission: 'forms:manage',
    },
    {
      label: 'Security & CAPTCHA',
      href: '/admin/security',
      icon: Shield,
      permission: 'security:manage',
    },
    {
      label: 'Email & SMTP',
      href: '/admin/email-settings',
      icon: Mail,
      permission: 'email:manage',
    },
    {
      label: 'Featured App',
      href: '/admin/featured-app',
      icon: Sparkles,
      permission: 'featured_app:manage',
    },
    {
      label: 'Footer',
      href: '/admin/footer',
      icon: PanelBottom,
      permission: 'footer:manage',
    },
    {
      label: 'Navigation',
      href: '/admin/navigation',
      icon: NavIcon,
      permission: 'navigation:manage',
    },
    {
      label: 'Offer Popups',
      href: '/admin/popups',
      icon: Megaphone,
      permission: 'popups:manage',
    },
  ];

  const seoItems: NavLinkItem[] = [
    {
      label: 'SEO & Redirects',
      href: '/admin/seo',
      icon: Globe,
      permission: 'seo:manage',
    },
    {
      label: 'Analytics',
      href: '/admin/analytics',
      icon: BarChart3,
      permission: 'analytics:view',
    },
  ];

  const usersItems: NavLinkItem[] = [
    {
      label: 'Admin Users',
      href: '/admin/users',
      icon: Users,
      permission: 'users:manage',
    },
    {
      label: 'Roles & Permissions',
      href: '/admin/roles',
      icon: Lock,
      permission: 'roles:manage',
    },
    {
      label: 'Audit Logs',
      href: '/admin/audit-logs',
      icon: History,
      permission: 'audit:view',
    },
    {
      label: 'Site Settings',
      href: '/admin/settings',
      icon: Settings,
      permission: 'settings:manage',
    },
  ];

  const filterAllowed = (items: NavLinkItem[]) =>
    items.filter((i) => !i.permission || hasPermission(i.permission));

  const allowedPrimary = filterAllowed(primaryItems);
  const allowedForms = filterAllowed(formsItems);
  const allowedSeo = filterAllowed(seoItems);
  const allowedUsers = filterAllowed(usersItems);

  const isRouteActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const renderNavLink = (item: NavLinkItem) => {
    const Icon = item.icon;
    const active = isRouteActive(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setMobileMenuOpen(false)}
        className={`flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium transition-colors ${
          active
            ? 'bg-[#1274C0] text-white shadow-sm'
            : 'text-[#C6D6EE] hover:bg-white/10 hover:text-white'
        }`}
      >
        <span className="flex items-center gap-2.5 truncate">
          <Icon className="h-4 w-4 shrink-0" />
          <span className="truncate">{item.label}</span>
        </span>
        {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
          <span className="ml-2 rounded-full bg-[#FF6C00] px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
            {item.badgeCount}
          </span>
        )}
      </Link>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#002060] text-white">
      <div className="border-b border-white/10 px-4 py-4">
        <Link
          href="/admin/dashboard"
          className="flex items-center gap-2.5"
          onClick={() => setMobileMenuOpen(false)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/aistudio/stackearn-logo.png"
            alt="StackEarn IT Solutions"
            className="h-8 w-auto rounded bg-white px-1.5 py-0.5 object-contain"
          />
        </Link>
        <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#1274C0]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#9DD1FF]">
          <Activity className="h-3 w-3 text-[#FF6C00]" />
          <span>Admin Panel</span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {allowedPrimary.map(renderNavLink)}

        {allowedForms.length > 0 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setFormsGroupOpen((o) => !o)}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#8DA9D4] hover:text-white"
            >
              <span>Forms & Settings</span>
              {formsGroupOpen ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
            {formsGroupOpen && (
              <div className="mt-1 space-y-1 pl-1">
                {allowedForms.map(renderNavLink)}
              </div>
            )}
          </div>
        )}

        {allowedSeo.length > 0 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setSeoGroupOpen((o) => !o)}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#8DA9D4] hover:text-white"
            >
              <span>SEO & Analytics</span>
              {seoGroupOpen ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
            {seoGroupOpen && (
              <div className="mt-1 space-y-1 pl-1">
                {allowedSeo.map(renderNavLink)}
              </div>
            )}
          </div>
        )}

        {allowedUsers.length > 0 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setUsersGroupOpen((o) => !o)}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#8DA9D4] hover:text-white"
            >
              <span>Users & Roles</span>
              {usersGroupOpen ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
            {usersGroupOpen && (
              <div className="mt-1 space-y-1 pl-1">
                {allowedUsers.map(renderNavLink)}
              </div>
            )}
          </div>
        )}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">{user.name}</p>
            <p className="truncate text-[11px] capitalize text-[#8DA9D4]">
              {user.roleSlug.replace(/_/g, ' ')}
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.replace('/admin/login');
            }}
            title="Sign Out"
            className="rounded-lg p-1.5 text-[#C6D6EE] hover:bg-white/10 hover:text-[#FF6C00]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  const permitted =
    !requiredPermission || hasPermission(requiredPermission);

  return (
    <div className="flex min-h-screen bg-[#F7FAFF] text-[#002060]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#0A2F7A] lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#002060]/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-64">{sidebarContent}</div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="relative z-10 ml-2 mt-3 h-9 w-9 rounded-full bg-white text-[#002060] shadow-md flex items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#DCE7F5] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-[#DCE7F5] p-2 text-[#002060] hover:bg-[#EFF5FE] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-extrabold text-[#002060] sm:text-lg">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden truncate text-xs text-[#4C6285] sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {actions}

            <Link
              href="/"
              target="_blank"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#1274C0] hover:border-[#1274C0] hover:bg-[#EFF5FE] whitespace-nowrap shrink-0"
            >
              <span>View Website</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE7F5] bg-white text-[#002060] hover:bg-[#EFF5FE]"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF6C00] px-1 text-[10px] font-bold text-white tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-[#DCE7F5] px-4 py-3">
                    <span className="text-xs font-bold text-[#002060]">
                      Notifications ({unreadCount} unread)
                    </span>
                    <button
                      type="button"
                      onClick={() => markNotificationRead()}
                      className="text-[11px] font-semibold text-[#1274C0] hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#EFF5FE]">
                    {notifications.length === 0 ? (
                      <div className="p-5 text-center text-xs text-[#4C6285]">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.slice(0, 12).map((n) => (
                        <div
                          key={n.id}
                          onClick={() => {
                            void markNotificationRead(n.id);
                            setNotifOpen(false);
                            if (n.href) router.push(n.href);
                          }}
                          className={`cursor-pointer px-4 py-3 transition-colors hover:bg-[#F7FAFF] ${
                            !n.read ? 'bg-[#EFF5FE]/60' : 'bg-white'
                          }`}
                        >
                          <p className="text-xs font-bold text-[#002060]">
                            {n.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#4C6285]">
                            {n.message}
                          </p>
                          <p className="mt-1 text-[10px] text-[#7A90B0]">
                            {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {hasPermission('settings:manage') && (
              <Link
                href="/admin/settings"
                className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[#DCE7F5] bg-white text-[#002060] hover:bg-[#EFF5FE] sm:flex"
                title="Site Settings"
              >
                <Settings className="h-4 w-4" />
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          {permitted ? (
            children
          ) : (
            <div className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
              <Shield className="mx-auto h-10 w-10 text-[#FF6C00]" />
              <h2 className="mt-3 font-display text-lg font-bold text-[#002060]">
                Access Restricted
              </h2>
              <p className="mt-2 text-sm text-[#4C6285]">
                Your role ({user.roleSlug.replace(/_/g, ' ')}) does not have
                permission to access this module.
              </p>
              <Link
                href="/admin/dashboard"
                className="mt-5 inline-flex items-center rounded-lg bg-[#1274C0] px-4 py-2 text-xs font-semibold text-white"
              >
                Back to Dashboard
              </Link>
            </div>
          )}
        </main>
      </div>

      {/* Live SSE Toast Alert */}
      {liveToast && (
        <div className="fixed bottom-5 right-5 z-50 w-80 rounded-2xl border border-[#1274C0]/30 bg-white p-4 shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#FF6C00]">
                Live Notification
              </p>
              <p className="mt-1 text-sm font-bold text-[#002060]">
                {liveToast.title}
              </p>
              <p className="mt-0.5 text-xs text-[#4C6285]">
                {liveToast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={dismissToast}
              className="rounded p-1 text-[#4C6285] hover:bg-[#EFF5FE]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {liveToast.href && (
            <button
              type="button"
              onClick={() => {
                dismissToast();
                router.push(liveToast.href!);
              }}
              className="mt-3 inline-flex items-center rounded-lg bg-[#1274C0] px-3 py-1.5 text-xs font-semibold text-white"
            >
              Open Record
            </button>
          )}
        </div>
      )}
    </div>
  );
}

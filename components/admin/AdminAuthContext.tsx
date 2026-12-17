'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type {
  AdminUserRecord,
  NotificationRecord,
} from '@/packages/shared-types/src/index';
import type { PermissionKey } from '@/packages/shared-constants/src/index';

export type SafeAdminUser = Omit<AdminUserRecord, 'passwordHash'>;

interface AuthContextValue {
  user: SafeAdminUser | null;
  permissions: PermissionKey[];
  sessionId: string | null;
  token: string | null;
  loading: boolean;
  notifications: NotificationRecord[];
  unreadCount: number;
  liveToast: NotificationRecord | null;
  dismissToast: () => void;
  hasPermission: (perm: PermissionKey) => boolean;
  apiFetch: <T = unknown>(
    url: string,
    init?: RequestInit
  ) => Promise<{
    ok: boolean;
    status: number;
    data?: T;
    error?: string;
    meta?: { total?: number; page?: number; limit?: number; totalPages?: number };
    counts?: Record<string, number>;
  }>;
  loginWithCredentials: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  bootstrapSuperAdmin: (payload: {
    name: string;
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  markNotificationRead: (id?: string) => Promise<void>;
}

const AdminAuthContext = createContext<AuthContextValue | null>(null);

export function AdminAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<SafeAdminUser | null>(null);
  const [permissions, setPermissions] = useState<PermissionKey[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [liveToast, setLiveToast] = useState<NotificationRecord | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissToast = useCallback(() => {
    setLiveToast(null);
  }, []);

  const apiFetch = useCallback(
    async <T = unknown,>(url: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      if (token && !headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (
        init.body &&
        !(init.body instanceof FormData) &&
        !headers.has('Content-Type')
      ) {
        headers.set('Content-Type', 'application/json');
      }

      const res = await fetch(url, {
        ...init,
        headers,
        credentials: 'include',
        cache: 'no-store',
      });

      let json: {
        success?: boolean;
        data?: T;
        error?: string;
        meta?: {
          total?: number;
          page?: number;
          limit?: number;
          totalPages?: number;
        };
        counts?: Record<string, number>;
      } = {};
      try {
        json = await res.json();
      } catch {
        // non-JSON response
      }

      return {
        ok: res.ok && json.success !== false,
        status: res.status,
        data: json.data,
        error: json.error || (!res.ok ? `Request failed (${res.status})` : undefined),
        meta: json.meta,
        counts: json.counts,
      };
    },
    [token]
  );

  const refreshNotifications = useCallback(async () => {
    const res = await apiFetch<{
      items: NotificationRecord[];
      unreadCount: number;
    }>('/api/v1/notifications');
    if (res.ok && res.data) {
      setNotifications(res.data.items);
      setUnreadCount(res.data.unreadCount);
    }
  }, [apiFetch]);

  const refreshAuth = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/auth/me', {
        credentials: 'include',
        cache: 'no-store',
      });
      if (!res.ok) {
        setUser(null);
        setPermissions([]);
        setSessionId(null);
        setLoading(false);
        return;
      }
      const json = (await res.json()) as {
        success?: boolean;
        data?: {
          user: SafeAdminUser;
          permissions: PermissionKey[];
          sessionId: string;
        };
      };
      if (json.success && json.data) {
        setUser(json.data.user);
        setPermissions(json.data.permissions || []);
        setSessionId(json.data.sessionId || null);
      } else {
        setUser(null);
        setPermissions([]);
      }
    } catch {
      setUser(null);
      setPermissions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void refreshAuth();
    });
    return () => {
      active = false;
    };
  }, [refreshAuth]);

  useEffect(() => {
    if (!user) {
      return;
    }

    let active = true;
    Promise.resolve().then(() => {
      if (active) void refreshNotifications();
    });

    const es = new EventSource('/api/v1/notifications/stream', {
      withCredentials: true,
    });
    es.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data) as {
          type?: string;
          notification?: NotificationRecord;
        };
        if (parsed.type === 'notification' && parsed.notification) {
          const item = parsed.notification;
          setNotifications((prev) =>
            prev.some((n) => n.id === item.id) ? prev : [item, ...prev].slice(0, 40)
          );
          setUnreadCount((c) => c + 1);
          setLiveToast(item);
          if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
          toastTimerRef.current = setTimeout(() => setLiveToast(null), 6500);
        }
      } catch {
        // ignore keepalive comments
      }
    };

    return () => {
      es.close();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [user, refreshNotifications]);

  const loginWithCredentials = useCallback(
    async (email: string, password: string) => {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
        data?: {
          token: string;
          user: SafeAdminUser;
          permissions: PermissionKey[];
          sessionId: string;
        };
      };
      if (!res.ok || !json.success || !json.data) {
        return { ok: false, error: json.error || 'Invalid email or password.' };
      }
      setToken(json.data.token);
      setUser(json.data.user);
      setPermissions(json.data.permissions || []);
      setSessionId(json.data.sessionId || null);
      return { ok: true };
    },
    []
  );

  const bootstrapSuperAdmin = useCallback(
    async (payload: { name: string; email: string; password: string }) => {
      const res = await fetch('/api/v1/auth/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
        data?: {
          token: string;
          user: SafeAdminUser;
          permissions: PermissionKey[];
          sessionId: string;
        };
      };
      if (!res.ok || !json.success || !json.data) {
        return {
          ok: false,
          error: json.error || 'Unable to initialize Super Admin account.',
        };
      }
      setToken(json.data.token);
      setUser(json.data.user);
      setPermissions(json.data.permissions || []);
      setSessionId(json.data.sessionId || null);
      return { ok: true };
    },
    []
  );

  const logout = useCallback(async () => {
    await apiFetch('/api/v1/auth/logout', { method: 'POST' });
    setToken(null);
    setUser(null);
    setPermissions([]);
    setSessionId(null);
    setNotifications([]);
    setUnreadCount(0);
  }, [apiFetch]);

  const markNotificationRead = useCallback(
    async (id?: string) => {
      await apiFetch('/api/v1/notifications', {
        method: 'PATCH',
        body: JSON.stringify(id ? { id } : { markAll: true }),
      });
      if (id) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } else {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        setUnreadCount(0);
      }
    },
    [apiFetch]
  );

  const hasPermission = useCallback(
    (perm: PermissionKey) => {
      if (!user) return false;
      if (user.roleSlug === 'super_admin') return true;
      return permissions.includes(perm);
    },
    [user, permissions]
  );

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        permissions,
        sessionId,
        token,
        loading,
        notifications: user ? notifications : [],
        unreadCount: user ? unreadCount : 0,
        liveToast,
        dismissToast,
        hasPermission,
        apiFetch,
        loginWithCredentials,
        bootstrapSuperAdmin,
        logout,
        refreshAuth,
        refreshNotifications,
        markNotificationRead,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return ctx;
}

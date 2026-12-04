"use client";

import { readStorage, STORAGE_KEYS, writeStorage } from "@/lib/storage";

export interface ToolUsageRecord {
  opens: number;
  lastUsedAt: string;
}

export interface ActivityEvent {
  id: string;
  type: "page_view" | "tool_open";
  path: string;
  toolSlug?: string;
  timestamp: string;
}

export interface DailyMetric {
  date: string; // YYYY-MM-DD
  pageViews: number;
  toolOpens: number;
}

export interface LocalAnalyticsStore {
  visitorId: string;
  firstSeenAt: string;
  lastSeenAt: string;
  totalSessions: number;
  totalPageViews: number;
  totalToolOpens: number;
  toolStats: Record<string, ToolUsageRecord>;
  daily: Record<string, DailyMetric>;
  recentEvents: ActivityEvent[];
}

export interface AdminSettings {
  externalAnalyticsUrl: string;
  passcodeHash: string; // empty = unlocked
}

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  externalAnalyticsUrl: "",
  passcodeHash: "",
};

const SESSION_FLAG_KEY = "studentkit:session-active";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function createInitialAnalytics(): LocalAnalyticsStore {
  const now = new Date().toISOString();
  const id =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `sk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    visitorId: id,
    firstSeenAt: now,
    lastSeenAt: now,
    totalSessions: 0,
    totalPageViews: 0,
    totalToolOpens: 0,
    toolStats: {},
    daily: {},
    recentEvents: [],
  };
}

export function getLocalAnalytics(): LocalAnalyticsStore {
  const fallback = createInitialAnalytics();
  return readStorage<LocalAnalyticsStore>(STORAGE_KEYS.ANALYTICS, fallback);
}

function ensureDaily(store: LocalAnalyticsStore, dateKey: string): DailyMetric {
  return (
    store.daily[dateKey] ?? {
      date: dateKey,
      pageViews: 0,
      toolOpens: 0,
    }
  );
}

export function trackPageView(path: string): void {
  if (typeof window === "undefined") return;
  const store = getLocalAnalytics();
  const now = new Date().toISOString();
  const day = todayIso();

  let isNewSession = false;
  try {
    if (!window.sessionStorage.getItem(SESSION_FLAG_KEY)) {
      window.sessionStorage.setItem(SESSION_FLAG_KEY, "1");
      isNewSession = true;
    }
  } catch {
    // ignore sessionStorage restrictions
  }

  const dailyMetric = ensureDaily(store, day);
  const next: LocalAnalyticsStore = {
    ...store,
    lastSeenAt: now,
    totalSessions: store.totalSessions + (isNewSession ? 1 : 0),
    totalPageViews: store.totalPageViews + 1,
    daily: {
      ...store.daily,
      [day]: {
        ...dailyMetric,
        pageViews: dailyMetric.pageViews + 1,
      },
    },
    recentEvents: [
      {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: "page_view" as const,
        path,
        timestamp: now,
      },
      ...store.recentEvents,
    ].slice(0, 40),
  };

  writeStorage(STORAGE_KEYS.ANALYTICS, next);
}

export function trackToolOpen(slug: string): void {
  if (typeof window === "undefined") return;
  const store = getLocalAnalytics();
  const now = new Date().toISOString();
  const day = todayIso();

  const existing = store.toolStats[slug] ?? { opens: 0, lastUsedAt: now };
  const dailyMetric = ensureDaily(store, day);

  const next: LocalAnalyticsStore = {
    ...store,
    lastSeenAt: now,
    totalToolOpens: store.totalToolOpens + 1,
    toolStats: {
      ...store.toolStats,
      [slug]: {
        opens: existing.opens + 1,
        lastUsedAt: now,
      },
    },
    daily: {
      ...store.daily,
      [day]: {
        ...dailyMetric,
        toolOpens: dailyMetric.toolOpens + 1,
      },
    },
    recentEvents: [
      {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: "tool_open" as const,
        path: `/tools/${slug}/`,
        toolSlug: slug,
        timestamp: now,
      },
      ...store.recentEvents,
    ].slice(0, 40),
  };

  writeStorage(STORAGE_KEYS.ANALYTICS, next);
}

export function resetLocalAnalytics(): void {
  writeStorage(STORAGE_KEYS.ANALYTICS, createInitialAnalytics());
}

export function simpleHashPin(pin: string): string {
  let hash = 2166136261;
  for (let i = 0; i < pin.length; i++) {
    hash ^= pin.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `h${(hash >>> 0).toString(16)}`;
}

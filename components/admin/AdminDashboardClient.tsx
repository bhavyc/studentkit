"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { format, subDays } from "date-fns";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Cloud,
  Database,
  Download,
  ExternalLink,
  Globe,
  KeyRound,
  Layers,
  Lock,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Unlock,
  Users,
  Wrench,
} from "lucide-react";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { useLocalStorageState } from "@/hooks/useLocalStorageState";
import {
  DEFAULT_ADMIN_SETTINGS,
  resetLocalAnalytics,
  simpleHashPin,
  type AdminSettings,
  type LocalAnalyticsStore,
} from "@/lib/analytics";
import { downloadBlob } from "@/lib/pdf-utils";
import {
  clearAllStudentKitData,
  listStudentKitStorageEntries,
  removeStorage,
  STORAGE_KEYS,
} from "@/lib/storage";
import {
  CATEGORIES,
  getCategoryBySlug,
  getToolBySlug,
  TOOLS,
  type CategorySlug,
} from "@/lib/tools-registry";

type AdminTab = "overview" | "tools" | "storage" | "settings";

const EMPTY_ANALYTICS: LocalAnalyticsStore = {
  visitorId: "local",
  firstSeenAt: "",
  lastSeenAt: "",
  totalSessions: 0,
  totalPageViews: 0,
  totalToolOpens: 0,
  toolStats: {},
  daily: {},
  recentEvents: [],
};

export function AdminDashboardClient() {
  const [analytics] = useLocalStorageState<LocalAnalyticsStore>(
    STORAGE_KEYS.ANALYTICS,
    EMPTY_ANALYTICS
  );
  const [settings, setSettings] = useLocalStorageState<AdminSettings>(
    STORAGE_KEYS.ADMIN_SETTINGS,
    DEFAULT_ADMIN_SETTINGS
  );

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [toolSearch, setToolSearch] = useState("");
  const [catFilter, setCatFilter] = useState<CategorySlug | "all">("all");

  // Optional local passcode UI lock
  const [unlocked, setUnlocked] = useState(false);
  const [pinAttempt, setPinAttempt] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [newPin, setNewPin] = useState("");
  const [extUrlDraft, setExtUrlDraft] = useState(settings.externalAnalyticsUrl);
  const [storageVersion, setStorageVersion] = useState(0);

  const isLocked = Boolean(settings.passcodeHash) && !unlocked;

  const storageEntries = useMemo(() => {
    void storageVersion;
    void analytics;
    return listStudentKitStorageEntries();
  }, [storageVersion, analytics]);

  const totalStorageBytes = useMemo(
    () => storageEntries.reduce((sum, e) => sum + e.bytes, 0),
    [storageEntries]
  );

  const last7Days = useMemo(() => {
    const days: { date: string; label: string; pageViews: number; toolOpens: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = subDays(new Date(), i);
      const iso = format(d, "yyyy-MM-dd");
      const entry = analytics.daily[iso];
      days.push({
        date: iso,
        label: format(d, "MMM d"),
        pageViews: entry?.pageViews ?? 0,
        toolOpens: entry?.toolOpens ?? 0,
      });
    }
    return days;
  }, [analytics.daily]);

  const maxDailyVal = useMemo(
    () => Math.max(1, ...last7Days.map((d) => d.pageViews + d.toolOpens)),
    [last7Days]
  );

  const categoryUsage = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const catTools = TOOLS.filter((t) => t.category === cat.slug);
      const opens = catTools.reduce(
        (sum, t) => sum + (analytics.toolStats[t.slug]?.opens ?? 0),
        0
      );
      return {
        category: cat,
        toolCount: catTools.length,
        opens,
      };
    }).sort((a, b) => b.opens - a.opens);
  }, [analytics.toolStats]);

  const topTools = useMemo(() => {
    return Object.entries(analytics.toolStats)
      .map(([slug, data]) => ({
        slug,
        tool: getToolBySlug(slug),
        opens: data.opens,
        lastUsedAt: data.lastUsedAt,
      }))
      .filter((x) => x.opens > 0)
      .sort((a, b) => b.opens - a.opens);
  }, [analytics.toolStats]);

  const filteredCatalog = useMemo(() => {
    const q = toolSearch.trim().toLowerCase();
    return TOOLS.filter((t) => {
      if (catFilter !== "all" && t.category !== catFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [toolSearch, catFilter]);

  const activeToolsTried = Object.keys(analytics.toolStats).length;

  const handleExportDiagnostics = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      platform: {
        totalCategories: CATEGORIES.length,
        totalTools: TOOLS.length,
      },
      localAnalytics: analytics,
      storageEntries: storageEntries.map((e) => ({
        key: e.key,
        bytes: e.bytes,
        itemCount: e.itemCount,
      })),
    };
    downloadBlob(
      new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }),
      `studentkit-admin-report-${format(new Date(), "yyyy-MM-dd")}.json`
    );
  };

  if (isLocked) {
    return (
      <div className="mx-auto max-w-md py-16">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-4 flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">
                Admin Console Locked
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Enter your local browser passcode to view analytics.
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (simpleHashPin(pinAttempt) === settings.passcodeHash) {
                setUnlocked(true);
                setPinError(null);
              } else {
                setPinError("Incorrect passcode.");
              }
            }}
            className="space-y-3"
          >
            <input
              type="password"
              value={pinAttempt}
              onChange={(e) => setPinAttempt(e.target.value)}
              placeholder="Enter passcode"
              className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
            {pinError && <p className="text-xs text-rose-600">{pinError}</p>}
            <button
              type="submit"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
            >
              <Unlock className="h-4 w-4" />
              Unlock Admin Panel
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border-[1.5px] border-zinc-950 bg-white p-5 shadow-[4px_4px_0px_0px_#18181b] sm:flex-row sm:items-center sm:p-6 dark:border-zinc-700 dark:bg-[#121218] dark:shadow-[4px_4px_0px_0px_#000000]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
              StudentKit Admin Console
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full border border-zinc-900 bg-[#c8f952] px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase text-zinc-950 dark:border-lime-400/50 dark:bg-lime-400/20 dark:text-lime-300">
              <ShieldCheck className="h-3 w-3" />
              Pure Static · Zero Backend
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Monitor tools, browser usage, saved student data, and Cloudflare Web Analytics links.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportDiagnostics}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border-[1.5px] border-zinc-950 bg-zinc-950 px-3.5 text-xs font-semibold text-[#c8f952] hover:bg-zinc-800 dark:border-lime-300 dark:bg-lime-300 dark:text-zinc-950"
          >
            <Download className="h-3.5 w-3.5" />
            Export Report
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border-[1.5px] border-zinc-950 bg-white p-1.5 shadow-[3px_3px_0px_0px_#18181b] dark:border-zinc-700 dark:bg-[#121218] dark:shadow-none">
        {[
          { id: "overview", label: "Overview & Users", icon: BarChart3 },
          { id: "tools", label: `All Tools (${TOOLS.length})`, icon: Wrench },
          { id: "storage", label: `Saved Data (${storageEntries.length})`, icon: Database },
          { id: "settings", label: "Global Setup & Lock", icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-xs font-bold transition-colors ${
                active
                  ? "bg-zinc-950 text-[#c8f952] dark:bg-lime-300 dark:text-zinc-950"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "overview" && (
        <div className="space-y-8">
          {/* Global Analytics Info Panel */}
          <section className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-400">
                  <Globe className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                    Static Hosting Architecture (Zero Backend / Zero Workers)
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                    All metrics below come from real local browser telemetry. To view
                    cross-visitor traffic across all users without adding a backend or
                    Workers, enable free Cloudflare Web Analytics in your Pages dashboard.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {settings.externalAnalyticsUrl && (
                  <a
                    href={settings.externalAnalyticsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300"
                  >
                    Open Web Analytics
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActiveTab("settings")}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                >
                  <Cloud className="h-3.5 w-3.5" />
                  Analytics Shortcut
                </button>
              </div>
            </div>
          </section>

          {/* Local Device KPI Cards */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Real-Time Browser &amp; Platform Metrics (This Device)
              </h2>
              <span className="text-xs text-zinc-500">
                Visitor ID: <code className="font-mono">{analytics.visitorId.slice(0, 8)}</code>
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Browser Sessions",
                  value: analytics.totalSessions,
                  sub: `${analytics.totalPageViews} total page views`,
                  icon: Users,
                },
                {
                  label: "Tool Launches",
                  value: analytics.totalToolOpens,
                  sub: `${activeToolsTried} of ${TOOLS.length} tools used`,
                  icon: Activity,
                },
                {
                  label: "Platform Catalog",
                  value: TOOLS.length,
                  sub: `Across ${CATEGORIES.length} categories`,
                  icon: Layers,
                },
                {
                  label: "Saved Local Data",
                  value: `${(totalStorageBytes / 1024).toFixed(1)} KB`,
                  sub: `${storageEntries.length} LocalStorage keys`,
                  icon: Database,
                },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {kpi.label}
                      </span>
                      <Icon className="h-4 w-4 text-zinc-400" />
                    </div>
                    <div className="mt-2 text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                      {kpi.value}
                    </div>
                    <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {kpi.sub}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 7-Day Activity & Category Breakdown */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  Last 7 Days Activity (Page Views + Tool Opens)
                </h3>
                <div className="flex items-center gap-3 text-[11px] text-zinc-500">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-blue-600" /> Views
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" /> Tool Opens
                  </span>
                </div>
              </div>

              <div className="grid h-44 grid-cols-7 items-end gap-3 pt-4">
                {last7Days.map((day) => {
                  const total = day.pageViews + day.toolOpens;
                  const pvH = Math.round((day.pageViews / maxDailyVal) * 100);
                  const toH = Math.round((day.toolOpens / maxDailyVal) * 100);
                  return (
                    <div key={day.date} className="flex h-full flex-col items-center justify-end gap-1.5">
                      <span className="font-mono text-[10px] text-zinc-500">{total}</span>
                      <div className="flex w-full max-w-10 flex-1 items-end justify-center gap-1 rounded-lg bg-zinc-50 px-1 pt-2 dark:bg-zinc-950/60">
                        <div
                          title={`${day.pageViews} page views`}
                          className="w-2.5 rounded-t bg-blue-600 transition-all"
                          style={{ height: `${Math.max(day.pageViews > 0 ? 8 : 0, pvH)}%` }}
                        />
                        <div
                          title={`${day.toolOpens} tool opens`}
                          className="w-2.5 rounded-t bg-emerald-500 transition-all"
                          style={{ height: `${Math.max(day.toolOpens > 0 ? 8 : 0, toH)}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-zinc-500">{day.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-900/70">
              <h3 className="mb-4 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Usage by Category
              </h3>
              <div className="space-y-3">
                {categoryUsage.map((item) => {
                  const maxCatOpens = Math.max(1, ...categoryUsage.map((c) => c.opens));
                  const pct = Math.round((item.opens / maxCatOpens) * 100);
                  return (
                    <div key={item.category.slug} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-zinc-800 dark:text-zinc-200">
                          {item.category.name}{" "}
                          <span className="text-zinc-400">({item.toolCount})</span>
                        </span>
                        <span className="font-mono text-zinc-600 dark:text-zinc-400">
                          {item.opens} opens
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-zinc-900 transition-all dark:bg-blue-500"
                          style={{ width: `${item.opens > 0 ? Math.max(6, pct) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Top Tools & Recent Events */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
              <h3 className="mb-4 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Most Used Tools (This Browser)
              </h3>
              {topTools.length === 0 ? (
                <p className="py-8 text-center text-xs text-zinc-500">
                  No tool opens recorded yet. Open any tool to see live usage stats.
                </p>
              ) : (
                <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {topTools.slice(0, 8).map((item) => (
                    <li
                      key={item.slug}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/tools/${item.slug}`}
                          className="truncate font-medium text-zinc-950 hover:underline dark:text-zinc-100"
                        >
                          {item.tool?.title ?? item.slug}
                        </Link>
                        <p className="text-[11px] text-zinc-500">
                          Last used:{" "}
                          {item.lastUsedAt
                            ? format(new Date(item.lastUsedAt), "MMM d, h:mm a")
                            : "—"}
                        </p>
                      </div>
                      <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                        {item.opens}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
              <h3 className="mb-4 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Recent Activity Feed
              </h3>
              {analytics.recentEvents.length === 0 ? (
                <p className="py-8 text-center text-xs text-zinc-500">
                  No events logged yet.
                </p>
              ) : (
                <ul className="max-h-72 divide-y divide-zinc-100 overflow-y-auto dark:divide-zinc-800">
                  {analytics.recentEvents.slice(0, 15).map((ev) => (
                    <li
                      key={ev.id}
                      className="flex items-center justify-between gap-3 py-2 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                            ev.type === "tool_open"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                              : "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                          }`}
                        >
                          {ev.type === "tool_open" ? "Tool" : "View"}
                        </span>
                        <span className="truncate font-mono text-zinc-800 dark:text-zinc-200">
                          {ev.path}
                        </span>
                      </div>
                      <span className="shrink-0 text-[11px] text-zinc-400">
                        {format(new Date(ev.timestamp), "h:mm:ss a")}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "tools" && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={toolSearch}
                onChange={(e) => setToolSearch(e.target.value)}
                placeholder="Search tools by title, slug, or keyword..."
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as CategorySlug | "all")}
              className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="all">All Categories ({TOOLS.length})</option>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/70">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
                <tr>
                  <th className="px-4 py-3">Tool</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Flags</th>
                  <th className="px-4 py-3 text-right">Opens</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {filteredCatalog.map((tool) => {
                  const cat = getCategoryBySlug(tool.category);
                  const opens = analytics.toolStats[tool.slug]?.opens ?? 0;
                  return (
                    <tr key={tool.slug} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <ToolIcon name={tool.iconName} className="h-4 w-4 text-zinc-500" />
                          <span className="font-medium text-zinc-950 dark:text-zinc-50">
                            {tool.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-600 dark:text-zinc-400">
                        {cat?.name}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-zinc-500">
                        /tools/{tool.slug}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="flex gap-1">
                          {tool.popular && (
                            <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] dark:bg-zinc-800">
                              Popular
                            </span>
                          )}
                          {tool.recentlyAdded && (
                            <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[11px] text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                              New
                            </span>
                          )}
                          {!tool.popular && !tool.recentlyAdded && (
                            <span className="text-zinc-400">Standard</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs font-semibold">
                        {opens}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/tools/${tool.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                        >
                          Open
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "storage" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div>
              <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                Browser LocalStorage Inspector
              </p>
              <p className="text-xs text-zinc-500">
                {storageEntries.length} StudentKit keys ·{" "}
                {(totalStorageBytes / 1024).toFixed(2)} KB total
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                clearAllStudentKitData(true);
                setStorageVersion((v) => v + 1);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All Saved Data
            </button>
          </div>

          {storageEntries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-800">
              No saved StudentKit data in LocalStorage right now.
            </div>
          ) : (
            <ul className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/70">
              {storageEntries.map((entry) => (
                <li
                  key={entry.key}
                  className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="font-mono text-xs font-semibold text-zinc-950 dark:text-zinc-50">
                        {entry.key}
                      </code>
                      <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                        {(entry.bytes / 1024).toFixed(2)} KB
                      </span>
                      {entry.itemCount !== null && (
                        <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[11px] text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                          {entry.itemCount} items/fields
                        </span>
                      )}
                    </div>
                    <p className="truncate font-mono text-[11px] text-zinc-500">
                      {entry.rawPreview}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removeStorage(entry.key);
                      setStorageVersion((v) => v + 1);
                    }}
                    className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 text-xs font-medium text-zinc-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-zinc-700 dark:text-zinc-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {activeTab === "settings" && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Cloudflare Web Analytics Setup */}
          <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center gap-2">
              <Cloud className="h-5 w-5 text-blue-600" />
              <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Cloudflare Web Analytics (Zero Backend / Free)
              </h2>
            </div>

            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              StudentKit uses a strict zero-backend static export (no API routes,
              databases, or Workers). To track aggregate visitor counts across all users
              on Cloudflare Pages for free:
            </p>

            <ol className="space-y-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-300">
              <li>
                1. Open your project in <strong>Cloudflare Dashboard → Pages</strong>.
              </li>
              <li>
                2. Go to <strong>Analytics → Web Analytics</strong> and click{" "}
                <strong>Enable</strong>.
              </li>
              <li>
                3. Optionally paste your Cloudflare Web Analytics dashboard link below for
                1-click access from the Overview tab.
              </li>
            </ol>

            <div className="space-y-2 pt-2">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                External Analytics Dashboard Shortcut URL (optional)
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={extUrlDraft}
                  onChange={(e) => setExtUrlDraft(e.target.value)}
                  placeholder="https://dash.cloudflare.com/..."
                  className="h-9 flex-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({
                      ...prev,
                      externalAnalyticsUrl: extUrlDraft.trim(),
                    }))
                  }
                  className="inline-flex h-9 items-center gap-1 rounded-lg bg-zinc-950 px-3 text-xs font-medium text-white dark:bg-white dark:text-zinc-950"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Save
                </button>
              </div>
            </div>
          </div>

          {/* Local Passcode & Reset */}
          <div className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-amber-600" />
              <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Admin Console Controls
              </h2>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Optional Local Browser Passcode Lock
              </label>
              <p className="text-[11px] text-zinc-500">
                Hides this dashboard behind a passcode on this browser (note: client-side
                only since there is no server auth).
              </p>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder="Set new passcode..."
                  className="h-9 flex-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                />
                <button
                  type="button"
                  disabled={!newPin.trim()}
                  onClick={() => {
                    setSettings((prev) => ({
                      ...prev,
                      passcodeHash: simpleHashPin(newPin.trim()),
                    }));
                    setNewPin("");
                    setUnlocked(true);
                  }}
                  className="h-9 rounded-lg bg-zinc-950 px-3.5 text-xs font-medium text-white disabled:opacity-40 dark:bg-white dark:text-zinc-950"
                >
                  Set Lock
                </button>
                {settings.passcodeHash && (
                  <button
                    type="button"
                    onClick={() =>
                      setSettings((prev) => ({ ...prev, passcodeHash: "" }))
                    }
                    className="h-9 rounded-lg border border-zinc-200 px-3 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-200"
                  >
                    Remove Lock
                  </button>
                )}
              </div>
            </div>

            <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Reset Local Usage Analytics
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500">
                Clears session, page-view, and tool-open counters stored on this device.
              </p>
              <button
                type="button"
                onClick={() => resetLocalAnalytics()}
                className="mt-2.5 inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Local Counters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

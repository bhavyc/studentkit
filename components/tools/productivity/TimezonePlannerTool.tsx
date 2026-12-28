"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";

const WORLD_ZONES: Array<{ zone: string; label: string }> = [
  { zone: "UTC", label: "UTC (Coordinated Universal Time)" },
  { zone: "America/Los_Angeles", label: "San Francisco / PST" },
  { zone: "America/New_York", label: "New York / EST" },
  { zone: "Europe/London", label: "London / GMT" },
  { zone: "Europe/Berlin", label: "Berlin / CET" },
  { zone: "Asia/Dubai", label: "Dubai / GST" },
  { zone: "Asia/Kolkata", label: "Bengaluru / IST (+05:30)" },
  { zone: "Asia/Singapore", label: "Singapore / SGT" },
  { zone: "Asia/Tokyo", label: "Tokyo / JST" },
  { zone: "Australia/Sydney", label: "Sydney / AEST" },
];

function formatInZone(dateMs: number, timeZone: string) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  });
  const hourFmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    hour12: false,
  });
  const hourNum = Number(hourFmt.format(new Date(dateMs))) % 24;
  return {
    formatted: fmt.format(new Date(dateMs)),
    hour24: hourNum,
    friendly: hourNum >= 8 && hourNum <= 21,
  };
}

export function TimezonePlannerTool() {
  const [selectedDate, setSelectedDate] = useState("2026-12-28");
  const [utcMinutes, setUtcMinutes] = useState(14 * 60); // 14:00 UTC
  const [activeZones, setActiveZones] = useState<string[]>([
    "America/New_York",
    "Europe/London",
    "Asia/Kolkata",
    "Asia/Singapore",
  ]);
  const [zoneToAdd, setZoneToAdd] = useState("America/Los_Angeles");

  const targetMs = useMemo(() => {
    const [y, m, d] = selectedDate.split("-").map(Number);
    const hrs = Math.floor(utcMinutes / 60);
    const mins = utcMinutes % 60;
    return Date.UTC(y || 2026, (m || 1) - 1, d || 1, hrs, mins, 0);
  }, [selectedDate, utcMinutes]);

  const rows = useMemo(
    () =>
      activeZones.map((zone) => {
        const meta = WORLD_ZONES.find((z) => z.zone === zone);
        const info = formatInZone(targetMs, zone);
        return {
          zone,
          label: meta?.label ?? zone,
          ...info,
        };
      }),
    [activeZones, targetMs]
  );

  const allFriendly = rows.length > 0 && rows.every((r) => r.friendly);

  const inviteText = useMemo(
    () =>
      [
        `Meeting Time Breakdown (${selectedDate}):`,
        ...rows.map((r) => `- ${r.label}: ${r.formatted}`),
      ].join("\n"),
    [rows, selectedDate]
  );

  function addZone() {
    if (!activeZones.includes(zoneToAdd)) {
      setActiveZones((prev) => [...prev, zoneToAdd]);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
              Global Timezone Meeting &amp; Study Group Overlap
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Slide the UTC meeting hour to find green daytime overlap (8 AM – 9 PM) across cities.
            </p>
          </div>
          <CopyButton text={inviteText} label="Copy Invite Times" />
        </div>

        <div className="grid gap-4 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Meeting Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
          <div className="sm:col-span-8">
            <div className="mb-1 flex items-center justify-between text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              <span>UTC Reference Time</span>
              <span className="font-mono text-sm text-zinc-950 dark:text-zinc-50">
                {String(Math.floor(utcMinutes / 60)).padStart(2, "0")}:
                {String(utcMinutes % 60).padStart(2, "0")} UTC
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={23 * 60 + 30}
              step={30}
              value={utcMinutes}
              onChange={(e) => setUtcMinutes(Number(e.target.value))}
              className="mt-2 w-full accent-blue-600"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <select
              value={zoneToAdd}
              onChange={(e) => setZoneToAdd(e.target.value)}
              className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
            >
              {WORLD_ZONES.map((z) => (
                <option key={z.zone} value={z.zone}>
                  {z.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={addZone}
              className="inline-flex h-9 items-center gap-1 rounded-lg bg-zinc-950 px-3 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
            >
              <Plus className="h-3.5 w-3.5" />
              Add City
            </button>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              allFriendly
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
            }`}
          >
            {allFriendly
              ? "Great overlap — daytime (8 AM–9 PM) for everyone"
              : "Late night / early hour for at least one timezone"}
          </span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {rows.map((r) => (
          <div
            key={r.zone}
            className={`flex items-center justify-between gap-3 rounded-2xl border p-4 ${
              r.friendly
                ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20"
                : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
            }`}
          >
            <div>
              <div className="text-xs font-semibold text-zinc-500">{r.label}</div>
              <div className="mt-0.5 font-mono text-base font-bold text-zinc-950 dark:text-zinc-50">
                {r.formatted}
              </div>
              <div className="mt-1 text-[11px] font-medium text-zinc-500">
                {r.friendly ? "Daytime friendly (8 AM–9 PM)" : "Off-hours"}
              </div>
            </div>
            {activeZones.length > 1 && (
              <button
                type="button"
                aria-label={`Remove ${r.label}`}
                onClick={() =>
                  setActiveZones((prev) => prev.filter((z) => z !== r.zone))
                }
                className="rounded-lg border border-zinc-200 p-2 text-rose-600 hover:bg-rose-50 dark:border-zinc-700 dark:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

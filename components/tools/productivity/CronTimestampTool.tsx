"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CalendarClock, RefreshCw } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import {
  evaluateCronExpression,
  parseUnixOrDateInput,
} from "@/lib/time-base-utils";

const CRON_PRESETS = [
  { label: "Every 5 minutes", expr: "*/5 * * * *" },
  { label: "Daily at 9:00 AM", expr: "0 9 * * *" },
  { label: "Weekdays 8:30 AM", expr: "30 8 * * 1-5" },
  { label: "Every Sunday Midnight", expr: "0 0 * * 0" },
  { label: "1st of Every Month", expr: "0 0 1 * *" },
];

export function CronTimestampTool() {
  const [timestampInput, setTimestampInput] = useState("1798456000");
  const [cronExpr, setCronExpr] = useState("*/15 * * * *");
  const [referenceNowMs, setReferenceNowMs] = useState(() => 1798456000 * 1000);

  const tsResult = useMemo(
    () => parseUnixOrDateInput(timestampInput, referenceNowMs),
    [timestampInput, referenceNowMs]
  );

  const cronResult = useMemo(
    () => evaluateCronExpression(cronExpr, referenceNowMs, 5),
    [cronExpr, referenceNowMs]
  );

  function setNow() {
    const now = Date.now();
    setReferenceNowMs(now);
    setTimestampInput(String(Math.floor(now / 1000)));
  }

  return (
    <div className="space-y-6">
      {/* Unix Timestamp Section */}
      <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
              Unix Epoch &amp; ISO Timestamp Converter
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Enter Unix seconds (e.g. 1798456000), milliseconds, or any ISO-8601 / RFC date string.
            </p>
          </div>
          <button
            type="button"
            onClick={setNow}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Use Current Time
          </button>
        </div>

        <input
          type="text"
          value={timestampInput}
          onChange={(e) => setTimestampInput(e.target.value)}
          placeholder="1798456000 or 2026-12-28T10:30:00Z"
          className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 font-mono text-sm text-zinc-950 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
        />

        {!tsResult.valid ? (
          <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{tsResult.error}</span>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { label: "Unix Seconds", value: String(tsResult.unixSeconds ?? "") },
              { label: "Unix Milliseconds", value: String(tsResult.unixMillis ?? "") },
              { label: "ISO 8601 (UTC)", value: tsResult.isoUtc },
              { label: "Local Readable + Relative", value: `${tsResult.localFormatted} (${tsResult.relative})` },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/50"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-zinc-500">{row.label}</div>
                  <div className="truncate font-mono text-xs font-bold text-zinc-950 dark:text-zinc-100">
                    {row.value}
                  </div>
                </div>
                <CopyButton text={row.value} label="Copy" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cron Expression Section */}
      <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
              5-Field Cron Expression Explainer &amp; Next Runs
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Format: <code className="font-mono">minute hour day-of-month month day-of-week</code>
            </p>
          </div>
          <CopyButton text={cronExpr} label="Copy Cron" />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CRON_PRESETS.map((p) => (
            <button
              key={p.expr}
              type="button"
              onClick={() => {
                setReferenceNowMs(Date.now());
                setCronExpr(p.expr);
              }}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              {p.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={cronExpr}
          onChange={(e) => {
            setReferenceNowMs(Date.now());
            setCronExpr(e.target.value);
          }}
          placeholder="*/15 * * * *"
          className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 font-mono text-base font-bold tracking-wider text-zinc-950 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
        />

        {!cronResult.valid ? (
          <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{cronResult.error}</span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl border border-blue-200/80 bg-blue-50/60 px-4 py-3 text-sm font-medium text-blue-950 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-200">
              {cronResult.explanation}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <CalendarClock className="h-3.5 w-3.5" />
                Next 5 Scheduled Runs (Local Time)
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                {cronResult.nextRuns.map((run, i) => (
                  <div
                    key={run}
                    className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/50"
                  >
                    <div className="text-[10px] font-bold uppercase text-zinc-400">
                      Run #{i + 1}
                    </div>
                    <div className="mt-0.5 font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                      {run}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

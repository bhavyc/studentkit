"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";

const PRESET_LIMITS = [150, 280, 500, 1000, 1500, 2000];

export function CharacterCounterTool() {
  const [text, setText] = useState("");
  const [limit, setLimit] = useState(500);
  const [countSpacesInLimit, setCountSpacesInLimit] = useState(true);

  const metrics = useMemo(() => {
    const withSpaces = text.length;
    const withoutSpaces = text.replace(/\s/g, "").length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lines = text ? text.split(/\r?\n/).length : 0;
    const bytes = new TextEncoder().encode(text).length;
    const tracked = countSpacesInLimit ? withSpaces : withoutSpaces;
    const remaining = limit - tracked;
    const pct = limit > 0 ? Math.min(100, Math.round((tracked / limit) * 100)) : 0;
    return { withSpaces, withoutSpaces, words, lines, bytes, tracked, remaining, pct };
  }, [text, limit, countSpacesInLimit]);

  const applyTransform = (fn: (s: string) => string) => setText((prev) => fn(prev));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: "With Spaces", value: metrics.withSpaces },
          { label: "Without Spaces", value: metrics.withoutSpaces },
          { label: "Words", value: metrics.words },
          { label: "Lines", value: metrics.lines },
          { label: "UTF-8 Bytes", value: metrics.bytes },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60"
          >
            <div className="text-2xl font-bold text-zinc-950 dark:text-zinc-50">
              {item.value}
            </div>
            <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {item.label}
            </div>
          </div>
        ))}
      </div>

      {/* Target limit bar */}
      <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Target Limit:
            </label>
            <input
              type="number"
              min={1}
              max={100000}
              value={limit}
              onChange={(e) => setLimit(Math.max(1, Number(e.target.value) || 1))}
              className="h-8 w-24 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
            />
            <div className="flex flex-wrap gap-1">
              {PRESET_LIMITS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setLimit(p)}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium ${
                    limit === p
                      ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                      : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
            <input
              type="checkbox"
              checked={countSpacesInLimit}
              onChange={(e) => setCountSpacesInLimit(e.target.checked)}
              className="rounded accent-blue-600"
            />
            Include spaces in limit
          </label>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
          <div
            className={`h-full transition-all ${
              metrics.remaining < 0
                ? "bg-rose-600"
                : metrics.pct > 85
                  ? "bg-amber-500"
                  : "bg-blue-600"
            }`}
            style={{ width: `${metrics.pct}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
          {metrics.remaining >= 0 ? (
            <>
              <strong className="text-zinc-950 dark:text-zinc-100">
                {metrics.remaining}
              </strong>{" "}
              characters remaining ({metrics.tracked} / {limit})
            </>
          ) : (
            <span className="font-medium text-rose-600 dark:text-rose-400">
              Over limit by {Math.abs(metrics.remaining)} characters ({metrics.tracked} /{" "}
              {limit})
            </span>
          )}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => applyTransform((s) => s.replace(/[ \t]+/g, " ").trim())}
            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            Clean Spaces
          </button>
          <button
            type="button"
            onClick={() => applyTransform((s) => s.toUpperCase())}
            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            UPPERCASE
          </button>
          <button
            type="button"
            onClick={() => applyTransform((s) => s.toLowerCase())}
            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            lowercase
          </button>
        </div>

        <div className="flex items-center gap-2">
          <CopyButton text={text} label="Copy Text" />
          <button
            type="button"
            onClick={() => setText("")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={9}
        placeholder="Paste your abstract, scholarship answer, or form text..."
        className="w-full rounded-xl border border-zinc-200 bg-white p-4 text-sm leading-relaxed text-zinc-950 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
      />
    </div>
  );
}

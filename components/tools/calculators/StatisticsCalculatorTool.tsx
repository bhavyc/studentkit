"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import { computeStatistics, parseNumberList } from "@/lib/math-finance-utils";

const SAMPLE_SCORES = "78, 84, 91, 88, 76, 95, 84, 82, 89, 93, 79, 85, 84, 90";

export function StatisticsCalculatorTool() {
  const [rawInput, setRawInput] = useState(SAMPLE_SCORES);
  const [zTarget, setZTarget] = useState("92");

  const numbers = useMemo(() => parseNumberList(rawInput), [rawInput]);
  const stats = useMemo(() => computeStatistics(numbers), [numbers]);

  const zScore = useMemo(() => {
    if (!stats || stats.sampleStdDev === 0) return null;
    const x = Number(zTarget);
    if (!Number.isFinite(x)) return null;
    return (x - stats.mean) / stats.sampleStdDev;
  }, [stats, zTarget]);

  const summaryReport = useMemo(() => {
    if (!stats) return "";
    return [
      `Count: ${stats.count}`,
      `Sum: ${Number(stats.sum.toFixed(4))}`,
      `Mean: ${stats.mean.toFixed(4)}`,
      `Median: ${stats.median.toFixed(4)}`,
      `Mode: ${stats.modes.length > 0 ? stats.modes.join(", ") : "None"}`,
      `Min / Max / Range: ${stats.min} / ${stats.max} / ${stats.range}`,
      `Sample Std Dev (s): ${stats.sampleStdDev.toFixed(4)}`,
      `Population Std Dev (σ): ${stats.popStdDev.toFixed(4)}`,
      `Q1 / Q3 / IQR: ${stats.q1} / ${stats.q3} / ${stats.iqr}`,
    ].join("\n");
  }, [stats]);

  const maxBinCount = stats ? Math.max(1, ...stats.bins.map((b) => b.count)) : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRawInput(SAMPLE_SCORES)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load Sample Dataset
          </button>
          <button
            type="button"
            onClick={() => setRawInput("")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
        <CopyButton text={summaryReport} label="Copy Summary" />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="stats-dataset-input"
          className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
        >
          Dataset (comma, space, or newline separated numbers)
        </label>
        <textarea
          id="stats-dataset-input"
          rows={4}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder="e.g. 12, 15, 18, 22, 22, 27, 30"
          className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-sm text-zinc-950 focus:border-blue-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
        />
      </div>

      {!stats ? (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-6 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/50">
          Enter at least one numeric value above to calculate descriptive statistics and frequency distribution.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Mean (Average)", value: Number(stats.mean.toFixed(4)) },
              { label: "Median", value: Number(stats.median.toFixed(4)) },
              {
                label: "Mode(s)",
                value: stats.modes.length > 0 ? stats.modes.join(", ") : "None",
              },
              { label: "Count / Sum", value: `${stats.count} / ${Number(stats.sum.toFixed(2))}` },
              { label: "Sample Std Dev (s)", value: stats.sampleStdDev.toFixed(4) },
              { label: "Pop Std Dev (σ)", value: stats.popStdDev.toFixed(4) },
              { label: "Min / Max", value: `${stats.min} / ${stats.max}` },
              { label: "Q1 · Q3 · IQR", value: `${stats.q1} · ${stats.q3} · ${Number(stats.iqr.toFixed(2))}` },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60"
              >
                <div className="text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {card.value}
                </div>
                <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {card.label}
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            {/* Frequency Histogram */}
            <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-950">
              <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                Frequency Histogram
              </h3>
              <div className="space-y-2">
                {stats.bins.map((bin) => (
                  <div key={bin.label} className="flex items-center gap-3 text-xs">
                    <span className="w-24 shrink-0 font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                      {bin.label}
                    </span>
                    <div className="h-5 flex-1 overflow-hidden rounded-md bg-zinc-100 dark:bg-zinc-900">
                      <div
                        className="h-full rounded-md bg-blue-600 transition-all"
                        style={{ width: `${Math.round((bin.count / maxBinCount) * 100)}%` }}
                      />
                    </div>
                    <span className="w-7 text-right font-mono font-bold text-zinc-800 dark:text-zinc-200">
                      {bin.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Z-Score & Sorted Values */}
            <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-4 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                  Z-Score Calculator
                </h3>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={zTarget}
                    onChange={(e) => setZTarget(e.target.value)}
                    className="h-9 w-28 rounded-lg border border-zinc-200 bg-zinc-50 px-3 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-900"
                  />
                  <div className="text-xs text-zinc-600 dark:text-zinc-300">
                    z ={" "}
                    <strong className="font-mono text-sm text-zinc-950 dark:text-zinc-50">
                      {zScore !== null ? zScore.toFixed(4) : "N/A"}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-zinc-500">
                  Sorted Values ({stats.count})
                </div>
                <div className="max-h-28 overflow-auto rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 font-mono text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                  {stats.sorted.join(", ")}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

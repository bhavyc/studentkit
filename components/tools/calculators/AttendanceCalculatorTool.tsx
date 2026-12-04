"use client";

import { useMemo, useState } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";

interface SubjectAttendance {
  id: string;
  subject: string;
  attended: number;
  held: number;
}

const DEFAULT_ROWS: SubjectAttendance[] = [
  { id: "a1", subject: "Algorithms", attended: 28, held: 34 },
  { id: "a2", subject: "Database Systems", attended: 22, held: 32 },
  { id: "a3", subject: "Software Engineering", attended: 19, held: 22 },
];

function computeAttendanceGuidance(attended: number, held: number, targetPct: number) {
  if (held <= 0) {
    return { pct: 0, status: "neutral" as const, message: "Enter classes held." };
  }
  const pct = (attended / held) * 100;
  const req = Math.max(1, Math.min(99.9, targetPct)) / 100;

  if (pct >= targetPct) {
    // Max classes y that can be missed: attended / (held + y) >= req => y <= attended/req - held
    const canMiss = Math.max(0, Math.floor(attended / req - held));
    return {
      pct,
      status: "safe" as const,
      message:
        canMiss > 0
          ? `Safe: you can miss up to ${canMiss} class${canMiss === 1 ? "" : "es"} and stay ≥ ${targetPct}%.`
          : `On the edge: attend the next class to stay ≥ ${targetPct}%.`,
    };
  } else {
    // Consecutive classes x to attend: (attended + x) / (held + x) >= req
    const needed = Math.max(0, Math.ceil((req * held - attended) / (1 - req)));
    return {
      pct,
      status: "short" as const,
      message: `Below ${targetPct}%: attend next ${needed} consecutive class${needed === 1 ? "" : "es"} to recover.`,
    };
  }
}

export function AttendanceCalculatorTool() {
  const [targetPct, setTargetPct] = useState(75);
  const [rows, setRows] = useState<SubjectAttendance[]>(DEFAULT_ROWS);

  const overall = useMemo(() => {
    const attended = rows.reduce((a, r) => a + Math.max(0, Number(r.attended) || 0), 0);
    const held = rows.reduce((a, r) => a + Math.max(0, Number(r.held) || 0), 0);
    return {
      attended,
      held,
      ...computeAttendanceGuidance(attended, held, targetPct),
    };
  }, [rows, targetPct]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Required Minimum Attendance (%):
          </label>
          <input
            type="number"
            min={1}
            max={99}
            value={targetPct}
            onChange={(e) =>
              setTargetPct(Math.max(1, Math.min(99, Number(e.target.value) || 75)))
            }
            className="h-9 w-20 rounded-lg border border-zinc-200 bg-white px-2.5 text-sm font-semibold dark:border-zinc-700 dark:bg-zinc-900"
          />
          <div className="flex gap-1">
            {[75, 80, 85].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setTargetPct(p)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  targetPct === p
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                }`}
              >
                {p}%
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setRows(DEFAULT_ROWS)}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Overall Status */}
      <div
        className={`rounded-xl border p-4 ${
          overall.status === "safe"
            ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30"
            : overall.status === "short"
              ? "border-amber-200 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/30"
              : "border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950"
        }`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Combined Attendance
            </span>
            <p className="text-3xl font-bold text-zinc-950 dark:text-zinc-50">
              {overall.pct.toFixed(2)}%{" "}
              <span className="text-sm font-normal text-zinc-600 dark:text-zinc-400">
                ({overall.attended} / {overall.held} classes)
              </span>
            </p>
          </div>
          <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            {overall.message}
          </p>
        </div>
      </div>

      {/* Per-Subject Table */}
      <div className="space-y-3">
        {rows.map((row) => {
          const safeAttended = Math.max(0, Math.min(row.held, Number(row.attended) || 0));
          const safeHeld = Math.max(0, Number(row.held) || 0);
          const g = computeAttendanceGuidance(safeAttended, safeHeld, targetPct);
          return (
            <div
              key={row.id}
              className="rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800"
            >
              <div className="grid grid-cols-12 items-center gap-2">
                <input
                  type="text"
                  value={row.subject}
                  onChange={(e) =>
                    setRows((prev) =>
                      prev.map((r) =>
                        r.id === row.id ? { ...r, subject: e.target.value } : r
                      )
                    )
                  }
                  placeholder="Subject"
                  className="col-span-12 h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm sm:col-span-5 dark:border-zinc-700 dark:bg-zinc-950"
                />
                <div className="col-span-5 sm:col-span-3">
                  <label className="mb-0.5 block text-[10px] text-zinc-500 sm:hidden">
                    Attended
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={row.attended}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((r) =>
                          r.id === row.id ? { ...r, attended: Number(e.target.value) } : r
                        )
                      )
                    }
                    aria-label="Classes attended"
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
                <div className="col-span-5 sm:col-span-3">
                  <label className="mb-0.5 block text-[10px] text-zinc-500 sm:hidden">
                    Total Held
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={row.held}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((r) =>
                          r.id === row.id ? { ...r, held: Number(e.target.value) } : r
                        )
                      )
                    }
                    aria-label="Total classes held"
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
                <button
                  type="button"
                  disabled={rows.length <= 1}
                  onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}
                  className="col-span-2 inline-flex h-9 items-center justify-center rounded-lg text-zinc-400 hover:text-rose-600 disabled:opacity-30 sm:col-span-1"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span
                  className={`font-semibold ${
                    g.status === "safe"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : g.status === "short"
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-zinc-500"
                  }`}
                >
                  {g.pct.toFixed(1)}%
                </span>
                <span className="text-zinc-600 dark:text-zinc-400">{g.message}</span>
              </div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() =>
          setRows((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              subject: `Subject ${prev.length + 1}`,
              attended: 15,
              held: 20,
            },
          ])
        }
        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
      >
        <Plus className="h-4 w-4" />
        Add Subject
      </button>
    </div>
  );
}

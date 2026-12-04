"use client";

import { useMemo } from "react";
import { Plus, RotateCcw, Settings2, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import { useLocalStorageState } from "@/hooks/useLocalStorageState";
import { GRADING_SCALES } from "@/lib/academic-utils";
import { STORAGE_KEYS } from "@/lib/storage";

interface SemesterRow {
  id: string;
  label: string;
  credits: number;
  sgpa: number;
}

interface CgpaState {
  scaleId: string;
  customMax: number;
  rows: SemesterRow[];
}

const DEFAULT_STATE: CgpaState = {
  scaleId: "ten-point",
  customMax: 10,
  rows: [
    { id: "s1", label: "Semester 1", credits: 20, sgpa: 8.4 },
    { id: "s2", label: "Semester 2", credits: 22, sgpa: 8.8 },
    { id: "s3", label: "Semester 3", credits: 21, sgpa: 9.1 },
  ],
};

export function CgpaCalculatorTool() {
  const [state, setState] = useLocalStorageState<CgpaState>(
    STORAGE_KEYS.CGPA,
    DEFAULT_STATE
  );

  const maxPoints = useMemo(() => {
    if (state.scaleId === "custom") return Math.max(1, state.customMax || 10);
    return GRADING_SCALES.find((s) => s.id === state.scaleId)?.maxPoints ?? 10;
  }, [state.scaleId, state.customMax]);

  const stats = useMemo(() => {
    let totalCredits = 0;
    let totalWeighted = 0;
    for (const r of state.rows) {
      const c = Math.max(0, Number(r.credits) || 0);
      const g = Math.max(0, Math.min(maxPoints, Number(r.sgpa) || 0));
      totalCredits += c;
      totalWeighted += c * g;
    }
    const cgpa = totalCredits > 0 ? totalWeighted / totalCredits : 0;
    const approxPct =
      maxPoints === 10 ? cgpa * 9.5 : maxPoints > 0 ? (cgpa / maxPoints) * 100 : 0;
    return { totalCredits, totalWeighted, cgpa, approxPct };
  }, [state.rows, maxPoints]);

  const addRow = () => {
    setState((prev) => ({
      ...prev,
      rows: [
        ...prev.rows,
        {
          id: `s-${Date.now()}`,
          label: `Semester ${prev.rows.length + 1}`,
          credits: 20,
          sgpa: Number((maxPoints * 0.85).toFixed(2)),
        },
      ],
    }));
  };

  const updateRow = (id: string, patch: Partial<SemesterRow>) => {
    setState((prev) => ({
      ...prev,
      rows: prev.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  };

  const summaryText = `Cumulative GPA: ${stats.cgpa.toFixed(2)} / ${maxPoints} (Total Credits: ${stats.totalCredits}, Est. Percentage: ${stats.approxPct.toFixed(2)}%)`;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div>
          <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            <Settings2 className="h-3.5 w-3.5" />
            Grading Scale
          </label>
          <select
            value={state.scaleId}
            onChange={(e) => setState((p) => ({ ...p, scaleId: e.target.value }))}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {GRADING_SCALES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
            <option value="custom">Custom Max Scale</option>
          </select>
        </div>

        {state.scaleId === "custom" && (
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Maximum GPA Points
            </label>
            <input
              type="number"
              min={1}
              max={100}
              step={0.1}
              value={state.customMax}
              onChange={(e) =>
                setState((p) => ({ ...p, customMax: Number(e.target.value) || 4 }))
              }
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
        )}
      </div>

      {/* Results Banner */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
          <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
            Cumulative CGPA
          </div>
          <div className="mt-1 text-3xl font-bold text-blue-950 dark:text-blue-50">
            {stats.cgpa.toFixed(2)}{" "}
            <span className="text-sm font-normal text-blue-700 dark:text-blue-300">
              / {maxPoints}
            </span>
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
          <div className="text-xs font-medium text-zinc-500">Total Credits</div>
          <div className="mt-1 text-3xl font-bold text-zinc-950 dark:text-zinc-50">
            {stats.totalCredits}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
          <div className="text-xs font-medium text-zinc-500">
            Estimated % ({maxPoints === 10 ? "× 9.5" : "Linear"})
          </div>
          <div className="mt-1 text-3xl font-bold text-zinc-950 dark:text-zinc-50">
            {stats.approxPct.toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Semesters Table */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-12 gap-2 px-1 text-xs font-semibold text-zinc-500">
          <span className="col-span-5">Semester / Term</span>
          <span className="col-span-3">Credits</span>
          <span className="col-span-3">SGPA / GPA</span>
          <span className="col-span-1" />
        </div>

        {state.rows.map((row) => (
          <div key={row.id} className="grid grid-cols-12 items-center gap-2">
            <input
              type="text"
              value={row.label}
              onChange={(e) => updateRow(row.id, { label: e.target.value })}
              className="col-span-5 h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
            <input
              type="number"
              min={0}
              step={0.5}
              value={row.credits}
              onChange={(e) => updateRow(row.id, { credits: Number(e.target.value) })}
              className="col-span-3 h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
            <input
              type="number"
              min={0}
              max={maxPoints}
              step={0.01}
              value={row.sgpa}
              onChange={(e) => updateRow(row.id, { sgpa: Number(e.target.value) })}
              className="col-span-3 h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
            <button
              type="button"
              onClick={() =>
                setState((p) => ({
                  ...p,
                  rows: p.rows.filter((r) => r.id !== row.id),
                }))
              }
              disabled={state.rows.length <= 1}
              aria-label="Remove semester"
              className="col-span-1 inline-flex h-10 items-center justify-center rounded-xl text-zinc-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 dark:hover:bg-rose-950/40"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={addRow}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
        >
          <Plus className="h-4 w-4" />
          Add Semester
        </button>

        <div className="flex items-center gap-2">
          <CopyButton text={summaryText} label="Copy Summary" />
          <button
            type="button"
            onClick={() => setState(DEFAULT_STATE)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

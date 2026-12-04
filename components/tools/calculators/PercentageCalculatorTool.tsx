"use client";

import { useMemo, useState } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";

interface SubjectMark {
  id: string;
  subject: string;
  obtained: number;
  max: number;
}

const INITIAL_SUBJECTS: SubjectMark[] = [
  { id: "m1", subject: "Mathematics", obtained: 88, max: 100 },
  { id: "m2", subject: "Physics", obtained: 82, max: 100 },
  { id: "m3", subject: "Computer Science", obtained: 94, max: 100 },
  { id: "m4", subject: "English", obtained: 85, max: 100 },
];

export function PercentageCalculatorTool() {
  const [mode, setMode] = useState<"subjects" | "quick" | "change">("subjects");
  const [subjects, setSubjects] = useState<SubjectMark[]>(INITIAL_SUBJECTS);
  const [obtained, setObtained] = useState(415);
  const [total, setTotal] = useState(500);
  const [oldVal, setOldVal] = useState(76);
  const [newVal, setNewVal] = useState(85);

  const subjectSummary = useMemo(() => {
    const sumObtained = subjects.reduce((a, s) => a + (Number(s.obtained) || 0), 0);
    const sumMax = subjects.reduce((a, s) => a + Math.max(0, Number(s.max) || 0), 0);
    const pct = sumMax > 0 ? (sumObtained / sumMax) * 100 : 0;
    return { sumObtained, sumMax, pct };
  }, [subjects]);

  const quickPct = total > 0 ? (obtained / total) * 100 : 0;
  const changePct = oldVal !== 0 ? ((newVal - oldVal) / Math.abs(oldVal)) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-950">
        {[
          { id: "subjects", label: "Subject Marks Aggregate" },
          { id: "quick", label: "Quick Score %" },
          { id: "change", label: "Score Change %" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMode(tab.id as typeof mode)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
              mode === tab.id
                ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50"
                : "text-zinc-600 dark:text-zinc-400"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === "subjects" && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
              <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
                Overall Percentage
              </div>
              <div className="mt-1 text-3xl font-bold text-blue-950 dark:text-blue-50">
                {subjectSummary.pct.toFixed(2)}%
              </div>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
              <div className="text-xs font-medium text-zinc-500">Marks Obtained</div>
              <div className="mt-1 text-3xl font-bold text-zinc-950 dark:text-zinc-50">
                {subjectSummary.sumObtained}
              </div>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
              <div className="text-xs font-medium text-zinc-500">Maximum Marks</div>
              <div className="mt-1 text-3xl font-bold text-zinc-950 dark:text-zinc-50">
                {subjectSummary.sumMax}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="grid grid-cols-12 gap-2 px-1 text-xs font-semibold text-zinc-500">
              <span className="col-span-5">Subject</span>
              <span className="col-span-3">Obtained</span>
              <span className="col-span-3">Max Marks</span>
              <span className="col-span-1" />
            </div>

            {subjects.map((sub) => (
              <div key={sub.id} className="grid grid-cols-12 items-center gap-2">
                <input
                  type="text"
                  value={sub.subject}
                  onChange={(e) =>
                    setSubjects((prev) =>
                      prev.map((s) =>
                        s.id === sub.id ? { ...s, subject: e.target.value } : s
                      )
                    )
                  }
                  className="col-span-5 h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
                <input
                  type="number"
                  min={0}
                  value={sub.obtained}
                  onChange={(e) =>
                    setSubjects((prev) =>
                      prev.map((s) =>
                        s.id === sub.id ? { ...s, obtained: Number(e.target.value) } : s
                      )
                    )
                  }
                  className="col-span-3 h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
                <input
                  type="number"
                  min={1}
                  value={sub.max}
                  onChange={(e) =>
                    setSubjects((prev) =>
                      prev.map((s) =>
                        s.id === sub.id ? { ...s, max: Number(e.target.value) } : s
                      )
                    )
                  }
                  className="col-span-3 h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
                <button
                  type="button"
                  disabled={subjects.length <= 1}
                  onClick={() =>
                    setSubjects((prev) => prev.filter((s) => s.id !== sub.id))
                  }
                  className="col-span-1 inline-flex h-10 items-center justify-center rounded-xl text-zinc-400 hover:text-rose-600 disabled:opacity-30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                setSubjects((p) => [
                  ...p,
                  {
                    id: `m-${Date.now()}`,
                    subject: `Subject ${p.length + 1}`,
                    obtained: 80,
                    max: 100,
                  },
                ])
              }
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
            >
              <Plus className="h-4 w-4" />
              Add Subject
            </button>

            <div className="flex items-center gap-2">
              <CopyButton
                text={`Aggregate: ${subjectSummary.sumObtained}/${subjectSummary.sumMax} (${subjectSummary.pct.toFixed(2)}%)`}
                label="Copy Result"
              />
              <button
                type="button"
                onClick={() => setSubjects(INITIAL_SUBJECTS)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {mode === "quick" && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Marks Obtained
              </label>
              <input
                type="number"
                value={obtained}
                onChange={(e) => setObtained(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Maximum Total Marks
              </label>
              <input
                type="number"
                min={1}
                value={total}
                onChange={(e) => setTotal(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900/60 dark:bg-blue-950/30">
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-300">
                Calculated Percentage
              </p>
              <p className="mt-1 text-3xl font-bold text-blue-950 dark:text-blue-50">
                {quickPct.toFixed(2)}%
              </p>
            </div>
            <CopyButton text={`${quickPct.toFixed(2)}%`} />
          </div>
        </div>
      )}

      {mode === "change" && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Previous Score (%)
              </label>
              <input
                type="number"
                value={oldVal}
                onChange={(e) => setOldVal(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                New Score (%)
              </label>
              <input
                type="number"
                value={newVal}
                onChange={(e) => setNewVal(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/70 p-5 dark:border-zinc-800 dark:bg-zinc-950/50">
            <div>
              <p className="text-xs font-medium text-zinc-500">Relative Change</p>
              <p className="mt-1 text-3xl font-bold text-zinc-950 dark:text-zinc-50">
                {changePct >= 0 ? "+" : ""}
                {changePct.toFixed(2)}%
              </p>
            </div>
            <CopyButton text={`${changePct >= 0 ? "+" : ""}${changePct.toFixed(2)}%`} />
          </div>
        </div>
      )}
    </div>
  );
}

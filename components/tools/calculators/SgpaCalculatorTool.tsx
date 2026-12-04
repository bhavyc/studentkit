"use client";

import { useMemo, useState } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import { useLocalStorageState } from "@/hooks/useLocalStorageState";
import { GRADING_SCALES, type GradeMapping } from "@/lib/academic-utils";
import { STORAGE_KEYS } from "@/lib/storage";

interface CourseRow {
  id: string;
  name: string;
  credits: number;
  gradeLabel: string;
  numericPoints: number;
}

interface SgpaState {
  scaleId: string;
  inputMode: "letter" | "numeric";
  grades: GradeMapping[];
  courses: CourseRow[];
}

const DEFAULT_SGPA: SgpaState = {
  scaleId: "ten-point",
  inputMode: "letter",
  grades: GRADING_SCALES[0].grades,
  courses: [
    { id: "c1", name: "Data Structures", credits: 4, gradeLabel: "O / A+", numericPoints: 10 },
    { id: "c2", name: "Discrete Math", credits: 3, gradeLabel: "A", numericPoints: 9 },
    { id: "c3", name: "Computer Networks", credits: 4, gradeLabel: "B+", numericPoints: 8 },
    { id: "c4", name: "Technical Writing", credits: 2, gradeLabel: "A", numericPoints: 9 },
  ],
};

export function SgpaCalculatorTool() {
  const [state, setState] = useLocalStorageState<SgpaState>(
    STORAGE_KEYS.SGPA,
    DEFAULT_SGPA
  );
  const [editScaleOpen, setEditScaleOpen] = useState(false);

  const activeMax = useMemo(
    () => Math.max(...state.grades.map((g) => g.points), 4),
    [state.grades]
  );

  const handleScaleChange = (scaleId: string) => {
    const found = GRADING_SCALES.find((s) => s.id === scaleId);
    if (!found) return;
    setState((prev) => ({
      ...prev,
      scaleId,
      grades: found.grades,
      courses: prev.courses.map((c, idx) => {
        const g = found.grades[Math.min(idx, found.grades.length - 1)] ?? found.grades[0];
        return { ...c, gradeLabel: g.label, numericPoints: g.points };
      }),
    }));
  };

  const results = useMemo(() => {
    let totalCredits = 0;
    let totalGradePoints = 0;

    for (const c of state.courses) {
      const cr = Math.max(0, Number(c.credits) || 0);
      const pts =
        state.inputMode === "letter"
          ? (state.grades.find((g) => g.label === c.gradeLabel)?.points ?? 0)
          : Math.max(0, Math.min(activeMax, Number(c.numericPoints) || 0));
      totalCredits += cr;
      totalGradePoints += cr * pts;
    }

    const sgpa = totalCredits > 0 ? totalGradePoints / totalCredits : 0;
    return { totalCredits, totalGradePoints, sgpa };
  }, [state.courses, state.grades, state.inputMode, activeMax]);

  const addCourse = () => {
    const firstGrade = state.grades[0] ?? { label: "A", points: 9 };
    setState((p) => ({
      ...p,
      courses: [
        ...p.courses,
        {
          id: `c-${Date.now()}`,
          name: `Course ${p.courses.length + 1}`,
          credits: 3,
          gradeLabel: firstGrade.label,
          numericPoints: firstGrade.points,
        },
      ],
    }));
  };

  const updateCourse = (id: string, patch: Partial<CourseRow>) => {
    setState((p) => ({
      ...p,
      courses: p.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const summary = `SGPA: ${results.sgpa.toFixed(2)} / ${activeMax} (${results.totalCredits} credits, ${results.totalGradePoints.toFixed(1)} grade points)`;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            University Grading Scale
          </label>
          <select
            value={state.scaleId}
            onChange={(e) => handleScaleChange(e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {GRADING_SCALES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Grade Entry Mode
          </label>
          <select
            value={state.inputMode}
            onChange={(e) =>
              setState((p) => ({
                ...p,
                inputMode: e.target.value as "letter" | "numeric",
              }))
            }
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value="letter">Letter Grades</option>
            <option value="numeric">Numeric Grade Points</option>
          </select>
        </div>

        <div className="sm:col-span-3">
          <button
            type="button"
            onClick={() => setEditScaleOpen((v) => !v)}
            className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            {editScaleOpen ? "Hide custom grade point table" : "Customize grade point values →"}
          </button>

          {editScaleOpen && (
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {state.grades.map((g, idx) => (
                <div
                  key={g.label}
                  className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <span className="font-semibold">{g.label}</span>
                  <input
                    type="number"
                    step={0.1}
                    value={g.points}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setState((p) => ({
                        ...p,
                        grades: p.grades.map((item, i) =>
                          i === idx ? { ...item, points: val } : item
                        ),
                      }));
                    }}
                    className="h-7 w-14 rounded border border-zinc-200 px-1.5 text-right dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
          <div className="text-xs font-medium text-blue-700 dark:text-blue-300">
            Semester SGPA
          </div>
          <div className="mt-1 text-3xl font-bold text-blue-950 dark:text-blue-50">
            {results.sgpa.toFixed(2)}{" "}
            <span className="text-sm font-normal text-blue-700 dark:text-blue-300">
              / {activeMax}
            </span>
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
          <div className="text-xs font-medium text-zinc-500">Semester Credits</div>
          <div className="mt-1 text-3xl font-bold text-zinc-950 dark:text-zinc-50">
            {results.totalCredits}
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
          <div className="text-xs font-medium text-zinc-500">Earned Grade Points</div>
          <div className="mt-1 text-3xl font-bold text-zinc-950 dark:text-zinc-50">
            {results.totalGradePoints.toFixed(1)}
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="grid grid-cols-12 gap-2 px-1 text-xs font-semibold text-zinc-500">
          <span className="col-span-5">Course Name</span>
          <span className="col-span-3">Credits</span>
          <span className="col-span-3">Grade</span>
          <span className="col-span-1" />
        </div>

        {state.courses.map((course) => (
          <div key={course.id} className="grid grid-cols-12 items-center gap-2">
            <input
              type="text"
              value={course.name}
              onChange={(e) => updateCourse(course.id, { name: e.target.value })}
              className="col-span-5 h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
            <input
              type="number"
              min={0}
              step={0.5}
              value={course.credits}
              onChange={(e) =>
                updateCourse(course.id, { credits: Number(e.target.value) })
              }
              className="col-span-3 h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
            {state.inputMode === "letter" ? (
              <select
                value={course.gradeLabel}
                onChange={(e) => {
                  const found = state.grades.find((g) => g.label === e.target.value);
                  updateCourse(course.id, {
                    gradeLabel: e.target.value,
                    numericPoints: found?.points ?? 0,
                  });
                }}
                className="col-span-3 h-10 rounded-xl border border-zinc-200 bg-white px-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                {state.grades.map((g) => (
                  <option key={g.label} value={g.label}>
                    {g.label} ({g.points})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                min={0}
                max={activeMax}
                step={0.1}
                value={course.numericPoints}
                onChange={(e) =>
                  updateCourse(course.id, { numericPoints: Number(e.target.value) })
                }
                className="col-span-3 h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            )}
            <button
              type="button"
              disabled={state.courses.length <= 1}
              onClick={() =>
                setState((p) => ({
                  ...p,
                  courses: p.courses.filter((c) => c.id !== course.id),
                }))
              }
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
          onClick={addCourse}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
        >
          <Plus className="h-4 w-4" />
          Add Course
        </button>

        <div className="flex items-center gap-2">
          <CopyButton text={summary} label="Copy SGPA" />
          <button
            type="button"
            onClick={() => setState(DEFAULT_SGPA)}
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

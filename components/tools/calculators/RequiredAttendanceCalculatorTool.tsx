"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";

export function RequiredAttendanceCalculatorTool() {
  const [attended, setAttended] = useState(24);
  const [held, setHeld] = useState(38);
  const [target, setTarget] = useState(75);
  const [remainingInTerm, setRemainingInTerm] = useState<string>("20");

  const analysis = useMemo(() => {
    const a = Math.max(0, Number(attended) || 0);
    const h = Math.max(1, Number(held) || 1);
    const safeA = Math.min(a, h);
    const t = Math.max(1, Math.min(99, Number(target) || 75));
    const req = t / 100;
    const currentPct = (safeA / h) * 100;

    const remNum =
      remainingInTerm.trim() === "" ? null : Math.max(0, Number(remainingInTerm) || 0);

    if (currentPct >= t) {
      const canMiss = Math.max(0, Math.floor(safeA / req - h));
      const maxIfAttendAll =
        remNum !== null ? ((safeA + remNum) / (h + remNum)) * 100 : null;
      return {
        currentPct,
        isAbove: true,
        classesNeeded: 0,
        canMiss,
        impossible: false,
        maxIfAttendAll,
      };
    }

    const classesNeeded = Math.max(0, Math.ceil((req * h - safeA) / (1 - req)));
    const maxIfAttendAll =
      remNum !== null ? ((safeA + remNum) / (h + remNum)) * 100 : null;
    const impossible = remNum !== null ? classesNeeded > remNum : false;

    return {
      currentPct,
      isAbove: false,
      classesNeeded,
      canMiss: 0,
      impossible,
      maxIfAttendAll,
    };
  }, [attended, held, target, remainingInTerm]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Classes Attended So Far
          </label>
          <input
            type="number"
            min={0}
            value={attended}
            onChange={(e) => setAttended(Number(e.target.value))}
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Total Classes Held
          </label>
          <input
            type="number"
            min={1}
            value={held}
            onChange={(e) => setHeld(Number(e.target.value))}
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Target Attendance (%)
          </label>
          <input
            type="number"
            min={1}
            max={99}
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Remaining Classes (optional)
          </label>
          <input
            type="number"
            min={0}
            value={remainingInTerm}
            onChange={(e) => setRemainingInTerm(e.target.value)}
            placeholder="e.g. 20"
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-5 dark:border-zinc-800 dark:bg-zinc-950/60">
          <div className="text-xs font-medium text-zinc-500">Current Attendance</div>
          <div className="mt-1 text-3xl font-bold text-zinc-950 dark:text-zinc-50">
            {analysis.currentPct.toFixed(2)}%
          </div>
          <div className="mt-1 text-xs text-zinc-500">
            Target threshold: {target}%
          </div>
        </div>

        <div
          className={`rounded-xl border p-5 ${
            analysis.isAbove
              ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30"
              : analysis.impossible
                ? "border-rose-200 bg-rose-50/70 dark:border-rose-900/60 dark:bg-rose-950/30"
                : "border-blue-200 bg-blue-50/70 dark:border-blue-900/60 dark:bg-blue-950/30"
          }`}
        >
          {analysis.isAbove ? (
            <>
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                Safe Skip Margin
              </div>
              <div className="mt-1 text-3xl font-bold text-emerald-950 dark:text-emerald-50">
                {analysis.canMiss} class{analysis.canMiss === 1 ? "" : "es"}
              </div>
              <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-200">
                You can miss {analysis.canMiss} upcoming class
                {analysis.canMiss === 1 ? "" : "es"} and still remain ≥ {target}%.
              </p>
            </>
          ) : (
            <>
              <div className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                Consecutive Classes Needed
              </div>
              <div className="mt-1 text-3xl font-bold text-zinc-950 dark:text-zinc-50">
                {analysis.classesNeeded} class{analysis.classesNeeded === 1 ? "" : "es"}
              </div>
              <p className="mt-1 text-xs text-zinc-700 dark:text-zinc-300">
                {analysis.impossible
                  ? `Only ${remainingInTerm} classes remain in the term, so the maximum reachable attendance is ${analysis.maxIfAttendAll?.toFixed(2)}%.`
                  : `Attend the next ${analysis.classesNeeded} classes in a row to reach ${target}%.`}
              </p>
            </>
          )}
        </div>
      </div>

      {analysis.maxIfAttendAll !== null && (
        <div className="rounded-xl border border-zinc-200 px-4 py-3 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          If you attend all {remainingInTerm || 0} remaining classes in this term, your
          final attendance will be{" "}
          <strong className="text-zinc-950 dark:text-zinc-50">
            {analysis.maxIfAttendAll.toFixed(2)}%
          </strong>
          .
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setAttended(24);
          setHeld(38);
          setTarget(75);
          setRemainingInTerm("20");
        }}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset
      </button>
    </div>
  );
}

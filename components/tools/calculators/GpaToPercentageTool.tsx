"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, RotateCcw } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import { GPA_FORMULAS } from "@/lib/academic-utils";

export function GpaToPercentageTool() {
  const [direction, setDirection] = useState<"gpa-to-pct" | "pct-to-gpa">("gpa-to-pct");
  const [formulaId, setFormulaId] = useState(GPA_FORMULAS[0].id);
  const [inputVal, setInputVal] = useState("8.6");
  const [customMultiplier, setCustomMultiplier] = useState(10);
  const [customOffset, setCustomOffset] = useState(0);
  const [customMax, setCustomMax] = useState(10);

  const selectedFormula = useMemo(
    () => GPA_FORMULAS.find((f) => f.id === formulaId),
    [formulaId]
  );

  const output = useMemo(() => {
    const num = Number(inputVal);
    if (Number.isNaN(num)) return null;

    if (formulaId === "custom") {
      if (direction === "gpa-to-pct") {
        const pct = (num - customOffset) * customMultiplier;
        return {
          value: Math.max(0, Math.min(100, pct)).toFixed(2),
          unit: "%",
          formulaText: `(${num} − ${customOffset}) × ${customMultiplier}`,
        };
      } else {
        const gpa = customMultiplier !== 0 ? num / customMultiplier + customOffset : 0;
        return {
          value: Math.max(0, Math.min(customMax, gpa)).toFixed(2),
          unit: `/ ${customMax} GPA`,
          formulaText: `(${num}% ÷ ${customMultiplier}) + ${customOffset}`,
        };
      }
    }

    if (!selectedFormula) return null;
    if (direction === "gpa-to-pct") {
      const pct = Math.max(0, Math.min(100, selectedFormula.toPercentage(num)));
      return {
        value: pct.toFixed(2),
        unit: "%",
        formulaText: selectedFormula.description,
      };
    } else {
      const gpa = Math.max(
        0,
        Math.min(selectedFormula.scaleMax, selectedFormula.fromPercentage(num))
      );
      return {
        value: gpa.toFixed(2),
        unit: `/ ${selectedFormula.scaleMax} GPA`,
        formulaText: `Inverse of ${selectedFormula.description}`,
      };
    }
  }, [
    inputVal,
    formulaId,
    direction,
    selectedFormula,
    customMultiplier,
    customOffset,
    customMax,
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setDirection((d) =>
              d === "gpa-to-pct" ? "pct-to-gpa" : "gpa-to-pct"
            );
            setInputVal(direction === "gpa-to-pct" ? "85" : "8.6");
          }}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        >
          <ArrowLeftRight className="h-4 w-4 text-blue-600" />
          {direction === "gpa-to-pct"
            ? "Mode: GPA / CGPA → Percentage"
            : "Mode: Percentage → GPA / CGPA"}
        </button>

        <button
          type="button"
          onClick={() => {
            setDirection("gpa-to-pct");
            setFormulaId(GPA_FORMULAS[0].id);
            setInputVal("8.6");
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            University Conversion Formula
          </label>
          <select
            value={formulaId}
            onChange={(e) => setFormulaId(e.target.value)}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            {GPA_FORMULAS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
            <option value="custom">Custom Linear Formula</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {direction === "gpa-to-pct"
              ? `Enter GPA / CGPA (max ${formulaId === "custom" ? customMax : selectedFormula?.scaleMax ?? 10})`
              : "Enter Percentage (0 – 100%)"}
          </label>
          <input
            type="number"
            step="0.01"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
      </div>

      {formulaId === "custom" && (
        <div className="grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-950/50">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Scale Max (e.g. 4 or 10)
            </label>
            <input
              type="number"
              step="0.5"
              value={customMax}
              onChange={(e) => setCustomMax(Number(e.target.value) || 10)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Offset (subtracted from GPA)
            </label>
            <input
              type="number"
              step="0.05"
              value={customOffset}
              onChange={(e) => setCustomOffset(Number(e.target.value) || 0)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Multiplier
            </label>
            <input
              type="number"
              step="0.5"
              value={customMultiplier}
              onChange={(e) => setCustomMultiplier(Number(e.target.value) || 10)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
        </div>
      )}

      {output && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900/60 dark:bg-blue-950/30">
          <div>
            <p className="text-xs font-medium text-blue-700 dark:text-blue-300">
              Converted Result ({output.formulaText})
            </p>
            <p className="mt-1 text-3xl font-bold text-blue-950 dark:text-blue-50">
              {output.value}{" "}
              <span className="text-base font-semibold">{output.unit}</span>
            </p>
          </div>
          <CopyButton text={`${output.value} ${output.unit}`} label="Copy Result" />
        </div>
      )}
    </div>
  );
}

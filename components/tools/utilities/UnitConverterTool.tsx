"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, RotateCcw } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";

interface UnitDef {
  id: string;
  label: string;
  factorToBase: number; // ignored for temperature
}

interface UnitCategory {
  id: string;
  label: string;
  units: UnitDef[];
}

const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: "length",
    label: "Length",
    units: [
      { id: "m", label: "Meters (m)", factorToBase: 1 },
      { id: "km", label: "Kilometers (km)", factorToBase: 1000 },
      { id: "cm", label: "Centimeters (cm)", factorToBase: 0.01 },
      { id: "mm", label: "Millimeters (mm)", factorToBase: 0.001 },
      { id: "mi", label: "Miles (mi)", factorToBase: 1609.344 },
      { id: "ft", label: "Feet (ft)", factorToBase: 0.3048 },
      { id: "in", label: "Inches (in)", factorToBase: 0.0254 },
    ],
  },
  {
    id: "mass",
    label: "Mass & Weight",
    units: [
      { id: "kg", label: "Kilograms (kg)", factorToBase: 1 },
      { id: "g", label: "Grams (g)", factorToBase: 0.001 },
      { id: "mg", label: "Milligrams (mg)", factorToBase: 0.000001 },
      { id: "lb", label: "Pounds (lb)", factorToBase: 0.45359237 },
      { id: "oz", label: "Ounces (oz)", factorToBase: 0.0283495231 },
    ],
  },
  {
    id: "temperature",
    label: "Temperature",
    units: [
      { id: "c", label: "Celsius (°C)", factorToBase: 1 },
      { id: "f", label: "Fahrenheit (°F)", factorToBase: 1 },
      { id: "k", label: "Kelvin (K)", factorToBase: 1 },
    ],
  },
  {
    id: "data",
    label: "Data Storage",
    units: [
      { id: "b", label: "Bytes (B)", factorToBase: 1 },
      { id: "kb", label: "Kilobytes (KB)", factorToBase: 1000 },
      { id: "mb", label: "Megabytes (MB)", factorToBase: 1e6 },
      { id: "gb", label: "Gigabytes (GB)", factorToBase: 1e9 },
      { id: "kib", label: "Kibibytes (KiB)", factorToBase: 1024 },
      { id: "mib", label: "Mebibytes (MiB)", factorToBase: 1048576 },
      { id: "gib", label: "Gibibytes (GiB)", factorToBase: 1073741824 },
    ],
  },
  {
    id: "time",
    label: "Time",
    units: [
      { id: "s", label: "Seconds (s)", factorToBase: 1 },
      { id: "min", label: "Minutes (min)", factorToBase: 60 },
      { id: "h", label: "Hours (h)", factorToBase: 3600 },
      { id: "d", label: "Days (d)", factorToBase: 86400 },
    ],
  },
  {
    id: "angle",
    label: "Angle",
    units: [
      { id: "deg", label: "Degrees (°)", factorToBase: 1 },
      { id: "rad", label: "Radians (rad)", factorToBase: 180 / Math.PI },
      { id: "grad", label: "Gradians (gon)", factorToBase: 0.9 },
    ],
  },
];

function convertValue(categoryId: string, value: number, fromId: string, toId: string): number {
  if (categoryId === "temperature") {
    let celsius = value;
    if (fromId === "f") celsius = ((value - 32) * 5) / 9;
    else if (fromId === "k") celsius = value - 273.15;

    if (toId === "f") return (celsius * 9) / 5 + 32;
    if (toId === "k") return celsius + 273.15;
    return celsius;
  }

  const cat = UNIT_CATEGORIES.find((c) => c.id === categoryId);
  const fromU = cat?.units.find((u) => u.id === fromId);
  const toU = cat?.units.find((u) => u.id === toId);
  if (!fromU || !toU) return value;
  return (value * fromU.factorToBase) / toU.factorToBase;
}

function formatNum(n: number): string {
  if (!Number.isFinite(n)) return "—";
  if (Math.abs(n) >= 1e7 || (n !== 0 && Math.abs(n) < 1e-5)) {
    return n.toExponential(6);
  }
  return Number(n.toPrecision(8)).toString();
}

export function UnitConverterTool() {
  const [catId, setCatId] = useState("length");
  const [fromId, setFromId] = useState("km");
  const [toId, setToId] = useState("mi");
  const [value, setValue] = useState("5");

  const activeCategory = useMemo(
    () => UNIT_CATEGORIES.find((c) => c.id === catId) ?? UNIT_CATEGORIES[0],
    [catId]
  );

  const handleCatChange = (nextId: string) => {
    const found = UNIT_CATEGORIES.find((c) => c.id === nextId);
    setCatId(nextId);
    if (found) {
      setFromId(found.units[0].id);
      setToId(found.units[1]?.id ?? found.units[0].id);
    }
  };

  const num = Number(value);
  const validNum = value.trim() !== "" && !Number.isNaN(num);
  const converted = validNum ? convertValue(catId, num, fromId, toId) : NaN;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {UNIT_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => handleCatChange(c.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              catId === c.id
                ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid items-end gap-3 sm:grid-cols-11">
        <div className="sm:col-span-3">
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Value
          </label>
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div className="sm:col-span-3">
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            From Unit
          </label>
          <select
            value={fromId}
            onChange={(e) => setFromId(e.target.value)}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            {activeCategory.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center sm:col-span-1">
          <button
            type="button"
            aria-label="Swap units"
            onClick={() => {
              const prevFrom = fromId;
              setFromId(toId);
              setToId(prevFrom);
            }}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
        </div>

        <div className="sm:col-span-4">
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            To Unit
          </label>
          <select
            value={toId}
            onChange={(e) => setToId(e.target.value)}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            {activeCategory.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900/60 dark:bg-blue-950/30">
        <div>
          <p className="text-xs font-medium text-blue-700 dark:text-blue-300">
            Converted Result
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-blue-950 sm:text-3xl dark:text-blue-50">
            {validNum ? `${formatNum(converted)} ${toId}` : "—"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <CopyButton text={validNum ? formatNum(converted) : ""} label="Copy" />
          <button
            type="button"
            onClick={() => setValue("1")}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {validNum && (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {activeCategory.units.map((u) => (
            <div
              key={u.id}
              className="rounded-xl border border-zinc-200 bg-zinc-50/60 px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-950/50"
            >
              <div className="text-[11px] text-zinc-500">{u.label}</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {formatNum(convertValue(catId, num, fromId, u.id))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

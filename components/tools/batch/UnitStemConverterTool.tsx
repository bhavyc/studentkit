"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, RotateCcw, Sparkles } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import {
  formatSignificant,
  fromRomanNumeral,
  toRomanNumeral,
  UNIT_CONVERTER_CONFIGS,
} from "@/lib/batch-converters-data";

export function UnitStemConverterTool({ slug }: { slug: string }) {
  if (slug === "roman-numeral-converter") {
    return <RomanNumeralPanel />;
  }
  return <StandardDomainConverter slug={slug} />;
}

function RomanNumeralPanel() {
  const [direction, setDirection] = useState<"to-roman" | "from-roman">("to-roman");
  const [decimalInput, setDecimalInput] = useState("2026");
  const [romanInput, setRomanInput] = useState("MMXXVI");

  const toRoman = useMemo(
    () => toRomanNumeral(Number(decimalInput)),
    [decimalInput]
  );
  const fromRoman = useMemo(
    () => fromRomanNumeral(romanInput),
    [romanInput]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900">
          {(
            [
              { id: "to-roman", label: "Number -> Roman" },
              { id: "from-roman", label: "Roman -> Number" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setDirection(m.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                direction === m.id
                  ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50"
                  : "text-zinc-600 dark:text-zinc-400"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {[4, 9, 42, 99, 1999, 2026].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => {
                setDirection("to-roman");
                setDecimalInput(String(n));
              }}
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 font-mono text-xs hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900"
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {direction === "to-roman" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Decimal Integer (1 – 3999)
            </label>
            <input
              type="number"
              min={1}
              max={3999}
              value={decimalInput}
              onChange={(e) => setDecimalInput(e.target.value)}
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-lg font-bold dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
          <div className="space-y-2 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500">Roman Numeral</span>
              <CopyButton text={toRoman.roman} label="Copy" />
            </div>
            {toRoman.ok ? (
              <>
                <div className="font-mono text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">
                  {toRoman.roman}
                </div>
                <div className="text-xs text-zinc-500">{toRoman.steps.join(" + ")}</div>
              </>
            ) : (
              <div className="text-xs text-rose-600">{toRoman.error}</div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Roman Numeral Input
            </label>
            <input
              type="text"
              value={romanInput}
              onChange={(e) => setRomanInput(e.target.value.toUpperCase())}
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-lg font-bold uppercase dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
          <div className="space-y-2 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500">Decimal Number</span>
              <CopyButton
                text={fromRoman.value !== null ? String(fromRoman.value) : ""}
                label="Copy"
              />
            </div>
            {fromRoman.ok && fromRoman.value !== null ? (
              <div className="font-mono text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">
                {fromRoman.value}
              </div>
            ) : (
              <div className="text-xs text-rose-600">{fromRoman.error}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StandardDomainConverter({ slug }: { slug: string }) {
  const cfg =
    UNIT_CONVERTER_CONFIGS[slug] ??
    UNIT_CONVERTER_CONFIGS["length-distance-converter"];

  const [valueStr, setValueStr] = useState(cfg.defaultValue);
  const [fromId, setFromId] = useState(cfg.defaultFrom);
  const [toId, setToId] = useState(cfg.defaultTo);

  const fromUnit = cfg.units.find((u) => u.id === fromId) ?? cfg.units[0];
  const toUnit = cfg.units.find((u) => u.id === toId) ?? cfg.units[1] ?? cfg.units[0];

  const numericInput = Number(valueStr);
  const validInput = valueStr.trim() !== "" && Number.isFinite(numericInput);

  const convertedPrimary = useMemo(() => {
    if (!validInput) return null;
    const base = fromUnit.toBase(numericInput);
    return toUnit.fromBase(base);
  }, [validInput, numericInput, fromUnit, toUnit]);

  const allComparisons = useMemo(() => {
    if (!validInput) return [];
    const base = fromUnit.toBase(numericInput);
    return cfg.units.map((u) => ({
      id: u.id,
      label: u.label,
      symbol: u.symbol,
      formatted: formatSignificant(u.fromBase(base)),
    }));
  }, [validInput, numericInput, fromUnit, cfg.units]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500">
            <Sparkles className="h-3.5 w-3.5" />
            Presets:
          </span>
          {cfg.quickPresets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setValueStr(p.value);
                setFromId(p.from);
                setToId(p.to);
              }}
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              {p.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setValueStr(cfg.defaultValue);
            setFromId(cfg.defaultFrom);
            setToId(cfg.defaultTo);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="grid items-end gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-11 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="sm:col-span-5 space-y-2">
          <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
            From Value &amp; Unit
          </label>
          <input
            type="number"
            step="any"
            value={valueStr}
            onChange={(e) => setValueStr(e.target.value)}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-base font-bold dark:border-zinc-700 dark:bg-zinc-900"
          />
          <select
            value={fromUnit.id}
            onChange={(e) => setFromId(e.target.value)}
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {cfg.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center sm:col-span-1 sm:pb-6">
          <button
            type="button"
            aria-label="Swap units"
            onClick={() => {
              const prevFrom = fromUnit.id;
              setFromId(toUnit.id);
              setToId(prevFrom);
            }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
        </div>

        <div className="sm:col-span-5 space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Converted Result
            </label>
            <CopyButton
              text={convertedPrimary !== null ? formatSignificant(convertedPrimary) : ""}
              label="Copy"
            />
          </div>
          <div className="flex h-11 items-center rounded-xl border border-blue-200 bg-blue-50/70 px-3 font-mono text-base font-extrabold text-zinc-950 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-zinc-50">
            {convertedPrimary !== null
              ? `${formatSignificant(convertedPrimary)} ${toUnit.symbol}`
              : "—"}
          </div>
          <select
            value={toUnit.id}
            onChange={(e) => setToId(e.target.value)}
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {cfg.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {allComparisons.length > 0 && (
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {allComparisons.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/60"
            >
              <div>
                <div className="text-[11px] text-zinc-500">{item.label}</div>
                <div className="font-mono text-sm font-bold text-zinc-950 dark:text-zinc-50">
                  {item.formatted} {item.symbol}
                </div>
              </div>
              <CopyButton text={item.formatted} label="Copy" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

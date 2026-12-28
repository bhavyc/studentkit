"use client";

import { useMemo, useState } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import { formatTwosComplement, parseBigIntInBase } from "@/lib/time-base-utils";

const PRESETS = [
  { label: "42", base: 10, val: "42" },
  { label: "255 (0xFF)", base: 10, val: "255" },
  { label: "1024", base: 10, val: "1024" },
  { label: "DEAD_BEEF", base: 16, val: "DEADBEEF" },
  { label: "10101010", base: 2, val: "10101010" },
];

export function NumberBaseConverterTool() {
  const [inputBase, setInputBase] = useState(10);
  const [inputText, setInputText] = useState("255");
  const [customOutBase, setCustomOutBase] = useState(36);
  const [twosBits, setTwosBits] = useState<8 | 16 | 32>(8);

  const [bitA, setBitA] = useState("10101100");
  const [bitB, setBitB] = useState("11001010");

  const parsed = useMemo(
    () => parseBigIntInBase(inputText, inputBase),
    [inputText, inputBase]
  );

  const bitOpResult = useMemo(() => {
    const pa = parseBigIntInBase(bitA, 2);
    const pb = parseBigIntInBase(bitB, 2);
    if (!pa.ok || pa.value === null || !pb.ok || pb.value === null) return null;
    const a = pa.value;
    const b = pb.value;
    return {
      andVal: (a & b).toString(2),
      orVal: (a | b).toString(2),
      xorVal: (a ^ b).toString(2),
      aDec: a.toString(10),
      bDec: b.toString(10),
    };
  }, [bitA, bitB]);

  return (
    <div className="space-y-6">
      {/* Main Converter Input */}
      <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setInputBase(p.base);
                  setInputText(p.val);
                }}
                className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setInputBase(10);
              setInputText("");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Input Base (2–36)
            </label>
            <select
              value={inputBase}
              onChange={(e) => setInputBase(Number(e.target.value))}
              className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm font-medium dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value={2}>Binary (Base 2)</option>
              <option value={8}>Octal (Base 8)</option>
              <option value={10}>Decimal (Base 10)</option>
              <option value={16}>Hexadecimal (Base 16)</option>
              <option value={32}>Base 32</option>
              <option value={36}>Base 36</option>
            </select>
          </div>
          <div className="sm:col-span-8">
            <label
              htmlFor="base-number-input"
              className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400"
            >
              Integer Value (supports arbitrary precision BigInt &amp; negative values)
            </label>
            <input
              id="base-number-input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              spellCheck={false}
              placeholder="Enter integer (e.g. 255, 0xFF, 11111111)"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 font-mono text-base font-bold text-zinc-950 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
            />
          </div>
        </div>

        {!parsed.ok || parsed.value === null ? (
          <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{parsed.error}</span>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: "Binary (Base 2)", val: parsed.value.toString(2) },
                { label: "Octal (Base 8)", val: parsed.value.toString(8) },
                { label: "Decimal (Base 10)", val: parsed.value.toString(10) },
                { label: "Hexadecimal (Base 16)", val: parsed.value.toString(16).toUpperCase() },
              ].map((card) => (
                <div
                  key={card.label}
                  className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/50"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-zinc-500">{card.label}</div>
                    <div className="mt-0.5 break-all font-mono text-sm font-bold text-zinc-950 dark:text-zinc-50">
                      {card.val}
                    </div>
                  </div>
                  <CopyButton text={card.val} label="Copy" />
                </div>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/50">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium text-zinc-500">Custom Base:</span>
                    <input
                      type="number"
                      min={2}
                      max={36}
                      value={customOutBase}
                      onChange={(e) =>
                        setCustomOutBase(Math.min(36, Math.max(2, Number(e.target.value) || 2)))
                      }
                      className="h-6 w-14 rounded border border-zinc-200 bg-white px-1.5 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div className="mt-1 break-all font-mono text-sm font-bold text-zinc-950 dark:text-zinc-50">
                    {parsed.value.toString(customOutBase).toUpperCase()}
                  </div>
                </div>
                <CopyButton
                  text={parsed.value.toString(customOutBase).toUpperCase()}
                  label="Copy"
                />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/50">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium text-zinc-500">
                      Two&apos;s Complement:
                    </span>
                    <select
                      value={twosBits}
                      onChange={(e) => setTwosBits(Number(e.target.value) as 8 | 16 | 32)}
                      className="h-6 rounded border border-zinc-200 bg-white px-1.5 text-[11px] dark:border-zinc-700 dark:bg-zinc-950"
                    >
                      <option value={8}>8-bit</option>
                      <option value={16}>16-bit</option>
                      <option value={32}>32-bit</option>
                    </select>
                  </div>
                  <div className="mt-1 break-all font-mono text-xs font-bold text-zinc-950 dark:text-zinc-50">
                    {formatTwosComplement(parsed.value, twosBits)}
                  </div>
                </div>
                <CopyButton
                  text={formatTwosComplement(parsed.value, twosBits)}
                  label="Copy"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Bitwise Operations */}
      <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
          Binary Bitwise Operations (AND / OR / XOR)
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-zinc-500">Binary A</label>
            <input
              type="text"
              value={bitA}
              onChange={(e) => setBitA(e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-zinc-500">Binary B</label>
            <input
              type="text"
              value={bitB}
              onChange={(e) => setBitB(e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
        </div>
        {bitOpResult ? (
          <div className="grid gap-2 sm:grid-cols-3 font-mono text-xs">
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/50">
              <div className="text-[11px] text-zinc-500">A AND B</div>
              <div className="font-bold text-zinc-950 dark:text-zinc-50">{bitOpResult.andVal}</div>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/50">
              <div className="text-[11px] text-zinc-500">A OR B</div>
              <div className="font-bold text-zinc-950 dark:text-zinc-50">{bitOpResult.orVal}</div>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/50">
              <div className="text-[11px] text-zinc-500">A XOR B</div>
              <div className="font-bold text-zinc-950 dark:text-zinc-50">{bitOpResult.xorVal}</div>
            </div>
          </div>
        ) : (
          <div className="text-xs text-rose-600 dark:text-rose-400">
            Enter valid binary strings (0 and 1 only) to evaluate bitwise results.
          </div>
        )}
      </div>
    </div>
  );
}

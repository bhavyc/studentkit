"use client";

import { useMemo, useState } from "react";
import { Check, RefreshCw, ShieldCheck, X } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import {
  analyzePasswordStrength,
  generatePassphrase,
  generateSecurePassword,
} from "@/lib/crypto-dev-utils";

type GenMode = "password" | "passphrase" | "checker";

export function PasswordGeneratorTool() {
  const [mode, setMode] = useState<GenMode>("password");

  // Password options
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);

  // Passphrase options
  const [wordCount, setWordCount] = useState(5);
  const [separator, setSeparator] = useState("-");
  const [capitalize, setCapitalize] = useState(true);
  const [appendNumber, setAppendNumber] = useState(true);

  const [generatedList, setGeneratedList] = useState<string[]>(() => [
    generateSecurePassword({
      length: 16,
      uppercase: true,
      lowercase: true,
      digits: true,
      symbols: true,
      excludeAmbiguous: false,
    }),
  ]);
  const [checkerInput, setCheckerInput] = useState("");

  function regenerate(count = 1, nextMode: GenMode = mode) {
    if (nextMode === "checker") return;
    const out: string[] = [];
    for (let i = 0; i < count; i++) {
      if (nextMode === "passphrase") {
        out.push(
          generatePassphrase({ wordCount, separator, capitalize, appendNumber })
        );
      } else {
        out.push(
          generateSecurePassword({
            length,
            uppercase,
            lowercase,
            digits,
            symbols,
            excludeAmbiguous,
          })
        );
      }
    }
    setGeneratedList(out);
  }

  const activeSample =
    mode === "checker" ? checkerInput : (generatedList[0] ?? "");
  const strength = useMemo(
    () => analyzePasswordStrength(activeSample),
    [activeSample]
  );

  const strengthBarColor =
    strength.entropyBits >= 85
      ? "bg-emerald-500"
      : strength.entropyBits >= 65
      ? "bg-blue-500"
      : strength.entropyBits >= 45
      ? "bg-amber-500"
      : "bg-rose-500";

  return (
    <div className="space-y-6">
      {/* Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-2 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="inline-flex flex-wrap gap-1">
          {(
            [
              { id: "password", label: "Random Password" },
              { id: "passphrase", label: "Memorable Passphrase" },
              { id: "checker", label: "Strength Checker" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMode(tab.id);
                if (tab.id !== "checker") regenerate(1, tab.id);
              }}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                mode === tab.id
                  ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                  : "text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="inline-flex items-center gap-1.5 px-2 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          Generated via Web Crypto API locally
        </span>
      </div>

      {/* Primary Output or Checker Box */}
      {mode === "checker" ? (
        <div className="space-y-2 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <label
            htmlFor="pwd-strength-input"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
          >
            Test Password or Passphrase Locally (Never Sent Online)
          </label>
          <input
            id="pwd-strength-input"
            type="text"
            value={checkerInput}
            onChange={(e) => setCheckerInput(e.target.value)}
            placeholder="Type any password or passphrase to measure entropy and character coverage..."
            className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 font-mono text-sm text-zinc-950 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              {generatedList.length > 1
                ? `${generatedList.length} Cryptographic Passwords`
                : mode === "passphrase"
                ? "Generated Passphrase"
                : "Generated Password"}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => regenerate(1)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Regenerate
              </button>
              <button
                type="button"
                onClick={() => regenerate(5)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                Generate 5 Batch
              </button>
              <CopyButton text={generatedList.join("\n")} label="Copy" />
            </div>
          </div>

          <div className="space-y-2">
            {generatedList.map((pwd, idx) => (
              <div
                key={`${pwd}-${idx}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <code className="break-all font-mono text-sm font-bold text-zinc-950 sm:text-base dark:text-zinc-50">
                  {pwd}
                </code>
                {generatedList.length > 1 && <CopyButton text={pwd} label="Copy" />}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strength & Entropy Panel */}
      <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Strength &amp; Entropy
            </span>
            <div className="mt-0.5 flex items-baseline gap-2.5">
              <span className="text-xl font-bold text-zinc-950 dark:text-zinc-50">
                {strength.rating}
              </span>
              <span className="font-mono text-xs text-zinc-500">
                {strength.entropyBits} bits · Est. offline crack time: {strength.crackEstimate}
              </span>
            </div>
          </div>
          <span className="text-xs font-medium text-zinc-500">
            Length: {activeSample.length} chars
          </span>
        </div>

        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
          <div
            className={`h-full rounded-full transition-all ${strengthBarColor}`}
            style={{ width: `${Math.min(100, Math.round((strength.entropyBits / 110) * 100))}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {[
            { label: "12+ chars", ok: strength.checks.lengthOk },
            { label: "Uppercase", ok: strength.checks.hasUpper },
            { label: "Lowercase", ok: strength.checks.hasLower },
            { label: "Numbers", ok: strength.checks.hasDigit },
            { label: "Symbols", ok: strength.checks.hasSymbol },
          ].map((item) => (
            <span
              key={item.label}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-medium ${
                item.ok
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300"
                  : "border-zinc-200 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
              }`}
            >
              {item.ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
              {item.label}
            </span>
          ))}
        </div>
      </div>

      {/* Controls */}
      {mode === "password" && (
        <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <span>Password Length</span>
              <span className="font-mono text-sm text-zinc-950 dark:text-zinc-50">
                {length} chars
              </span>
            </div>
            <input
              type="range"
              min={6}
              max={64}
              value={length}
              onChange={(e) => {
                const nextLen = Number(e.target.value);
                setLength(nextLen);
                setGeneratedList([
                  generateSecurePassword({
                    length: nextLen,
                    uppercase,
                    lowercase,
                    digits,
                    symbols,
                    excludeAmbiguous,
                  }),
                ]);
              }}
              className="w-full accent-blue-600"
            />
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {[
              { label: "Uppercase (A-Z)", checked: uppercase, set: setUppercase },
              { label: "Lowercase (a-z)", checked: lowercase, set: setLowercase },
              { label: "Numbers (0-9)", checked: digits, set: setDigits },
              { label: "Symbols (!@#$%)", checked: symbols, set: setSymbols },
              {
                label: "Exclude Ambiguous (0, O, 1, l)",
                checked: excludeAmbiguous,
                set: setExcludeAmbiguous,
              },
            ].map((opt) => (
              <label
                key={opt.label}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 font-medium text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-200"
              >
                <input
                  type="checkbox"
                  checked={opt.checked}
                  onChange={(e) => opt.set(e.target.checked)}
                  className="h-4 w-4 rounded accent-blue-600"
                />
                {opt.label}
              </label>
            ))}
          </div>
        </div>
      )}

      {mode === "passphrase" && (
        <div className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-950">
          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <span>Word Count</span>
              <span className="font-mono">{wordCount} words</span>
            </div>
            <input
              type="range"
              min={3}
              max={10}
              value={wordCount}
              onChange={(e) => {
                const wc = Number(e.target.value);
                setWordCount(wc);
                setGeneratedList([
                  generatePassphrase({ wordCount: wc, separator, capitalize, appendNumber }),
                ]);
              }}
              className="w-full accent-blue-600"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Word Separator
            </label>
            <select
              value={separator}
              onChange={(e) => {
                const sep = e.target.value;
                setSeparator(sep);
                setGeneratedList([
                  generatePassphrase({ wordCount, separator: sep, capitalize, appendNumber }),
                ]);
              }}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="-">Hyphen (-)</option>
              <option value="_">Underscore (_)</option>
              <option value=".">Period (.)</option>
              <option value=" ">Space ( )</option>
            </select>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-200">
            <input
              type="checkbox"
              checked={capitalize}
              onChange={(e) => setCapitalize(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Capitalize Each Word
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-200">
            <input
              type="checkbox"
              checked={appendNumber}
              onChange={(e) => setAppendNumber(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Append 2-Digit Number
          </label>
        </div>
      )}
    </div>
  );
}

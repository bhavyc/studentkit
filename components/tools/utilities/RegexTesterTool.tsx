"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Code2,
  Download,
  HelpCircle,
  Replace,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import { downloadBlob } from "@/lib/pdf-utils";
import {
  buildCodeSnippet,
  evaluateRegex,
  normalizeFlags,
  REGEX_CHEAT_SHEET,
  REGEX_PRESETS,
} from "@/lib/regex-utils";

type ResultTab = "matches" | "replace" | "code" | "cheatsheet";

const FLAG_INFO = [
  { flag: "g", label: "Global", hint: "Find all matches instead of stopping after the first" },
  { flag: "i", label: "Case Insensitive", hint: "Match both uppercase and lowercase letters" },
  { flag: "m", label: "Multiline", hint: "Make ^ and $ match start/end of every line" },
  { flag: "s", label: "DotAll", hint: "Allow dot (.) to match newline characters" },
  { flag: "u", label: "Unicode", hint: "Enable full Unicode matching and surrogate pairs" },
] as const;

const HIGHLIGHT_STYLES = [
  "bg-blue-200/80 text-blue-950 ring-1 ring-blue-400/50 dark:bg-blue-500/35 dark:text-blue-100",
  "bg-emerald-200/80 text-emerald-950 ring-1 ring-emerald-400/50 dark:bg-emerald-500/35 dark:text-emerald-100",
  "bg-amber-200/80 text-amber-950 ring-1 ring-amber-400/50 dark:bg-amber-500/35 dark:text-amber-100",
  "bg-violet-200/80 text-violet-950 ring-1 ring-violet-400/50 dark:bg-violet-500/35 dark:text-violet-100",
];

const DEFAULT_PRESET = REGEX_PRESETS[0];

export function RegexTesterTool() {
  const [pattern, setPattern] = useState(DEFAULT_PRESET.pattern);
  const [flags, setFlags] = useState(DEFAULT_PRESET.flags);
  const [testText, setTestText] = useState(DEFAULT_PRESET.sampleText);
  const [replacement, setReplacement] = useState(DEFAULT_PRESET.replacement);
  const [activeTab, setActiveTab] = useState<ResultTab>("matches");
  const [codeLang, setCodeLang] = useState<"javascript" | "python">("javascript");

  const result = useMemo(
    () => evaluateRegex(pattern, flags, testText, replacement),
    [pattern, flags, testText, replacement]
  );

  const codeSnippet = useMemo(
    () => buildCodeSnippet(pattern, flags, codeLang),
    [pattern, flags, codeLang]
  );

  const matchesPlain = useMemo(
    () => result.matches.map((m) => m.fullMatch).join("\n"),
    [result.matches]
  );

  function toggleFlag(flagChar: string) {
    setFlags((prev) => {
      const has = prev.includes(flagChar);
      const raw = has ? prev.replace(flagChar, "") : prev + flagChar;
      return normalizeFlags(raw);
    });
  }

  function applyPreset(presetId: string) {
    const preset = REGEX_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setPattern(preset.pattern);
    setFlags(preset.flags);
    setReplacement(preset.replacement);
    setTestText(preset.sampleText);
  }

  function handleReset() {
    setPattern("");
    setFlags("g");
    setTestText("");
    setReplacement("");
  }

  return (
    <div className="space-y-6">
      {/* Live Stats Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
          <div className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            {result.matches.length}
            {result.truncated ? "+" : ""}
          </div>
          <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Total Matches
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
          <div className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            {result.uniqueValues.length}
          </div>
          <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Unique Matches
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
          <div className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            {result.matches[0]?.groups.length ?? 0}
          </div>
          <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Capture Groups
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
          <div className="flex items-center gap-1.5 text-sm font-bold text-zinc-950 dark:text-zinc-50">
            {result.valid ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Valid Regex
              </>
            ) : (
              <>
                <AlertCircle className="h-4 w-4 text-rose-500" />
                Syntax Error
              </>
            )}
          </div>
          <div className="mt-1 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
            Flags: /{flags || "none"}
          </div>
        </div>
      </div>

      {/* Quick Presets & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-zinc-500">
            <Sparkles className="h-3.5 w-3.5" />
            Presets:
          </span>
          {REGEX_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <CopyButton text={matchesPlain} label="Copy Matches" />
          <button
            type="button"
            disabled={result.matches.length === 0}
            onClick={() =>
              downloadBlob(
                new Blob([JSON.stringify(result.matches, null, 2)], {
                  type: "application/json;charset=utf-8",
                }),
                "regex-matches.json"
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Regex Pattern Input & Flag Selector */}
      <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="regex-pattern-input"
            className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
          >
            Regular Expression Pattern
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            {FLAG_INFO.map((item) => {
              const active = flags.includes(item.flag);
              return (
                <button
                  key={item.flag}
                  type="button"
                  title={`${item.label}: ${item.hint}`}
                  onClick={() => toggleFlag(item.flag)}
                  className={`rounded-md border px-2 py-0.5 font-mono text-xs font-bold transition-colors ${
                    active
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  }`}
                >
                  {item.flag} · {item.label.split(" ")[0]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 focus-within:border-blue-500 dark:border-zinc-700 dark:bg-zinc-900">
          <span className="select-none font-mono text-base font-bold text-zinc-400">/</span>
          <input
            id="regex-pattern-input"
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            spellCheck={false}
            placeholder="Enter regex pattern, e.g. \b\w+@\w+\.\w+\b"
            className="h-11 w-full bg-transparent px-2 font-mono text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-50"
          />
          <span className="select-none font-mono text-sm font-bold text-blue-600 dark:text-blue-400">
            /{flags}
          </span>
        </div>

        {!result.valid && result.error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{result.error}</span>
          </div>
        )}
      </div>

      {/* Side-by-Side Test Input & Live Highlighted Matches */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="regex-test-text"
              className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
            >
              Test String
            </label>
            <span className="text-[11px] text-zinc-500">
              {testText.length} chars · {testText ? testText.split(/\r?\n/).length : 0} lines
            </span>
          </div>
          <textarea
            id="regex-test-text"
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            rows={10}
            spellCheck={false}
            placeholder="Paste sample text, logs, CSV rows, or HTML here..."
            className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-zinc-950 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
              Highlighted Matches Preview
            </span>
            {result.truncated && (
              <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                Showing first 1,000 matches
              </span>
            )}
          </div>
          <div className="min-h-[15.5rem] max-h-[24rem] overflow-auto whitespace-pre-wrap break-words rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 font-mono text-xs leading-relaxed text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-200">
            {testText.length === 0 ? (
              <span className="text-zinc-400">Enter test text on the left to inspect matches.</span>
            ) : (
              result.segments.map((seg, idx) => {
                if (!seg.matched || seg.matchNumber === null) {
                  return <span key={idx}>{seg.text}</span>;
                }
                const colorClass =
                  HIGHLIGHT_STYLES[(seg.matchNumber - 1) % HIGHLIGHT_STYLES.length];
                return (
                  <mark
                    key={idx}
                    title={`Match #${seg.matchNumber}`}
                    className={`rounded px-0.5 font-semibold ${colorClass}`}
                  >
                    {seg.text}
                  </mark>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Bottom Interactive Inspection Tabs */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-50/80 px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="inline-flex flex-wrap gap-1">
            {(
              [
                { id: "matches", label: `Matches & Groups (${result.matches.length})` },
                { id: "replace", label: "Find & Replace", icon: Replace },
                { id: "code", label: "Code Snippet", icon: Code2 },
                { id: "cheatsheet", label: "Cheat Sheet", icon: HelpCircle },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4">
          {activeTab === "matches" && (
            <div>
              {result.matches.length === 0 ? (
                <div className="py-6 text-center text-xs text-zinc-500">
                  No matches found for the current pattern and flags.
                </div>
              ) : (
                <div className="max-h-80 overflow-auto divide-y divide-zinc-100 dark:divide-zinc-900">
                  {result.matches.map((m) => (
                    <div
                      key={`${m.matchNumber}-${m.index}`}
                      className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                            #{m.matchNumber}
                          </span>
                          <code className="rounded bg-blue-50 px-2 py-0.5 font-mono text-xs font-semibold text-blue-900 dark:bg-blue-950/60 dark:text-blue-200">
                            {m.fullMatch || '"" (empty match)'}
                          </code>
                          <span className="font-mono text-[11px] text-zinc-500">
                            index {m.index}–{m.end}
                          </span>
                        </div>
                        {m.groups.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pl-1">
                            {m.groups.map((grp, gIdx) => (
                              <span
                                key={gIdx}
                                className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                              >
                                ${gIdx + 1}: {grp || '""'}
                              </span>
                            ))}
                            {m.namedGroups &&
                              Object.entries(m.namedGroups).map(([name, val]) => (
                                <span
                                  key={name}
                                  className="rounded border border-emerald-200 bg-emerald-50/70 px-2 py-0.5 font-mono text-[11px] text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                                >
                                  {name}: {val ?? '""'}
                                </span>
                              ))}
                          </div>
                        )}
                      </div>
                      <CopyButton text={m.fullMatch} label="Copy" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "replace" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="regex-replace-input"
                  className="text-xs font-semibold text-zinc-600 dark:text-zinc-400"
                >
                  Replacement Pattern (supports $&amp;, $1, $2, $&lt;name&gt;)
                </label>
                <CopyButton text={result.replacedText} label="Copy Output" />
              </div>
              <input
                id="regex-replace-input"
                type="text"
                value={replacement}
                onChange={(e) => setReplacement(e.target.value)}
                spellCheck={false}
                placeholder="e.g. [$1](https://$1)"
                className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 font-mono text-xs text-zinc-950 focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
              />
              <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 font-mono text-xs leading-relaxed text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-200">
                {result.replacedText}
              </pre>
            </div>
          )}

          {activeTab === "code" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
                  {(["javascript", "python"] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setCodeLang(lang)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize ${
                        codeLang === lang
                          ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50"
                          : "text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
                <CopyButton text={codeSnippet} label="Copy Snippet" />
              </div>
              <pre className="overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 font-mono text-xs leading-relaxed text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-200">
                {codeSnippet}
              </pre>
            </div>
          )}

          {activeTab === "cheatsheet" && (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {REGEX_CHEAT_SHEET.map((item) => (
                <button
                  key={item.token}
                  type="button"
                  onClick={() => setPattern((prev) => prev + item.token)}
                  className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-left transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:bg-zinc-800"
                >
                  <code className="rounded bg-white px-2 py-0.5 font-mono text-xs font-bold text-blue-700 dark:bg-zinc-950 dark:text-blue-300">
                    {item.token}
                  </code>
                  <span className="flex-1 text-xs text-zinc-600 dark:text-zinc-300">
                    {item.desc}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

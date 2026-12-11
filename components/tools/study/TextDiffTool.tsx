"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  CheckCircle2,
  Download,
  FileCode2,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import {
  buildUnifiedPatch,
  computeInlineDiff,
  computeTextDiff,
  type DiffSegment,
} from "@/lib/diff-utils";
import { downloadBlob } from "@/lib/pdf-utils";

type ViewMode = "split" | "unified" | "prose";

const MAX_TEXT_FILE_BYTES = 5 * 1024 * 1024; // 5 MB safety limit for responsive client diffing

const SAMPLE_ESSAY_ORIGINAL = `Title: Why Local-First Tools Matter in 2026

Modern web apps often force students and teams to upload private drafts to remote servers before they can run simple checks. That slows down workflows and creates unnecessary privacy risks.

When tools execute directly inside the browser:
- Files never leave the user's device.
- Editing stays instant even on slow campus Wi-Fi.
- Teams avoid paywalls and account fatigue.

In conclusion, client-side architecture is both faster and safer for everyday productivity.`;

const SAMPLE_ESSAY_MODIFIED = `Title: Why Local-First Browser Tools Matter in 2026

Modern web apps frequently force students, creators, and teams to upload private drafts to cloud servers just to run basic checks. That slows down daily workflows and introduces avoidable privacy risks.

When utilities run 100% locally inside the browser:
- Files never leave the user's device.
- Editing and formatting stay instant even offline or on slow Wi-Fi.
- Everyone avoids paywalls, ads, and signup fatigue.
- Results can be exported cleanly in one click.

In summary, local-first architecture is faster, leaner, and safer for everyday work.`;

const SAMPLE_CODE_ORIGINAL = `export function calculateAttendance(attended: number, total: number) {
  if (total <= 0) return 0;
  const pct = (attended / total) * 100;
  return Math.round(pct);
}`;

const SAMPLE_CODE_MODIFIED = `export function calculateAttendance(attended: number, total: number): number {
  if (total <= 0 || attended < 0) return 0;
  const clamped = Math.min(attended, total);
  const pct = (clamped / total) * 100;
  return Number(pct.toFixed(2));
}`;

function renderSegments(segments: DiffSegment[], mode: "old" | "new") {
  return segments.map((seg, idx) => {
    if (seg.type === "delete" && mode === "old") {
      return (
        <span
          key={idx}
          className="rounded bg-rose-200/80 px-0.5 text-rose-950 dark:bg-rose-500/35 dark:text-rose-100"
        >
          {seg.value}
        </span>
      );
    }
    if (seg.type === "insert" && mode === "new") {
      return (
        <span
          key={idx}
          className="rounded bg-emerald-200/80 px-0.5 text-emerald-950 dark:bg-emerald-500/35 dark:text-emerald-100"
        >
          {seg.value}
        </span>
      );
    }
    return <span key={idx}>{seg.value}</span>;
  });
}

export function TextDiffTool() {
  const [original, setOriginal] = useState(SAMPLE_ESSAY_ORIGINAL);
  const [modified, setModified] = useState(SAMPLE_ESSAY_MODIFIED);
  const [originalName, setOriginalName] = useState("original.txt");
  const [modifiedName, setModifiedName] = useState("modified.txt");
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [changesOnly, setChangesOnly] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const leftFileInputRef = useRef<HTMLInputElement | null>(null);
  const rightFileInputRef = useRef<HTMLInputElement | null>(null);

  const summary = useMemo(
    () =>
      computeTextDiff(original, modified, {
        ignoreCase,
        ignoreWhitespace,
      }),
    [original, modified, ignoreCase, ignoreWhitespace]
  );

  const proseSegments = useMemo(() => {
    if (viewMode !== "prose") return [];
    const inline = computeInlineDiff(original, modified, {
      ignoreCase,
      ignoreWhitespace,
    });
    // Reconstruct sequential inline stream by running token-level ops via computeInlineDiff's helper
    // Actually compute a unified prose token sequence cleanly from line diffs
    const combined: DiffSegment[] = [];
    for (let i = 0; i < summary.rows.length; i++) {
      const row = summary.rows[i];
      const suffix = i < summary.rows.length - 1 ? "\n" : "";
      if (row.type === "equal") {
        combined.push({ type: "equal", value: (row.newText ?? "") + suffix });
      } else if (row.type === "delete") {
        combined.push({ type: "delete", value: (row.oldText ?? "") + suffix });
      } else if (row.type === "insert") {
        combined.push({ type: "insert", value: (row.newText ?? "") + suffix });
      } else if (row.type === "replace") {
        const lineInline = computeInlineDiff(row.oldText ?? "", row.newText ?? "", {
          ignoreCase,
          ignoreWhitespace,
        });
        let oi = 0;
        let ni = 0;
        const oSegs = lineInline.oldSegments;
        const nSegs = lineInline.newSegments;
        while (oi < oSegs.length || ni < nSegs.length) {
          if (oi < oSegs.length && oSegs[oi].type === "delete") {
            combined.push(oSegs[oi]);
            oi++;
          } else if (ni < nSegs.length && nSegs[ni].type === "insert") {
            combined.push(nSegs[ni]);
            ni++;
          } else if (oi < oSegs.length && ni < nSegs.length) {
            combined.push({ type: "equal", value: nSegs[ni].value });
            oi++;
            ni++;
          } else if (oi < oSegs.length) {
            combined.push(oSegs[oi]);
            oi++;
          } else if (ni < nSegs.length) {
            combined.push(nSegs[ni]);
            ni++;
          }
        }
        if (suffix) combined.push({ type: "equal", value: suffix });
      }
    }
    void inline;
    return combined;
  }, [viewMode, original, modified, ignoreCase, ignoreWhitespace, summary.rows]);

  const visibleRows = useMemo(() => {
    if (!changesOnly) return summary.rows;
    return summary.rows.filter((row) => row.type !== "equal");
  }, [summary.rows, changesOnly]);

  const patchText = useMemo(
    () => buildUnifiedPatch(summary.rows, originalName, modifiedName),
    [summary.rows, originalName, modifiedName]
  );

  const hasInput = original.length > 0 || modified.length > 0;

  async function handleFileUpload(
    side: "original" | "modified",
    file: File | undefined
  ) {
    if (!file) return;
    setFileError(null);
    if (file.size > MAX_TEXT_FILE_BYTES) {
      setFileError(
        `"${file.name}" is larger than 5 MB. Please upload a plain text or code file under 5 MB.`
      );
      return;
    }
    try {
      const content = await file.text();
      if (side === "original") {
        setOriginal(content);
        setOriginalName(file.name);
      } else {
        setModified(content);
        setModifiedName(file.name);
      }
    } catch {
      setFileError(`Could not read "${file.name}". Please upload a UTF-8 text file.`);
    }
  }

  function handleSwap() {
    setOriginal(modified);
    setModified(original);
    setOriginalName(modifiedName);
    setModifiedName(originalName);
  }

  function handleReset() {
    setOriginal("");
    setModified("");
    setOriginalName("original.txt");
    setModifiedName("modified.txt");
    setFileError(null);
  }

  return (
    <div className="space-y-6">
      {/* Live Comparison Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
          <div className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            {summary.similarityPercent}%
          </div>
          <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Similarity
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <div className="text-2xl font-bold tracking-tight text-emerald-700 dark:text-emerald-300">
            +{summary.addedLines}
          </div>
          <div className="mt-0.5 text-xs text-emerald-700/80 dark:text-emerald-300/80">
            Added Lines
          </div>
        </div>
        <div className="rounded-xl border border-rose-200/80 bg-rose-50/60 p-3.5 dark:border-rose-900/60 dark:bg-rose-950/30">
          <div className="text-2xl font-bold tracking-tight text-rose-700 dark:text-rose-300">
            -{summary.removedLines}
          </div>
          <div className="mt-0.5 text-xs text-rose-700/80 dark:text-rose-300/80">
            Removed Lines
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
          <div className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            +{summary.addedWords} / -{summary.removedWords}
          </div>
          <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Words Added / Removed
          </div>
        </div>
      </div>

      {/* Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setOriginal(SAMPLE_ESSAY_ORIGINAL);
              setModified(SAMPLE_ESSAY_MODIFIED);
              setOriginalName("draft-v1.txt");
              setModifiedName("draft-v2.txt");
              setFileError(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Essay Sample
          </button>
          <button
            type="button"
            onClick={() => {
              setOriginal(SAMPLE_CODE_ORIGINAL);
              setModified(SAMPLE_CODE_MODIFIED);
              setOriginalName("attendance-old.ts");
              setModifiedName("attendance-new.ts");
              setFileError(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <FileCode2 className="h-3.5 w-3.5" />
            Code Sample
          </button>
          <button
            type="button"
            onClick={handleSwap}
            disabled={!hasInput}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Swap Sides
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CopyButton text={patchText} label="Copy .diff" />
          <button
            type="button"
            disabled={!hasInput}
            onClick={() =>
              downloadBlob(
                new Blob([patchText], { type: "text/plain;charset=utf-8" }),
                "comparison.diff"
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export .diff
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

      {/* Filter & View Mode Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900">
          {(
            [
              { id: "split", label: "Side-by-Side" },
              { id: "unified", label: "Unified" },
              { id: "prose", label: "Inline Prose" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewMode(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === tab.id
                  ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-700 dark:text-zinc-300">
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={ignoreWhitespace}
              onChange={(e) => setIgnoreWhitespace(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-zinc-300 accent-blue-600"
            />
            Ignore extra spaces
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={ignoreCase}
              onChange={(e) => setIgnoreCase(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-zinc-300 accent-blue-600"
            />
            Ignore case
          </label>
          {viewMode !== "prose" && (
            <label className="inline-flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={changesOnly}
                onChange={(e) => setChangesOnly(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-zinc-300 accent-blue-600"
              />
              Show changes only
            </label>
          )}
        </div>
      </div>

      {fileError && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {fileError}
        </div>
      )}

      {/* Dual Text Inputs */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="diff-original"
              className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
            >
              Original Text ({originalName})
            </label>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-zinc-500">
                {original ? original.split(/\r?\n/).length : 0} lines · {original.length} chars
              </span>
              <input
                ref={leftFileInputRef}
                type="file"
                accept=".txt,.md,.csv,.json,.js,.ts,.tsx,.jsx,.py,.html,.css,.xml,.yaml,.yml,.sql,.log"
                className="hidden"
                onChange={(e) => {
                  void handleFileUpload("original", e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => leftFileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Upload className="h-3 w-3" />
                Load File
              </button>
            </div>
          </div>
          <textarea
            id="diff-original"
            value={original}
            onChange={(e) => setOriginal(e.target.value)}
            rows={10}
            spellCheck={false}
            placeholder="Paste original draft, text, JSON, or source code..."
            className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-zinc-950 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="diff-modified"
              className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
            >
              Modified Text ({modifiedName})
            </label>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-zinc-500">
                {modified ? modified.split(/\r?\n/).length : 0} lines · {modified.length} chars
              </span>
              <input
                ref={rightFileInputRef}
                type="file"
                accept=".txt,.md,.csv,.json,.js,.ts,.tsx,.jsx,.py,.html,.css,.xml,.yaml,.yml,.sql,.log"
                className="hidden"
                onChange={(e) => {
                  void handleFileUpload("modified", e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => rightFileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Upload className="h-3 w-3" />
                Load File
              </button>
            </div>
          </div>
          <textarea
            id="diff-modified"
            value={modified}
            onChange={(e) => setModified(e.target.value)}
            rows={10}
            spellCheck={false}
            placeholder="Paste updated draft, text, JSON, or edited code..."
            className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-zinc-950 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>
      </div>

      {/* Live Diff Output */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-50/90 px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            Comparison Result
          </div>
          {summary.isIdentical ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {hasInput ? "Identical — No differences found" : "Empty inputs"}
            </span>
          ) : (
            <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
              {summary.unchangedLines} unchanged · {summary.modifiedRows} modified line pairs ·{" "}
              {summary.addedLines} added · {summary.removedLines} removed
            </span>
          )}
        </div>

        {!hasInput ? (
          <div className="p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
            Paste text or upload two files above to compare line-by-line and word-by-word differences locally.
          </div>
        ) : viewMode === "prose" ? (
          <div className="whitespace-pre-wrap p-5 text-sm leading-7 text-zinc-800 dark:text-zinc-200">
            {proseSegments.map((seg, i) => {
              if (seg.type === "delete") {
                return (
                  <del
                    key={i}
                    className="rounded bg-rose-100 px-0.5 text-rose-900 line-through decoration-rose-500/70 dark:bg-rose-950/70 dark:text-rose-200"
                  >
                    {seg.value}
                  </del>
                );
              }
              if (seg.type === "insert") {
                return (
                  <ins
                    key={i}
                    className="rounded bg-emerald-100 px-0.5 font-medium text-emerald-900 no-underline dark:bg-emerald-950/70 dark:text-emerald-200"
                  >
                    {seg.value}
                  </ins>
                );
              }
              return <span key={i}>{seg.value}</span>;
            })}
          </div>
        ) : visibleRows.length === 0 ? (
          <div className="p-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
            No changed lines to display under the current filter settings.
          </div>
        ) : viewMode === "unified" ? (
          <div className="max-h-[34rem] overflow-auto font-mono text-xs">
            <table className="w-full border-collapse">
              <tbody>
                {visibleRows.flatMap((row, rowIndex) => {
                  if (row.type === "equal") {
                    return (
                      <tr
                        key={`eq-${rowIndex}`}
                        className="border-b border-zinc-100/80 dark:border-zinc-900"
                      >
                        <td className="w-10 select-none bg-zinc-50 px-2 py-1 text-right text-[11px] text-zinc-400 dark:bg-zinc-900/50">
                          {row.oldLineNumber}
                        </td>
                        <td className="w-10 select-none bg-zinc-50 px-2 py-1 text-right text-[11px] text-zinc-400 dark:bg-zinc-900/50">
                          {row.newLineNumber}
                        </td>
                        <td className="w-6 select-none px-1.5 py-1 text-center text-zinc-400">
                          &nbsp;
                        </td>
                        <td className="whitespace-pre-wrap break-words px-3 py-1 text-zinc-800 dark:text-zinc-200">
                          {row.newText || "\u00A0"}
                        </td>
                      </tr>
                    );
                  }

                  const outRows = [];
                  if (row.type === "delete" || row.type === "replace") {
                    outRows.push(
                      <tr
                        key={`del-${rowIndex}`}
                        className="border-b border-rose-100 bg-rose-50/70 dark:border-rose-950/50 dark:bg-rose-950/30"
                      >
                        <td className="w-10 select-none bg-rose-100/60 px-2 py-1 text-right text-[11px] text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                          {row.oldLineNumber}
                        </td>
                        <td className="w-10 select-none bg-rose-100/60 px-2 py-1 text-right text-[11px] text-rose-400 dark:bg-rose-950/50">
                          &nbsp;
                        </td>
                        <td className="w-6 select-none px-1.5 py-1 text-center font-bold text-rose-600 dark:text-rose-400">
                          -
                        </td>
                        <td className="whitespace-pre-wrap break-words px-3 py-1 text-rose-950 dark:text-rose-100">
                          {row.oldSegments
                            ? renderSegments(row.oldSegments, "old")
                            : row.oldText || "\u00A0"}
                        </td>
                      </tr>
                    );
                  }
                  if (row.type === "insert" || row.type === "replace") {
                    outRows.push(
                      <tr
                        key={`ins-${rowIndex}`}
                        className="border-b border-emerald-100 bg-emerald-50/70 dark:border-emerald-950/50 dark:bg-emerald-950/30"
                      >
                        <td className="w-10 select-none bg-emerald-100/60 px-2 py-1 text-right text-[11px] text-emerald-400 dark:bg-emerald-950/50">
                          &nbsp;
                        </td>
                        <td className="w-10 select-none bg-emerald-100/60 px-2 py-1 text-right text-[11px] text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                          {row.newLineNumber}
                        </td>
                        <td className="w-6 select-none px-1.5 py-1 text-center font-bold text-emerald-600 dark:text-emerald-400">
                          +
                        </td>
                        <td className="whitespace-pre-wrap break-words px-3 py-1 text-emerald-950 dark:text-emerald-100">
                          {row.newSegments
                            ? renderSegments(row.newSegments, "new")
                            : row.newText || "\u00A0"}
                        </td>
                      </tr>
                    );
                  }
                  return outRows;
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="max-h-[34rem] overflow-auto font-mono text-xs">
            <div className="min-w-[640px] divide-y divide-zinc-100 dark:divide-zinc-900">
              {visibleRows.map((row, rowIndex) => {
                const hasOld = row.oldText !== null;
                const hasNew = row.newText !== null;
                const oldBg =
                  row.type === "delete" || row.type === "replace"
                    ? "bg-rose-50/75 dark:bg-rose-950/30"
                    : "bg-white dark:bg-zinc-950";
                const newBg =
                  row.type === "insert" || row.type === "replace"
                    ? "bg-emerald-50/75 dark:bg-emerald-950/30"
                    : "bg-white dark:bg-zinc-950";

                return (
                  <div key={rowIndex} className="grid grid-cols-2 divide-x divide-zinc-200 dark:divide-zinc-800">
                    <div className={`flex min-w-0 ${hasOld ? oldBg : "bg-zinc-50/70 dark:bg-zinc-900/40"}`}>
                      <span className="w-10 shrink-0 select-none border-r border-zinc-200/70 px-2 py-1 text-right text-[11px] text-zinc-400 dark:border-zinc-800/70">
                        {row.oldLineNumber ?? ""}
                      </span>
                      <span className="w-5 shrink-0 select-none px-1 py-1 text-center font-bold text-rose-600 dark:text-rose-400">
                        {row.type === "delete" || row.type === "replace" ? "-" : ""}
                      </span>
                      <div className="min-w-0 flex-1 whitespace-pre-wrap break-words px-2.5 py-1 text-zinc-800 dark:text-zinc-200">
                        {hasOld
                          ? row.oldSegments
                            ? renderSegments(row.oldSegments, "old")
                            : row.oldText || "\u00A0"
                          : ""}
                      </div>
                    </div>

                    <div className={`flex min-w-0 ${hasNew ? newBg : "bg-zinc-50/70 dark:bg-zinc-900/40"}`}>
                      <span className="w-10 shrink-0 select-none border-r border-zinc-200/70 px-2 py-1 text-right text-[11px] text-zinc-400 dark:border-zinc-800/70">
                        {row.newLineNumber ?? ""}
                      </span>
                      <span className="w-5 shrink-0 select-none px-1 py-1 text-center font-bold text-emerald-600 dark:text-emerald-400">
                        {row.type === "insert" || row.type === "replace" ? "+" : ""}
                      </span>
                      <div className="min-w-0 flex-1 whitespace-pre-wrap break-words px-2.5 py-1 text-zinc-800 dark:text-zinc-200">
                        {hasNew
                          ? row.newSegments
                            ? renderSegments(row.newSegments, "new")
                            : row.newText || "\u00A0"
                          : ""}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

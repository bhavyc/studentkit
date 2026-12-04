"use client";

import { useMemo, useState } from "react";
import { Download, RotateCcw, Sparkles } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import { downloadBlob } from "@/lib/pdf-utils";

const SAMPLE_RAW_NOTES = `•   photosynthesis converts light energy
into chemical energy in plants.
*   two main stages: light-dependent reactions
and Calvin cycle.
•   photosynthesis converts light energy
into chemical energy in plants.


key takeaway: chlorophyll absorbs red and blue wavelengths.   `;

export function NotesFormatterTool() {
  const [raw, setRaw] = useState("");
  const [unwrapPdfLines, setUnwrapPdfLines] = useState(true);
  const [normalizeBullets, setNormalizeBullets] = useState(true);
  const [removeDuplicates, setRemoveDuplicates] = useState(true);
  const [collapseBlankLines, setCollapseBlankLines] = useState(true);
  const [capitalizeSentences, setCapitalizeSentences] = useState(true);

  const formatted = useMemo(() => {
    if (!raw.trim()) return "";
    let lines = raw.replace(/\r\n/g, "\n").split("\n").map((l) => l.trimEnd());

    if (normalizeBullets) {
      lines = lines.map((line) =>
        line.replace(/^\s*(?:[•●◦▪▫▸►*]|\u2022|-)\s+/, "- ")
      );
    }

    if (unwrapPdfLines) {
      const merged: string[] = [];
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) {
          merged.push("");
          continue;
        }
        const prev = merged[merged.length - 1];
        const isBullet = /^(-|\d+\.)\s/.test(trimmed) || /^#+\s/.test(trimmed);
        const prevEndedSentence = prev ? /[.!?:]$/.test(prev) : true;
        if (prev && prev !== "" && !isBullet && !prevEndedSentence) {
          merged[merged.length - 1] = `${prev} ${trimmed}`;
        } else {
          merged.push(trimmed);
        }
      }
      lines = merged;
    } else {
      lines = lines.map((l) => l.trim());
    }

    // Collapse multiple internal spaces
    lines = lines.map((l) => l.replace(/[ \t]{2,}/g, " "));

    if (removeDuplicates) {
      const seen = new Set<string>();
      lines = lines.filter((line) => {
        if (!line) return true;
        const key = line.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }

    if (capitalizeSentences) {
      lines = lines.map((line) => {
        if (line.startsWith("- ")) {
          return "- " + line.slice(2).replace(/^[a-z]/, (c) => c.toUpperCase());
        }
        return line.replace(/^[a-z]/, (c) => c.toUpperCase());
      });
    }

    let text = lines.join("\n");
    if (collapseBlankLines) {
      text = text.replace(/\n{3,}/g, "\n\n");
    }
    return text.trim();
  }, [
    raw,
    unwrapPdfLines,
    normalizeBullets,
    removeDuplicates,
    collapseBlankLines,
    capitalizeSentences,
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="flex flex-wrap gap-4 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          {[
            {
              label: "Unwrap PDF Line Breaks",
              checked: unwrapPdfLines,
              set: setUnwrapPdfLines,
            },
            {
              label: "Normalize Bullets (- )",
              checked: normalizeBullets,
              set: setNormalizeBullets,
            },
            {
              label: "Remove Duplicate Lines",
              checked: removeDuplicates,
              set: setRemoveDuplicates,
            },
            {
              label: "Collapse Blank Lines",
              checked: collapseBlankLines,
              set: setCollapseBlankLines,
            },
            {
              label: "Capitalize Line Starts",
              checked: capitalizeSentences,
              set: setCapitalizeSentences,
            },
          ].map((opt) => (
            <label key={opt.label} className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={opt.checked}
                onChange={(e) => opt.set(e.target.checked)}
                className="rounded accent-blue-600"
              />
              {opt.label}
            </label>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRaw(SAMPLE_RAW_NOTES)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Sample Notes
          </button>
          <button
            type="button"
            onClick={() => setRaw("")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Raw Copied Notes
          </label>
          <textarea
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            rows={13}
            placeholder="Paste messy notes copied from slides, PDFs, or lectures..."
            className="w-full rounded-xl border border-zinc-200 bg-white p-4 text-sm leading-relaxed dark:border-zinc-800 dark:bg-zinc-950"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Formatted Output
            </label>
            <div className="flex items-center gap-2">
              <CopyButton text={formatted} label="Copy Formatted" />
              <button
                type="button"
                disabled={!formatted}
                onClick={() =>
                  downloadBlob(
                    new Blob([formatted], { type: "text/markdown;charset=utf-8" }),
                    "formatted-notes.md"
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <Download className="h-3.5 w-3.5" />
                .md
              </button>
            </div>
          </div>
          <textarea
            readOnly
            value={formatted}
            rows={13}
            placeholder="Clean formatted notes will appear here..."
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 text-sm leading-relaxed text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-100"
          />
        </div>
      </div>
    </div>
  );
}

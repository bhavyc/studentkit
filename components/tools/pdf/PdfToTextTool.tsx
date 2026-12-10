"use client";

import { useMemo, useState } from "react";
import { Download, FileText, Loader2, RotateCcw } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import { FileDropZone } from "@/components/tools/shared/FileDropZone";
import {
  downloadBlob,
  formatBytes,
  getPdfJs,
  loadPdfLibDocument,
  parsePageRanges,
  validatePdfFile,
} from "@/lib/pdf-utils";

interface ExtractedPage {
  pageNumber: number;
  text: string;
}

export function PdfToTextTool() {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);

  const [scope, setScope] = useState<"all" | "custom">("all");
  const [rangeInput, setRangeInput] = useState("1");
  const [includePageHeaders, setIncludePageHeaders] = useState(true);
  const [joinBrokenLines, setJoinBrokenLines] = useState(false);

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState("");
  const [pages, setPages] = useState<ExtractedPage[]>([]);
  const [viewMode, setViewMode] = useState<"combined" | "per-page">("combined");
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    setPages([]);
    const invalid = validatePdfFile(f);
    if (invalid) {
      setError(invalid);
      return;
    }
    try {
      const loaded = await loadPdfLibDocument(f);
      setFile(f);
      setBytes(loaded.bytes);
      setPageCount(loaded.pageCount);
      setRangeInput(`1-${Math.min(loaded.pageCount, 5)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load PDF.");
    }
  };

  const handleExtract = async () => {
    if (!bytes) return;
    setError(null);
    setPages([]);

    let targetPageNumbers: number[] = Array.from({ length: pageCount }, (_, i) => i + 1);
    if (scope === "custom") {
      const parsed = parsePageRanges(rangeInput, pageCount);
      if (parsed.error) {
        setError(parsed.error);
        return;
      }
      targetPageNumbers = parsed.indices.map((i) => i + 1);
    }

    setProcessing(true);
    setProgress("Loading PDF text layer...");

    try {
      const pdfjs = await getPdfJs();
      const loadingTask = pdfjs.getDocument({ data: bytes.slice() });
      const pdf = await loadingTask.promise;

      const extracted: ExtractedPage[] = [];
      for (let i = 0; i < targetPageNumbers.length; i++) {
        const pageNum = targetPageNumbers[i];
        setProgress(`Extracting page ${i + 1} of ${targetPageNumbers.length}...`);
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent();

        const lines: string[] = [];
        let currentLine = "";
        let lastY: number | null = null;

        for (const item of content.items) {
          if (!("str" in item)) continue;
          const str = item.str;
          const y = Array.isArray(item.transform) ? item.transform[5] : null;
          const hasEOL = "hasEOL" in item && Boolean(item.hasEOL);

          if (lastY !== null && y !== null && Math.abs(y - lastY) > 3.5) {
            if (currentLine.trim()) lines.push(currentLine.trimEnd());
            currentLine = str;
          } else {
            currentLine += currentLine && str && !currentLine.endsWith(" ") && !str.startsWith(" ")
              ? ` ${str}`
              : str;
          }

          if (hasEOL) {
            if (currentLine.trim()) lines.push(currentLine.trimEnd());
            currentLine = "";
            lastY = null;
          } else if (y !== null) {
            lastY = y;
          }
        }
        if (currentLine.trim()) lines.push(currentLine.trimEnd());

        let pageText = lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
        if (joinBrokenLines && pageText) {
          pageText = pageText
            .split("\n")
            .reduce<string[]>((acc, line) => {
              const t = line.trim();
              if (!t) {
                acc.push("");
                return acc;
              }
              const prev = acc[acc.length - 1];
              if (prev && prev !== "" && !/[.!?:]$/.test(prev)) {
                acc[acc.length - 1] = `${prev} ${t}`;
              } else {
                acc.push(t);
              }
              return acc;
            }, [])
            .join("\n");
        }

        extracted.push({ pageNumber: pageNum, text: pageText });
      }

      await loadingTask.destroy();
      setPages(extracted);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Text extraction failed.");
    } finally {
      setProcessing(false);
      setProgress("");
    }
  };

  const combinedText = useMemo(() => {
    return pages
      .map((p) => {
        const header = includePageHeaders ? `--- Page ${p.pageNumber} ---\n` : "";
        return `${header}${p.text || "[No selectable text on this page]"}`;
      })
      .join("\n\n")
      .trim();
  }, [pages, includePageHeaders]);

  const totalChars = pages.reduce((sum, p) => sum + p.text.length, 0);
  const totalWords = useMemo(() => {
    const clean = pages.map((p) => p.text).join(" ").trim();
    return clean ? clean.split(/\s+/).length : 0;
  }, [pages]);

  const handleReset = () => {
    setFile(null);
    setBytes(null);
    setPageCount(0);
    setPages([]);
    setError(null);
  };

  const baseName = file?.name.replace(/\.pdf$/i, "") || "extracted";

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropZone
          accept=".pdf,application/pdf"
          label="Drop a PDF file to extract selectable text"
          hint="Reads embedded text layers locally in your browser using PDF.js—no uploads."
          onFilesSelected={handleFile}
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-rose-500" />
              <div>
                <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  {file.name}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {pageCount} pages · {formatBytes(file.size)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Change File
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Pages to Extract
              </label>
              <select
                value={scope}
                onChange={(e) => setScope(e.target.value as "all" | "custom")}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="all">All {pageCount} pages</option>
                <option value="custom">Custom page range</option>
              </select>
            </div>

            {scope === "custom" && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Page numbers / ranges (e.g. 1-4, 7)
                </label>
                <input
                  type="text"
                  value={rangeInput}
                  onChange={(e) => setRangeInput(e.target.value)}
                  className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={includePageHeaders}
                onChange={(e) => setIncludePageHeaders(e.target.checked)}
                className="rounded accent-blue-600"
              />
              Include page headers (--- Page N ---)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={joinBrokenLines}
                onChange={(e) => setJoinBrokenLines(e.target.checked)}
                className="rounded accent-blue-600"
              />
              Unwrap broken mid-sentence lines
            </label>
          </div>

          <button
            type="button"
            onClick={handleExtract}
            disabled={processing}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" />}
            {processing ? progress || "Extracting..." : "Extract Text"}
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {pages.length > 0 && (
        <div className="space-y-4">
          {totalChars === 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
              No embedded digital text found on the selected pages. This PDF appears to be
              an image-only scan without a text layer.
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400">
              <span>
                <strong className="text-zinc-950 dark:text-zinc-50">{pages.length}</strong>{" "}
                pages
              </span>
              <span>·</span>
              <span>
                <strong className="text-zinc-950 dark:text-zinc-50">{totalWords}</strong>{" "}
                words
              </span>
              <span>·</span>
              <span>
                <strong className="text-zinc-950 dark:text-zinc-50">{totalChars}</strong>{" "}
                characters
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-800 dark:bg-zinc-950">
                <button
                  type="button"
                  onClick={() => setViewMode("combined")}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                    viewMode === "combined"
                      ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50"
                      : "text-zinc-500"
                  }`}
                >
                  Combined
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("per-page")}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                    viewMode === "per-page"
                      ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50"
                      : "text-zinc-500"
                  }`}
                >
                  Per Page
                </button>
              </div>

              <CopyButton text={combinedText} label="Copy All" />
              <button
                type="button"
                disabled={!combinedText}
                onClick={() =>
                  downloadBlob(
                    new Blob([combinedText], { type: "text/plain;charset=utf-8" }),
                    `${baseName}.txt`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" />
                Download .txt
              </button>
            </div>
          </div>

          {viewMode === "combined" ? (
            <textarea
              readOnly
              value={combinedText}
              rows={15}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 font-mono text-xs leading-relaxed text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          ) : (
            <div className="space-y-3">
              {pages.map((p) => (
                <div
                  key={p.pageNumber}
                  className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Page {p.pageNumber} ({p.text.length} chars)
                    </span>
                    <CopyButton text={p.text} label="Copy Page" />
                  </div>
                  <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
                    {p.text || "[No selectable text on this page]"}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

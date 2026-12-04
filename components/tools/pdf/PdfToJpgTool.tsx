"use client";

import { useState } from "react";
import { Archive, Download, FileText, Loader2, RotateCcw } from "lucide-react";
import { FileDropZone } from "@/components/tools/shared/FileDropZone";
import {
  downloadBlob,
  downloadEntriesAsZip,
  formatBytes,
  loadPdfLibDocument,
  parsePageRanges,
  renderPdfPagesToJpeg,
  validatePdfFile,
  type RenderedPage,
} from "@/lib/pdf-utils";

export function PdfToJpgTool() {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [scale, setScale] = useState(1.5);
  const [quality, setQuality] = useState(0.9);
  const [rangeScope, setRangeScope] = useState<"all" | "custom">("all");
  const [rangeInput, setRangeInput] = useState("1");
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState("");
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

  const handleConvert = async () => {
    if (!bytes) return;
    setError(null);
    setProcessing(true);
    setPages([]);

    try {
      let targetPages: number[] | undefined;
      if (rangeScope === "custom") {
        const parsed = parsePageRanges(rangeInput, pageCount);
        if (parsed.error) {
          setError(parsed.error);
          setProcessing(false);
          return;
        }
        targetPages = parsed.indices.map((i) => i + 1);
      }

      const rendered = await renderPdfPagesToJpeg(bytes, {
        scale,
        quality,
        pageNumbers: targetPages,
        onProgress: (cur, total) => setProgress(`Rendering page ${cur} of ${total}...`),
      });
      setPages(rendered);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to render PDF pages.");
    } finally {
      setProcessing(false);
      setProgress("");
    }
  };

  const handleReset = () => {
    setFile(null);
    setBytes(null);
    setPageCount(0);
    setPages([]);
    setError(null);
  };

  const baseName = file?.name.replace(/\.pdf$/i, "") || "page";

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropZone
          accept=".pdf,application/pdf"
          label="Drop a PDF file to convert pages to JPG"
          hint="Uses PDF.js locally in your browser—no file uploads."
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

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Resolution Scale
              </label>
              <select
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value={1}>1x (Standard)</option>
                <option value={1.5}>1.5x (Recommended)</option>
                <option value={2}>2x (High Resolution)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                JPEG Quality ({Math.round(quality * 100)}%)
              </label>
              <input
                type="range"
                min={0.5}
                max={1}
                step={0.05}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-2.5 w-full accent-blue-600"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Pages to Convert
              </label>
              <select
                value={rangeScope}
                onChange={(e) => setRangeScope(e.target.value as "all" | "custom")}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="all">All {pageCount} pages</option>
                <option value="custom">Custom range</option>
              </select>
            </div>
          </div>

          {rangeScope === "custom" && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Page numbers / ranges (e.g. 1-3, 5)
              </label>
              <input
                type="text"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                className="h-10 w-full max-w-md rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleConvert}
            disabled={processing}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" />}
            {processing ? progress || "Converting..." : "Convert to JPG"}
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Converted {pages.length} image{pages.length === 1 ? "" : "s"}
            </p>
            <button
              type="button"
              onClick={() =>
                downloadEntriesAsZip(
                  pages.map((p) => ({
                    name: `${baseName}-page-${p.pageNumber}.jpg`,
                    data: p.blob,
                  })),
                  `${baseName}-images.zip`
                )
              }
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-medium text-white hover:bg-emerald-700"
            >
              <Archive className="h-4 w-4" />
              Download All as ZIP
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pages.map((p) => (
              <div
                key={p.pageNumber}
                className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.dataUrl}
                  alt={`Page ${p.pageNumber}`}
                  className="h-52 w-full bg-white object-contain p-2"
                />
                <div className="flex items-center justify-between border-t border-zinc-200 px-3 py-2.5 dark:border-zinc-800">
                  <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Page {p.pageNumber} ({p.width}×{p.height})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      downloadBlob(p.blob, `${baseName}-page-${p.pageNumber}.jpg`)
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                  >
                    <Download className="h-3.5 w-3.5" />
                    JPG
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

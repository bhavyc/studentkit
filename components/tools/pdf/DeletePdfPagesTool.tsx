"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Download, FileText, Loader2, RotateCcw } from "lucide-react";
import { FileDropZone } from "@/components/tools/shared/FileDropZone";
import {
  downloadPdfBytes,
  formatBytes,
  loadPdfLibDocument,
  parsePageRanges,
  validatePdfFile,
} from "@/lib/pdf-utils";

export function DeletePdfPagesTool() {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [toDelete, setToDelete] = useState<number[]>([]);
  const [rangeInput, setRangeInput] = useState("");
  const [processing, setProcessing] = useState(false);
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null);
  const [remainingCount, setRemainingCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    setResultBytes(null);
    const invalid = validatePdfFile(f);
    if (invalid) {
      setError(invalid);
      return;
    }
    try {
      const loaded = await loadPdfLibDocument(f);
      if (loaded.pageCount < 2) {
        setError("This PDF only has 1 page; at least 2 pages are required to delete a page.");
        return;
      }
      setFile(f);
      setBytes(loaded.bytes);
      setPageCount(loaded.pageCount);
      setToDelete([]);
      setRangeInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load PDF.");
    }
  };

  const togglePage = (p: number) => {
    setResultBytes(null);
    setError(null);
    setToDelete((prev) => {
      const next = prev.includes(p)
        ? prev.filter((x) => x !== p)
        : [...prev, p].sort((a, b) => a - b);
      setRangeInput(next.join(", "));
      return next;
    });
  };

  const handleRangeChange = (val: string) => {
    setRangeInput(val);
    setResultBytes(null);
    if (!val.trim()) {
      setToDelete([]);
      return;
    }
    const parsed = parsePageRanges(val, pageCount);
    if (!parsed.error) {
      setToDelete(parsed.indices.map((i) => i + 1));
    }
  };

  const handleDelete = async () => {
    if (!bytes) return;
    setError(null);
    const parsed = parsePageRanges(rangeInput, pageCount);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }

    const deleteSet = new Set(parsed.indices);
    const keepIndices = Array.from({ length: pageCount }, (_, i) => i).filter(
      (i) => !deleteSet.has(i)
    );

    if (keepIndices.length === 0) {
      setError("You cannot delete every page. Keep at least 1 page in the document.");
      return;
    }

    setProcessing(true);
    try {
      const src = await PDFDocument.load(bytes);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, keepIndices);
      copied.forEach((p) => out.addPage(p));
      const outBytes = await out.save({ useObjectStreams: true });
      setRemainingCount(keepIndices.length);
      setResultBytes(outBytes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete pages.");
    } finally {
      setProcessing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setBytes(null);
    setPageCount(0);
    setToDelete([]);
    setRangeInput("");
    setResultBytes(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropZone
          accept=".pdf,application/pdf"
          label="Drop a PDF file to remove unwanted pages"
          hint="Select blank or extra pages to delete locally in your browser."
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

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Pages to remove (e.g. 1, 4-5)
            </label>
            <input
              type="text"
              value={rangeInput}
              onChange={(e) => handleRangeChange(e.target.value)}
              placeholder="Click page numbers below or enter ranges"
              className="h-10 w-full max-w-lg rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          {pageCount <= 120 && (
            <div>
              <p className="mb-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Click pages to mark for deletion ({toDelete.length} marked):
              </p>
              <div className="flex max-h-52 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => {
                  const marked = toDelete.includes(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => togglePage(p)}
                      className={`h-8 min-w-9 rounded-lg border px-2 text-xs font-medium transition-colors ${
                        marked
                          ? "border-rose-600 bg-rose-600 text-white line-through"
                          : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleDelete}
            disabled={processing || !rangeInput.trim()}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" />}
            {processing ? "Removing Pages..." : "Remove Selected Pages"}
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {resultBytes && file && (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
            Cleaned PDF ready ({remainingCount} pages kept · {formatBytes(resultBytes.length)})
          </p>
          <button
            type="button"
            onClick={() =>
              downloadPdfBytes(
                resultBytes,
                `${file.name.replace(/\.pdf$/i, "")}-trimmed.pdf`
              )
            }
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" />
            Download Cleaned PDF
          </button>
        </div>
      )}
    </div>
  );
}

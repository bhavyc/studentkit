"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import {
  ArrowDown,
  ArrowUp,
  Download,
  FileText,
  Loader2,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { FileDropZone } from "@/components/tools/shared/FileDropZone";
import {
  downloadPdfBytes,
  formatBytes,
  loadPdfLibDocument,
  validatePdfFile,
} from "@/lib/pdf-utils";

interface QueuedPdf {
  id: string;
  file: File;
  pageCount: number;
  bytes: Uint8Array;
}

export function MergePdfTool() {
  const [items, setItems] = useState<QueuedPdf[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [mergedBytes, setMergedBytes] = useState<Uint8Array | null>(null);
  const [outputName, setOutputName] = useState("merged-document.pdf");

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setMergedBytes(null);
    const added: QueuedPdf[] = [];

    for (const file of files) {
      const invalid = validatePdfFile(file);
      if (invalid) {
        setError(invalid);
        continue;
      }
      try {
        const { bytes, pageCount } = await loadPdfLibDocument(file);
        added.push({
          id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`,
          file,
          pageCount,
          bytes,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load PDF.");
      }
    }

    if (added.length > 0) {
      setItems((prev) => [...prev, ...added]);
    }
  };

  const moveItem = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    setMergedBytes(null);
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const removeItem = (id: string) => {
    setMergedBytes(null);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleMerge = async () => {
    if (items.length < 2) {
      setError("Please add at least 2 PDF files to merge.");
      return;
    }
    setError(null);
    setProcessing(true);
    try {
      const mergedDoc = await PDFDocument.create();
      for (const item of items) {
        const srcDoc = await PDFDocument.load(item.bytes);
        const copiedPages = await mergedDoc.copyPages(srcDoc, srcDoc.getPageIndices());
        copiedPages.forEach((p) => mergedDoc.addPage(p));
      }
      const result = await mergedDoc.save({ useObjectStreams: true });
      setMergedBytes(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to merge PDFs.");
    } finally {
      setProcessing(false);
    }
  };

  const handleReset = () => {
    setItems([]);
    setMergedBytes(null);
    setError(null);
    setOutputName("merged-document.pdf");
  };

  const totalPages = items.reduce((sum, i) => sum + i.pageCount, 0);

  return (
    <div className="space-y-6">
      <FileDropZone
        accept=".pdf,application/pdf"
        multiple
        label="Drop PDF files here or click to browse"
        hint="Select 2 or more PDF files (up to 50 MB each). Processed locally."
        onFilesSelected={handleFilesSelected}
        disabled={processing}
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {items.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              {items.length} file{items.length === 1 ? "" : "s"} queued · {totalPages} total
              pages
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {items.map((item, idx) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-zinc-100 font-mono text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {idx + 1}
                  </span>
                  <FileText className="h-4 w-4 shrink-0 text-rose-500" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                      {item.file.name}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {item.pageCount} page{item.pageCount === 1 ? "" : "s"} ·{" "}
                      {formatBytes(item.file.size)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move up"
                    className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 disabled:opacity-30 dark:hover:bg-zinc-800"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === items.length - 1}
                    aria-label="Move down"
                    className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 disabled:opacity-30 dark:hover:bg-zinc-800"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove file"
                    className="rounded-lg p-1.5 text-zinc-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full sm:max-w-xs">
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Output filename
              </label>
              <input
                type="text"
                value={outputName}
                onChange={(e) => setOutputName(e.target.value)}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <button
              type="button"
              onClick={handleMerge}
              disabled={processing || items.length < 2}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              {processing ? "Merging PDFs..." : "Merge PDFs"}
            </button>
          </div>
        </div>
      )}

      {mergedBytes && (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <div>
            <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
              Merged PDF ready ({totalPages} pages · {formatBytes(mergedBytes.length)})
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Processed locally without uploading any file.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadPdfBytes(
                mergedBytes,
                outputName.endsWith(".pdf") ? outputName : `${outputName}.pdf`
              )
            }
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" />
            Download Merged PDF
          </button>
        </div>
      )}
    </div>
  );
}

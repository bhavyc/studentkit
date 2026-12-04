"use client";

import { useState } from "react";
import { degrees, PDFDocument } from "pdf-lib";
import { Download, FileText, Loader2, RotateCcw, RotateCw } from "lucide-react";
import { FileDropZone } from "@/components/tools/shared/FileDropZone";
import {
  downloadPdfBytes,
  formatBytes,
  loadPdfLibDocument,
  parsePageRanges,
  validatePdfFile,
} from "@/lib/pdf-utils";

export function RotatePdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [angle, setAngle] = useState<90 | 180 | 270>(90);
  const [scope, setScope] = useState<"all" | "specific">("all");
  const [rangeInput, setRangeInput] = useState("1");
  const [processing, setProcessing] = useState(false);
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null);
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
      setFile(f);
      setBytes(loaded.bytes);
      setPageCount(loaded.pageCount);
      setRangeInput(`1-${loaded.pageCount}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load PDF.");
    }
  };

  const handleRotate = async () => {
    if (!bytes) return;
    setError(null);
    setProcessing(true);
    setResultBytes(null);

    try {
      const doc = await PDFDocument.load(bytes);
      let targetIndices = doc.getPageIndices();
      if (scope === "specific") {
        const parsed = parsePageRanges(rangeInput, pageCount);
        if (parsed.error) {
          setError(parsed.error);
          setProcessing(false);
          return;
        }
        targetIndices = parsed.indices;
      }

      const pages = doc.getPages();
      for (const idx of targetIndices) {
        const p = pages[idx];
        const current = p.getRotation().angle;
        p.setRotation(degrees((current + angle) % 360));
      }

      const out = await doc.save({ useObjectStreams: true });
      setResultBytes(out);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to rotate PDF.");
    } finally {
      setProcessing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setBytes(null);
    setPageCount(0);
    setResultBytes(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropZone
          accept=".pdf,application/pdf"
          label="Drop a PDF file to rotate"
          hint="Losslessly rotate all or selected pages by 90°, 180°, or 270°."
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
              <label className="mb-2 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Rotation Angle
              </label>
              <div className="grid grid-cols-3 gap-2">
                {([90, 180, 270] as const).map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => setAngle(deg)}
                    className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-medium transition-colors ${
                      angle === deg
                        ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300"
                        : "border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/60"
                    }`}
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    {deg}°
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Apply To
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setScope("all")}
                  className={`h-10 rounded-xl border text-xs font-medium transition-colors ${
                    scope === "all"
                      ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300"
                      : "border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/60"
                  }`}
                >
                  All Pages
                </button>
                <button
                  type="button"
                  onClick={() => setScope("specific")}
                  className={`h-10 rounded-xl border text-xs font-medium transition-colors ${
                    scope === "specific"
                      ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300"
                      : "border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/60"
                  }`}
                >
                  Specific Pages
                </button>
              </div>
            </div>
          </div>

          {scope === "specific" && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Page numbers / ranges (e.g. 2, 4-6)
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
            onClick={handleRotate}
            disabled={processing}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" />}
            {processing ? "Rotating..." : "Apply Rotation"}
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
            Rotated PDF ready ({formatBytes(resultBytes.length)})
          </p>
          <button
            type="button"
            onClick={() =>
              downloadPdfBytes(
                resultBytes,
                `${file.name.replace(/\.pdf$/i, "")}-rotated.pdf`
              )
            }
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" />
            Download Rotated PDF
          </button>
        </div>
      )}
    </div>
  );
}

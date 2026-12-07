"use client";

import { useState } from "react";
import { degrees, PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { Download, FileText, Loader2, RotateCcw } from "lucide-react";
import { FileDropZone } from "@/components/tools/shared/FileDropZone";
import {
  downloadPdfBytes,
  formatBytes,
  loadPdfLibDocument,
  validatePdfFile,
} from "@/lib/pdf-utils";

function hexToRgbUnit(hex: string) {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return rgb(0.25, 0.25, 0.3);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  if ([r, g, b].some(Number.isNaN)) return rgb(0.25, 0.25, 0.3);
  return rgb(r, g, b);
}

export function WatermarkPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);

  const [enableWatermark, setEnableWatermark] = useState(true);
  const [watermarkText, setWatermarkText] = useState("CONFIDENTIAL");
  const [wmOpacity, setWmOpacity] = useState(0.22);
  const [wmSize, setWmSize] = useState(44);
  const [wmAngle, setWmAngle] = useState(45);
  const [wmColor, setWmColor] = useState("#2563eb");

  const [enablePageNumbers, setEnablePageNumbers] = useState(true);
  const [numberFormat, setNumberFormat] = useState<"page-of" | "num-only">("page-of");
  const [numberPosition, setNumberPosition] = useState<"bottom-center" | "bottom-right">(
    "bottom-center"
  );
  const [skipFirstPage, setSkipFirstPage] = useState(false);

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
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load PDF.");
    }
  };

  const handleApply = async () => {
    if (!bytes) return;
    if (!enableWatermark && !enablePageNumbers) {
      setError("Enable either a watermark or page numbers (or both).");
      return;
    }
    if (enableWatermark && !watermarkText.trim()) {
      setError("Enter watermark text or turn off the watermark toggle.");
      return;
    }

    setError(null);
    setProcessing(true);
    setResultBytes(null);

    try {
      const doc = await PDFDocument.load(bytes);
      const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);
      const regularFont = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      const color = hexToRgbUnit(wmColor);

      pages.forEach((page, idx) => {
        const { width, height } = page.getSize();

        if (enableWatermark && watermarkText.trim()) {
          const text = watermarkText.trim();
          const textWidth = boldFont.widthOfTextAtSize(text, wmSize);
          const rad = (wmAngle * Math.PI) / 180;
          const x = width / 2 - (textWidth / 2) * Math.cos(rad);
          const y = height / 2 - (textWidth / 2) * Math.sin(rad);

          page.drawText(text, {
            x,
            y,
            size: wmSize,
            font: boldFont,
            color,
            opacity: wmOpacity,
            rotate: degrees(wmAngle),
          });
        }

        if (enablePageNumbers && !(skipFirstPage && idx === 0)) {
          const label =
            numberFormat === "page-of"
              ? `Page ${idx + 1} of ${pages.length}`
              : `${idx + 1}`;
          const fontSize = 10;
          const labelWidth = regularFont.widthOfTextAtSize(label, fontSize);
          const x =
            numberPosition === "bottom-center"
              ? (width - labelWidth) / 2
              : Math.max(24, width - labelWidth - 32);

          page.drawText(label, {
            x,
            y: 22,
            size: fontSize,
            font: regularFont,
            color: rgb(0.32, 0.35, 0.4),
          });
        }
      });

      const out = await doc.save({ useObjectStreams: true });
      setResultBytes(out);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process PDF.");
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
          label="Drop a PDF file to watermark or number pages"
          hint="Stamp diagonal text watermarks and Page 1 of N footers 100% locally."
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

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Watermark Section */}
            <div className="space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <label className="flex cursor-pointer items-center justify-between text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                <span>Text Watermark</span>
                <input
                  type="checkbox"
                  checked={enableWatermark}
                  onChange={(e) => setEnableWatermark(e.target.checked)}
                  className="h-4 w-4 rounded accent-blue-600"
                />
              </label>

              {enableWatermark && (
                <div className="grid gap-3 pt-1 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Watermark Text
                    </label>
                    <input
                      type="text"
                      value={watermarkText}
                      onChange={(e) => setWatermarkText(e.target.value)}
                      placeholder="e.g. DRAFT or CONFIDENTIAL"
                      className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Opacity ({Math.round(wmOpacity * 100)}%)
                    </label>
                    <input
                      type="range"
                      min={0.05}
                      max={0.6}
                      step={0.05}
                      value={wmOpacity}
                      onChange={(e) => setWmOpacity(Number(e.target.value))}
                      className="mt-2 w-full accent-blue-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Font Size ({wmSize} pt)
                    </label>
                    <input
                      type="range"
                      min={18}
                      max={72}
                      step={2}
                      value={wmSize}
                      onChange={(e) => setWmSize(Number(e.target.value))}
                      className="mt-2 w-full accent-blue-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Angle
                    </label>
                    <select
                      value={wmAngle}
                      onChange={(e) => setWmAngle(Number(e.target.value))}
                      className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    >
                      <option value={45}>Diagonal (45°)</option>
                      <option value={0}>Horizontal (0°)</option>
                      <option value={-45}>Reverse Diagonal (-45°)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Color
                    </label>
                    <input
                      type="color"
                      value={wmColor}
                      onChange={(e) => setWmColor(e.target.value)}
                      className="h-9 w-full cursor-pointer rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Page Numbers Section */}
            <div className="space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <label className="flex cursor-pointer items-center justify-between text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                <span>Footer Page Numbers</span>
                <input
                  type="checkbox"
                  checked={enablePageNumbers}
                  onChange={(e) => setEnablePageNumbers(e.target.checked)}
                  className="h-4 w-4 rounded accent-blue-600"
                />
              </label>

              {enablePageNumbers && (
                <div className="space-y-3 pt-1">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Format
                    </label>
                    <select
                      value={numberFormat}
                      onChange={(e) =>
                        setNumberFormat(e.target.value as "page-of" | "num-only")
                      }
                      className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    >
                      <option value="page-of">Page 1 of {pageCount}</option>
                      <option value="num-only">1, 2, 3 ...</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Position
                    </label>
                    <select
                      value={numberPosition}
                      onChange={(e) =>
                        setNumberPosition(
                          e.target.value as "bottom-center" | "bottom-right"
                        )
                      }
                      className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    >
                      <option value="bottom-center">Bottom Center</option>
                      <option value="bottom-right">Bottom Right</option>
                    </select>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                    <input
                      type="checkbox"
                      checked={skipFirstPage}
                      onChange={(e) => setSkipFirstPage(e.target.checked)}
                      className="rounded accent-blue-600"
                    />
                    Skip page 1 (keep cover page clean)
                  </label>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleApply}
            disabled={processing}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" />}
            {processing ? "Processing PDF..." : "Apply & Build PDF"}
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
          <div>
            <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
              Stamped PDF ready ({pageCount} pages · {formatBytes(resultBytes.length)})
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Processed locally with zero server uploads.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadPdfBytes(
                resultBytes,
                `${file.name.replace(/\.pdf$/i, "")}-stamped.pdf`
              )
            }
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </button>
        </div>
      )}
    </div>
  );
}

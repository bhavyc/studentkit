"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Download, FileText, Loader2, RotateCcw } from "lucide-react";
import { FileDropZone } from "@/components/tools/shared/FileDropZone";
import {
  downloadPdfBytes,
  formatBytes,
  loadPdfLibDocument,
  renderPdfPagesToJpeg,
  validatePdfFile,
} from "@/lib/pdf-utils";

type CompressionPreset = "lossless" | "balanced" | "strong";

export function CompressPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [origBytes, setOrigBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [preset, setPreset] = useState<CompressionPreset>("lossless");
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState("");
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
      setOrigBytes(loaded.bytes);
      setPageCount(loaded.pageCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load PDF.");
    }
  };

  const handleCompress = async () => {
    if (!origBytes || !file) return;
    setError(null);
    setProcessing(true);
    setResultBytes(null);
    setProgress("Optimizing PDF...");

    try {
      if (preset === "lossless") {
        const src = await PDFDocument.load(origBytes);
        const cleanDoc = await PDFDocument.create();
        const copied = await cleanDoc.copyPages(src, src.getPageIndices());
        copied.forEach((p) => cleanDoc.addPage(p));
        const out = await cleanDoc.save({ useObjectStreams: true });
        setResultBytes(out);
      } else {
        const scale = preset === "balanced" ? 1.25 : 0.95;
        const quality = preset === "balanced" ? 0.68 : 0.45;
        const rendered = await renderPdfPagesToJpeg(origBytes, {
          scale,
          quality,
          onProgress: (cur, total) => setProgress(`Re-encoding page ${cur} of ${total}...`),
        });
        const newDoc = await PDFDocument.create();
        for (const page of rendered) {
          const jpgBuf = await page.blob.arrayBuffer();
          const img = await newDoc.embedJpg(jpgBuf);
          // Map pixel dimensions back to standard 72-dpi PDF points
          const ptW = (page.width / scale) * 0.75;
          const ptH = (page.height / scale) * 0.75;
          const pdfPage = newDoc.addPage([ptW, ptH]);
          pdfPage.drawImage(img, { x: 0, y: 0, width: ptW, height: ptH });
        }
        const out = await newDoc.save({ useObjectStreams: true });
        setResultBytes(out);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Compression failed.");
    } finally {
      setProcessing(false);
      setProgress("");
    }
  };

  const handleReset = () => {
    setFile(null);
    setOrigBytes(null);
    setPageCount(0);
    setResultBytes(null);
    setError(null);
  };

  const savedPercent =
    file && resultBytes
      ? Math.round(((file.size - resultBytes.length) / file.size) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropZone
          accept=".pdf,application/pdf"
          label="Drop a PDF file to compress"
          hint="Optimize structure losslessly or re-encode scanned pages locally."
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
                  {pageCount} pages · Original size: {formatBytes(file.size)}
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

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                id: "lossless",
                title: "Lossless Optimization",
                desc: "Keeps selectable text & vector graphics sharp; strips unused streams.",
              },
              {
                id: "balanced",
                title: "Balanced Scan Compression",
                desc: "Re-encodes pages at readable quality; great for scanned notes.",
              },
              {
                id: "strong",
                title: "Strong Compression",
                desc: "Smallest file size for strict portal upload limits.",
              },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setPreset(opt.id as CompressionPreset);
                  setResultBytes(null);
                }}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  preset === opt.id
                    ? "border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/30"
                    : "border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/50"
                }`}
              >
                <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  {opt.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {opt.desc}
                </p>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCompress}
            disabled={processing}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" />}
            {processing ? progress || "Compressing..." : "Compress PDF"}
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
              Compressed Size: {formatBytes(resultBytes.length)}{" "}
              {savedPercent > 0
                ? `(${savedPercent}% smaller)`
                : "(Already tightly packed—try Balanced or Strong mode for scanned images)"}
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Original: {formatBytes(file.size)} → New: {formatBytes(resultBytes.length)}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadPdfBytes(
                resultBytes,
                `${file.name.replace(/\.pdf$/i, "")}-compressed.pdf`
              )
            }
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" />
            Download Compressed PDF
          </button>
        </div>
      )}
    </div>
  );
}

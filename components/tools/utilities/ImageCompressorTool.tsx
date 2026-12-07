"use client";

import { useState } from "react";
import { Download, Loader2, RotateCcw } from "lucide-react";
import { FileDropZone } from "@/components/tools/shared/FileDropZone";
import { downloadBlob, formatBytes } from "@/lib/pdf-utils";

type OutputFormat = "image/jpeg" | "image/webp" | "image/png";

const MAX_IMG_BYTES = 25 * 1024 * 1024;

function loadImageFromFile(file: File): Promise<{
  img: HTMLImageElement;
  objectUrl: string;
}> {
  const objectUrl = URL.createObjectURL(file);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ img, objectUrl });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Could not decode "${file.name}".`));
    };
    img.src = objectUrl;
  });
}

function encodeCanvas(
  canvas: HTMLCanvasElement,
  mime: OutputFormat,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Image encoding failed."))),
      mime,
      quality
    );
  });
}

export function ImageCompressorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [origPreview, setOrigPreview] = useState<string>("");
  const [origDims, setOrigDims] = useState<{ w: number; h: number } | null>(null);

  const [format, setFormat] = useState<OutputFormat>("image/jpeg");
  const [quality, setQuality] = useState(0.8);
  const [maxWidth, setMaxWidth] = useState(1600);
  const [targetKb, setTargetKb] = useState<string>("");

  const [processing, setProcessing] = useState(false);
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [outPreview, setOutPreview] = useState<string>("");
  const [outDims, setOutDims] = useState<{ w: number; h: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    if (outPreview) URL.revokeObjectURL(outPreview);
    if (origPreview) URL.revokeObjectURL(origPreview);
    setOutBlob(null);
    setOutPreview("");

    const validType =
      f.type.startsWith("image/") || /\.(jpg|jpeg|png|webp)$/i.test(f.name);
    if (!validType) {
      setError("Please select a JPG, PNG, or WebP image.");
      return;
    }
    if (f.size > MAX_IMG_BYTES) {
      setError("Image exceeds 25 MB browser processing limit.");
      return;
    }

    try {
      const { img, objectUrl } = await loadImageFromFile(f);
      setFile(f);
      setOrigPreview(objectUrl);
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      setOrigDims({ w, h });
      setMaxWidth(Math.min(w, 1600));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to read image.");
    }
  };

  const handleCompress = async () => {
    if (!file || !origDims) return;
    setError(null);
    setProcessing(true);

    try {
      const { img, objectUrl } = await loadImageFromFile(file);
      try {
        const targetBytes = targetKb.trim() ? Math.max(5, Number(targetKb) || 50) * 1024 : null;
        let currentMaxW = Math.max(64, Number(maxWidth) || origDims.w);
        let q = format === "image/png" ? 1 : quality;
        let bestBlob: Blob | null = null;
        let finalW = origDims.w;
        let finalH = origDims.h;

        const renderAt = async (maxW: number, qual: number) => {
          const ratio = Math.min(1, maxW / origDims.w);
          const w = Math.max(1, Math.round(origDims.w * ratio));
          const h = Math.max(1, Math.round(origDims.h * ratio));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas context unavailable.");
          if (format === "image/jpeg") {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, w, h);
          }
          ctx.drawImage(img, 0, 0, w, h);
          const blob = await encodeCanvas(canvas, format, qual);
          return { blob, w, h };
        };

        if (!targetBytes) {
          const res = await renderAt(currentMaxW, q);
          bestBlob = res.blob;
          finalW = res.w;
          finalH = res.h;
        } else {
          // Step down quality first, then dimensions if still over targetBytes
          for (let attempt = 0; attempt < 12; attempt++) {
            const res = await renderAt(currentMaxW, q);
            bestBlob = res.blob;
            finalW = res.w;
            finalH = res.h;
            if (res.blob.size <= targetBytes) break;
            if (format !== "image/png" && q > 0.22) {
              q = Math.max(0.2, Number((q - 0.12).toFixed(2)));
            } else {
              currentMaxW = Math.max(120, Math.round(currentMaxW * 0.78));
            }
          }
        }

        if (bestBlob) {
          if (outPreview) URL.revokeObjectURL(outPreview);
          setOutBlob(bestBlob);
          setOutPreview(URL.createObjectURL(bestBlob));
          setOutDims({ w: finalW, h: finalH });
        }
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Compression failed.");
    } finally {
      setProcessing(false);
    }
  };

  const handleReset = () => {
    if (origPreview) URL.revokeObjectURL(origPreview);
    if (outPreview) URL.revokeObjectURL(outPreview);
    setFile(null);
    setOrigPreview("");
    setOrigDims(null);
    setOutBlob(null);
    setOutPreview("");
    setOutDims(null);
    setTargetKb("");
    setError(null);
  };

  const ext = format === "image/jpeg" ? "jpg" : format === "image/webp" ? "webp" : "png";
  const savedPct =
    file && outBlob ? Math.round(((file.size - outBlob.size) / file.size) * 100) : 0;

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropZone
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          label="Drop a JPG, PNG, or WebP image"
          hint="Resize photos or hit strict portal KB caps (e.g. 50 KB / 100 KB) locally."
          onFilesSelected={handleFiles}
        />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
            <div>
              <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                {file.name}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {origDims ? `${origDims.w}×${origDims.h} px` : ""} · Original:{" "}
                {formatBytes(file.size)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Change Image
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Output Format
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as OutputFormat)}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="image/jpeg">JPEG (.jpg — Portals)</option>
                <option value="image/webp">WebP (.webp — Smallest)</option>
                <option value="image/png">PNG (.png — Lossless)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Max Width (px)
              </label>
              <input
                type="number"
                min={64}
                max={origDims?.w ?? 8000}
                value={maxWidth}
                onChange={(e) => setMaxWidth(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Quality ({Math.round(quality * 100)}%)
              </label>
              <input
                type="range"
                min={0.15}
                max={1}
                step={0.05}
                disabled={format === "image/png" || targetKb.trim() !== ""}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-2.5 w-full accent-blue-600 disabled:opacity-40"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Target Max KB (optional)
              </label>
              <input
                type="number"
                min={5}
                value={targetKb}
                onChange={(e) => setTargetKb(e.target.value)}
                placeholder="e.g. 50 or 100"
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-500">Quick presets:</span>
            {[
              { label: "Under 50 KB", kb: "48", w: 600 },
              { label: "Under 100 KB", kb: "95", w: 1000 },
              { label: "Under 200 KB", kb: "195", w: 1400 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setFormat("image/jpeg");
                  setTargetKb(p.kb);
                  setMaxWidth(Math.min(origDims?.w ?? p.w, p.w));
                }}
                className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                {p.label}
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
            {processing ? "Compressing..." : "Compress & Resize"}
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {outBlob && file && (
        <div className="space-y-4">
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <div>
              <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                Output: {formatBytes(outBlob.size)} (
                {outDims ? `${outDims.w}×${outDims.h} px` : ""}){" "}
                {savedPct > 0 ? `· ${savedPct}% smaller` : ""}
              </p>
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                Original: {formatBytes(file.size)} → Compressed: {formatBytes(outBlob.size)}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                downloadBlob(
                  outBlob,
                  `${file.name.replace(/\.[^.]+$/, "")}-compressed.${ext}`
                )
              }
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700"
            >
              <Download className="h-4 w-4" />
              Download .{ext.toUpperCase()}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
              <p className="mb-2 text-xs font-medium text-zinc-500">
                Original ({formatBytes(file.size)})
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={origPreview}
                alt={`Original ${file.name}`}
                className="max-h-56 w-full rounded-lg bg-white object-contain"
              />
            </div>
            <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
              <p className="mb-2 text-xs font-medium text-zinc-500">
                Compressed ({formatBytes(outBlob.size)})
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={outPreview}
                alt={`Compressed ${file.name}`}
                className="max-h-56 w-full rounded-lg bg-white object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import {
  ArrowDown,
  ArrowUp,
  Download,
  Loader2,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { FileDropZone } from "@/components/tools/shared/FileDropZone";
import {
  downloadPdfBytes,
  formatBytes,
  validateImageFile,
} from "@/lib/pdf-utils";

interface QueuedImage {
  id: string;
  file: File;
  previewUrl: string;
}

type PageSizeOption = "a4" | "letter" | "fit";
type MarginOption = "none" | "small" | "medium";

async function fileToNormalizedJpgBytes(file: File): Promise<Uint8Array> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Could not decode image "${file.name}".`));
      el.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Image encoding failed."))),
        "image/jpeg",
        0.92
      );
    });
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function JpgToPdfTool() {
  const [images, setImages] = useState<QueuedImage[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>("a4");
  const [margin, setMargin] = useState<MarginOption>("small");
  const [outputName, setOutputName] = useState("notes-scan.pdf");
  const [processing, setProcessing] = useState(false);
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = (files: File[]) => {
    setError(null);
    setResultBytes(null);
    const added: QueuedImage[] = [];
    for (const file of files) {
      const invalid = validateImageFile(file);
      if (invalid) {
        setError(invalid);
        continue;
      }
      added.push({
        id: `${file.name}-${Math.random().toString(36).slice(2)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }
    if (added.length > 0) {
      setImages((prev) => [...prev, ...added]);
    }
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    setResultBytes(null);
    setImages((prev) => {
      const copy = [...prev];
      const [m] = copy.splice(idx, 1);
      copy.splice(target, 0, m);
      return copy;
    });
  };

  const remove = (id: string) => {
    setResultBytes(null);
    setImages((prev) => {
      const found = prev.find((i) => i.id === id);
      if (found) URL.revokeObjectURL(found.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const handleReset = () => {
    images.forEach((i) => URL.revokeObjectURL(i.previewUrl));
    setImages([]);
    setResultBytes(null);
    setError(null);
  };

  const handleBuildPdf = async () => {
    if (images.length === 0) {
      setError("Add at least one JPG or PNG image.");
      return;
    }
    setError(null);
    setProcessing(true);

    try {
      const pdfDoc = await PDFDocument.create();
      const marginPt = margin === "none" ? 0 : margin === "small" ? 24 : 48;

      for (const item of images) {
        const rawBytes = new Uint8Array(await item.file.arrayBuffer());
        let embedded;
        const lower = item.file.name.toLowerCase();
        try {
          if (item.file.type === "image/png" || lower.endsWith(".png")) {
            embedded = await pdfDoc.embedPng(rawBytes);
          } else {
            embedded = await pdfDoc.embedJpg(rawBytes);
          }
        } catch {
          // Fallback through canvas normalization handles progressive/EXIF edge cases
          const normalized = await fileToNormalizedJpgBytes(item.file);
          embedded = await pdfDoc.embedJpg(normalized);
        }

        const imgW = embedded.width;
        const imgH = embedded.height;

        if (pageSize === "fit") {
          const page = pdfDoc.addPage([imgW + marginPt * 2, imgH + marginPt * 2]);
          page.drawImage(embedded, {
            x: marginPt,
            y: marginPt,
            width: imgW,
            height: imgH,
          });
        } else {
          const baseDims = pageSize === "a4" ? [595.28, 841.89] : [612, 792];
          const isLandscapeImg = imgW > imgH * 1.15;
          const pageW = isLandscapeImg ? baseDims[1] : baseDims[0];
          const pageH = isLandscapeImg ? baseDims[0] : baseDims[1];
          const page = pdfDoc.addPage([pageW, pageH]);

          const availW = Math.max(10, pageW - marginPt * 2);
          const availH = Math.max(10, pageH - marginPt * 2);
          const ratio = Math.min(availW / imgW, availH / imgH);
          const drawW = imgW * ratio;
          const drawH = imgH * ratio;
          const x = (pageW - drawW) / 2;
          const y = (pageH - drawH) / 2;

          page.drawImage(embedded, { x, y, width: drawW, height: drawH });
        }
      }

      const out = await pdfDoc.save({ useObjectStreams: true });
      setResultBytes(out);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create PDF from images.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropZone
        accept="image/jpeg,image/png,.jpg,.jpeg,.png"
        multiple
        label="Drop JPG or PNG images here"
        hint="Ideal for converting photographed handwritten notes into a single assignment PDF."
        onFilesSelected={handleFiles}
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {images.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              {images.length} image{images.length === 1 ? "" : "s"} queued
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((item, idx) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previewUrl}
                  alt={item.file.name}
                  className="h-36 w-full bg-white object-contain p-2"
                />
                <div className="flex items-center justify-between gap-2 border-t border-zinc-200 px-3 py-2 dark:border-zinc-800">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                      {idx + 1}. {item.file.name}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {formatBytes(item.file.size)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => move(idx, -1)}
                      disabled={idx === 0}
                      className="rounded p-1 text-zinc-500 hover:bg-zinc-200 disabled:opacity-30 dark:hover:bg-zinc-800"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(idx, 1)}
                      disabled={idx === images.length - 1}
                      className="rounded p-1 text-zinc-500 hover:bg-zinc-200 disabled:opacity-30 dark:hover:bg-zinc-800"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      className="rounded p-1 text-zinc-500 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Page Size
              </label>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as PageSizeOption)}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="a4">A4 (Auto Orientation)</option>
                <option value="letter">US Letter (Auto Orientation)</option>
                <option value="fit">Fit to Image Dimensions</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Page Margin
              </label>
              <select
                value={margin}
                onChange={(e) => setMargin(e.target.value as MarginOption)}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="none">No Margin</option>
                <option value="small">Small Margin (24 pt)</option>
                <option value="medium">Standard Margin (48 pt)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Output Filename
              </label>
              <input
                type="text"
                value={outputName}
                onChange={(e) => setOutputName(e.target.value)}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleBuildPdf}
            disabled={processing}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" />}
            {processing ? "Creating PDF..." : "Create PDF"}
          </button>
        </div>
      )}

      {resultBytes && (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
            PDF created ({images.length} pages · {formatBytes(resultBytes.length)})
          </p>
          <button
            type="button"
            onClick={() =>
              downloadPdfBytes(
                resultBytes,
                outputName.endsWith(".pdf") ? outputName : `${outputName}.pdf`
              )
            }
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </button>
        </div>
      )}
    </div>
  );
}

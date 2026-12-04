"use client";

import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";

export const MAX_PDF_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_IMAGE_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const val = bytes / Math.pow(1024, idx);
  return `${val.toFixed(idx === 0 ? 0 : 2)} ${units[idx]}`;
}

export function validatePdfFile(file: File): string | null {
  const isPdfType =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdfType) {
    return `"${file.name}" is not a valid PDF file.`;
  }
  if (file.size === 0) {
    return `"${file.name}" is empty.`;
  }
  if (file.size > MAX_PDF_FILE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 50 MB per-file browser limit.`;
  }
  return null;
}

export function validateImageFile(file: File): string | null {
  const lower = file.name.toLowerCase();
  const isImage =
    file.type === "image/jpeg" ||
    file.type === "image/png" ||
    lower.endsWith(".jpg") ||
    lower.endsWith(".jpeg") ||
    lower.endsWith(".png");
  if (!isImage) {
    return `"${file.name}" must be a JPG or PNG image.`;
  }
  if (file.size === 0) {
    return `"${file.name}" is empty.`;
  }
  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 20 MB image limit.`;
  }
  return null;
}

export async function loadPdfLibDocument(file: File): Promise<{
  doc: PDFDocument;
  bytes: Uint8Array;
  pageCount: number;
}> {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  try {
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
    return { doc, bytes, pageCount: doc.getPageCount() };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.toLowerCase().includes("encrypt")) {
      throw new Error(
        `"${file.name}" is password-protected or encrypted. Please unlock it first.`
      );
    }
    throw new Error(`Could not read "${file.name}". The file may be corrupted.`);
  }
}

export function parsePageRanges(
  input: string,
  totalPages: number
): { indices: number[]; error: string | null } {
  const cleaned = input.trim();
  if (!cleaned) {
    return { indices: [], error: "Enter at least one page number or range (e.g. 1-3, 5)." };
  }

  const parts = cleaned.split(",").map((s) => s.trim()).filter(Boolean);
  const result: number[] = [];
  const seen = new Set<number>();

  for (const part of parts) {
    if (part.includes("-")) {
      const bounds = part.split("-").map((b) => b.trim());
      if (bounds.length !== 2 || !/^\d+$/.test(bounds[0]) || !/^\d+$/.test(bounds[1])) {
        return { indices: [], error: `Invalid page range "${part}". Use format like 2-5.` };
      }
      const start = Number(bounds[0]);
      const end = Number(bounds[1]);
      if (start < 1 || end > totalPages || start > end) {
        return {
          indices: [],
          error: `Range "${part}" is out of bounds (document has ${totalPages} pages).`,
        };
      }
      for (let p = start; p <= end; p++) {
        const zeroIdx = p - 1;
        if (!seen.has(zeroIdx)) {
          seen.add(zeroIdx);
          result.push(zeroIdx);
        }
      }
    } else {
      if (!/^\d+$/.test(part)) {
        return { indices: [], error: `Invalid page number "${part}".` };
      }
      const p = Number(part);
      if (p < 1 || p > totalPages) {
        return {
          indices: [],
          error: `Page ${p} is out of bounds (document has ${totalPages} pages).`,
        };
      }
      const zeroIdx = p - 1;
      if (!seen.has(zeroIdx)) {
        seen.add(zeroIdx);
        result.push(zeroIdx);
      }
    }
  }

  return { indices: result, error: null };
}

export async function getPdfJs() {
  const pdfjs = await import("pdfjs-dist");
  if (typeof window !== "undefined") {
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  }
  return pdfjs;
}

export async function getPdfPageCountFast(file: File): Promise<number> {
  const { pageCount } = await loadPdfLibDocument(file);
  return pageCount;
}

export interface RenderedPage {
  pageNumber: number;
  dataUrl: string;
  blob: Blob;
  width: number;
  height: number;
}

export async function renderPdfPagesToJpeg(
  bytes: Uint8Array,
  options: {
    scale?: number;
    quality?: number;
    pageNumbers?: number[]; // 1-based
    onProgress?: (current: number, total: number) => void;
  } = {}
): Promise<RenderedPage[]> {
  const scale = options.scale ?? 1.5;
  const quality = options.quality ?? 0.88;
  const pdfjs = await getPdfJs();
  const loadingTask = pdfjs.getDocument({ data: bytes.slice() });
  const pdf = await loadingTask.promise;

  const targets =
    options.pageNumbers && options.pageNumbers.length > 0
      ? options.pageNumbers
      : Array.from({ length: pdf.numPages }, (_, i) => i + 1);

  const rendered: RenderedPage[] = [];

  for (let i = 0; i < targets.length; i++) {
    const pageNum = targets[i];
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context is unavailable in this browser.");
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport, canvas }).promise;

    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Failed to encode JPEG page."))),
        "image/jpeg",
        quality
      );
    });

    rendered.push({
      pageNumber: pageNum,
      dataUrl,
      blob,
      width: canvas.width,
      height: canvas.height,
    });

    options.onProgress?.(i + 1, targets.length);
  }

  await loadingTask.destroy();
  return rendered;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadPdfBytes(bytes: Uint8Array, filename: string): void {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: "application/pdf" });
  downloadBlob(blob, filename);
}

export async function downloadEntriesAsZip(
  entries: { name: string; data: Blob | Uint8Array }[],
  zipFilename: string
): Promise<void> {
  const zip = new JSZip();
  for (const entry of entries) {
    zip.file(entry.name, entry.data);
  }
  const zipBlob = await zip.generateAsync({ type: "blob" });
  downloadBlob(zipBlob, zipFilename);
}

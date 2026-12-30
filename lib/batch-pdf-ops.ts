"use client";

import { PDFDocument, PageSizes, degrees } from "pdf-lib";
import { jsPDF } from "jspdf";
import { renderPdfPagesToJpeg } from "@/lib/pdf-utils";

export interface PdfMetadataInfo {
  pageCount: number;
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
  pages: Array<{
    pageNumber: number;
    widthPt: number;
    heightPt: number;
    widthMm: number;
    heightMm: number;
    rotation: number;
    formatGuess: string;
  }>;
}

function guessPaperSize(wPt: number, hPt: number): string {
  const min = Math.min(wPt, hPt);
  const max = Math.max(wPt, hPt);
  if (Math.abs(min - 595.28) < 8 && Math.abs(max - 841.89) < 8) return "A4";
  if (Math.abs(min - 612) < 8 && Math.abs(max - 792) < 8) return "US Letter";
  if (Math.abs(min - 419.53) < 8 && Math.abs(max - 595.28) < 8) return "A5";
  if (Math.abs(min - 612) < 8 && Math.abs(max - 1008) < 8) return "Legal";
  return `${Math.round(wPt)}×${Math.round(hPt)} pt`;
}

export async function inspectPdfMetadata(file: File): Promise<PdfMetadataInfo> {
  const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const pages = doc.getPages().map((page, idx) => {
    const { width, height } = page.getSize();
    return {
      pageNumber: idx + 1,
      widthPt: Math.round(width * 10) / 10,
      heightPt: Math.round(height * 10) / 10,
      widthMm: Math.round(width * 0.352778 * 10) / 10,
      heightMm: Math.round(height * 0.352778 * 10) / 10,
      rotation: page.getRotation().angle,
      formatGuess: guessPaperSize(width, height),
    };
  });

  return {
    pageCount: doc.getPageCount(),
    title: doc.getTitle() ?? "",
    author: doc.getAuthor() ?? "",
    subject: doc.getSubject() ?? "",
    keywords: doc.getKeywords() ?? "",
    creator: doc.getCreator() ?? "",
    producer: doc.getProducer() ?? "",
    pages,
  };
}

export async function saveUpdatedPdfMetadata(
  file: File,
  fields: { title: string; author: string; subject: string; keywords: string }
): Promise<Blob> {
  const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  doc.setTitle(fields.title);
  doc.setAuthor(fields.author);
  doc.setSubject(fields.subject);
  doc.setKeywords(
    fields.keywords
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  );
  doc.setCreator("StudentKit PDF Metadata Editor");
  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}

export async function reversePdfPageOrder(file: File): Promise<Blob> {
  const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const indices = Array.from({ length: src.getPageCount() }, (_, i) => src.getPageCount() - 1 - i);
  const copied = await out.copyPages(src, indices);
  copied.forEach((p) => out.addPage(p));
  const bytes = await out.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}

export async function rotateOddEvenPdfPages(
  file: File,
  target: "odd" | "even" | "all",
  angleDeg: 90 | 180 | 270
): Promise<Blob> {
  const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  doc.getPages().forEach((page, idx) => {
    const pageNum = idx + 1;
    const match =
      target === "all" ||
      (target === "odd" && pageNum % 2 === 1) ||
      (target === "even" && pageNum % 2 === 0);
    if (match) {
      const cur = page.getRotation().angle;
      page.setRotation(degrees((cur + angleDeg) % 360));
    }
  });
  const bytes = await doc.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}

export async function insertBlankPagesPdf(
  file: File,
  mode: "after-each" | "at-end" | "at-start"
): Promise<Blob> {
  const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const total = src.getPageCount();

  if (mode === "at-start") {
    const first = src.getPage(0).getSize();
    out.addPage([first.width, first.height]);
  }

  for (let i = 0; i < total; i++) {
    const [copied] = await out.copyPages(src, [i]);
    out.addPage(copied);
    if (mode === "after-each") {
      const { width, height } = copied.getSize();
      out.addPage([width, height]);
    }
  }

  if (mode === "at-end" && total > 0) {
    const last = src.getPage(total - 1).getSize();
    out.addPage([last.width, last.height]);
  }

  const bytes = await out.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}

export async function convertPdfToGrayscale(file: File): Promise<Blob> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const rendered = await renderPdfPagesToJpeg(bytes, { scale: 1.5, quality: 0.9 });
  const out = await PDFDocument.create();

  for (const pageImg of rendered) {
    const img = new Image();
    img.src = pageImg.dataUrl;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Could not decode page image."));
    });

    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.filter = "grayscale(100%) contrast(108%)";
      ctx.drawImage(img, 0, 0);
    }

    const grayUrl = canvas.toDataURL("image/jpeg", 0.88);
    const base64 = grayUrl.split(",")[1];
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

    const embedded = await out.embedJpg(bytes);
    const page = out.addPage([pageImg.width / 1.5, pageImg.height / 1.5]);
    page.drawImage(embedded, {
      x: 0,
      y: 0,
      width: pageImg.width / 1.5,
      height: pageImg.height / 1.5,
    });
  }

  const pdfBytes = await out.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
}

export async function build2UpHandoutPdf(file: File): Promise<Blob> {
  const src = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const [a4H, a4W] = PageSizes.A4; // Landscape A4: 841.89 x 595.28
  const landscapeW = a4W;
  const landscapeH = a4H;
  const embeddedPages = await out.embedPdf(src, src.getPageIndices());

  for (let i = 0; i < embeddedPages.length; i += 2) {
    const sheet = out.addPage([landscapeW, landscapeH]);
    const margin = 22;
    const slotW = (landscapeW - margin * 3) / 2;
    const slotH = landscapeH - margin * 2;

    for (let s = 0; s < 2 && i + s < embeddedPages.length; s++) {
      const emb = embeddedPages[i + s];
      const scale = Math.min(slotW / emb.width, slotH / emb.height);
      const drawW = emb.width * scale;
      const drawH = emb.height * scale;
      const slotX = margin + s * (slotW + margin);
      sheet.drawPage(emb, {
        x: slotX + (slotW - drawW) / 2,
        y: margin + (slotH - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }
  }

  const bytes = await out.save();
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}

export async function buildImagesGridPdf(
  files: File[],
  perPage: 2 | 4 | 6
): Promise<Blob> {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const cols = perPage === 2 ? 1 : 2;
  const rows = perPage === 2 ? 2 : perPage === 4 ? 2 : 3;
  const margin = 12;
  const gap = 8;
  const cellW = (210 - margin * 2 - gap * (cols - 1)) / cols;
  const cellH = (297 - margin * 2 - gap * (rows - 1)) / rows;

  for (let i = 0; i < files.length; i++) {
    if (i > 0 && i % perPage === 0) doc.addPage();
    const slot = i % perPage;
    const col = slot % cols;
    const row = Math.floor(slot / cols);

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Could not read image."));
      reader.readAsDataURL(files[i]);
    });

    const img = new Image();
    img.src = dataUrl;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Invalid image file."));
    });

    const scale = Math.min(cellW / img.width, cellH / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const x = margin + col * (cellW + gap) + (cellW - drawW) / 2;
    const y = margin + row * (cellH + gap) + (cellH - drawH) / 2;

    doc.addImage(dataUrl, files[i].type.includes("png") ? "PNG" : "JPEG", x, y, drawW, drawH);
  }

  return doc.output("blob");
}

export function buildPlainTextPdf(
  text: string,
  opts: { title?: string; fontSize?: number; font?: "helvetica" | "times" | "courier" }
): Blob {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const font = opts.font ?? "helvetica";
  const fontSize = opts.fontSize ?? 11;
  const margin = 18;
  const maxW = 210 - margin * 2;
  const lineH = fontSize * 0.45;
  let y = margin;

  if (opts.title?.trim()) {
    doc.setFont(font, "bold");
    doc.setFontSize(fontSize + 4);
    doc.text(opts.title.trim(), margin, y);
    y += lineH + 4;
  }

  doc.setFont(font, "normal");
  doc.setFontSize(fontSize);
  const paragraphs = text.replace(/\r\n/g, "\n").split("\n");
  for (const para of paragraphs) {
    const lines = para === "" ? [""] : (doc.splitTextToSize(para, maxW) as string[]);
    for (const line of lines) {
      if (y > 280) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += lineH;
    }
  }

  return doc.output("blob");
}

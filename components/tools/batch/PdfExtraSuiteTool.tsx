"use client";

import { useState } from "react";
import { Download, FileText, Upload } from "lucide-react";
import {
  build2UpHandoutPdf,
  buildImagesGridPdf,
  buildPlainTextPdf,
  convertPdfToGrayscale,
  insertBlankPagesPdf,
  inspectPdfMetadata,
  reversePdfPageOrder,
  rotateOddEvenPdfPages,
  saveUpdatedPdfMetadata,
  type PdfMetadataInfo,
} from "@/lib/batch-pdf-ops";
import { downloadBlob } from "@/lib/pdf-utils";

export function PdfExtraSuiteTool({ slug }: { slug: string }) {
  if (slug === "text-to-pdf-converter") return <TextToPdfPanel />;
  if (slug === "study-timetable-pdf-exporter") return <StudyCardPdfPanel />;
  if (slug === "images-to-a4-grid-pdf") return <ImagesGridPdfPanel />;
  return <SinglePdfOpPanel slug={slug} />;
}

function TextToPdfPanel() {
  const [title, setTitle] = useState("Lecture Notes Summary");
  const [body, setBody] = useState(
    "1. Client-side PDF creation runs directly inside your browser using jsPDF.\n\n2. Plain text documents automatically wrap across multiple clean A4 pages with consistent margins."
  );
  const [fontSize, setFontSize] = useState(11);
  const [font, setFont] = useState<"helvetica" | "times" | "courier">("helvetica");

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-4 sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-950">
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Optional Document Title" className="h-9 rounded-lg border bg-zinc-50 px-3 text-xs sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-900" />
        <select value={font} onChange={(e) => setFont(e.target.value as typeof font)} className="h-9 rounded-lg border px-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-900">
          <option value="helvetica">Helvetica (Sans)</option>
          <option value="times">Times (Serif)</option>
          <option value="courier">Courier (Mono)</option>
        </select>
        <input type="number" min={8} max={18} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value) || 11)} className="h-9 rounded-lg border bg-zinc-50 px-3 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-900" />
      </div>
      <textarea rows={10} value={body} onChange={(e) => setBody(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white p-4 text-sm leading-relaxed dark:border-zinc-800 dark:bg-zinc-950" />
      <button type="button" onClick={() => downloadBlob(buildPlainTextPdf(body, { title, fontSize, font }), "document.pdf")} className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950">
        <Download className="h-4 w-4" />
        Convert &amp; Download PDF
      </button>
    </div>
  );
}

function StudyCardPdfPanel() {
  const [heading, setHeading] = useState("Weekly Focus & Revision Checklist");
  const [blocks, setBlocks] = useState(
    "Mon 09:00 AM — Operating Systems Ch. 3\nTue 02:00 PM — Linear Algebra Practice Set\nWed 10:30 AM — Lab Report Formatting\nThu 04:00 PM — Mock Quiz (50 Questions)\nFri 06:00 PM — Weak Topics Review\nSat 11:00 AM — Past Paper Timed Run"
  );

  return (
    <div className="space-y-5">
      <input type="text" value={heading} onChange={(e) => setHeading(e.target.value)} className="h-10 w-full rounded-xl border bg-white px-3.5 text-sm font-bold dark:border-zinc-800 dark:bg-zinc-950" />
      <textarea rows={8} value={blocks} onChange={(e) => setBlocks(e.target.value)} className="w-full rounded-xl border bg-white p-3.5 font-mono text-xs leading-relaxed dark:border-zinc-800 dark:bg-zinc-950" />
      <button type="button" onClick={() => downloadBlob(buildPlainTextPdf(blocks, { title: heading, fontSize: 12, font: "helvetica" }), "study-schedule-card.pdf")} className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950">
        <Download className="h-4 w-4" />
        Export Printable Study Card PDF
      </button>
    </div>
  );
}

function ImagesGridPdfPanel() {
  const [files, setFiles] = useState<File[]>([]);
  const [perPage, setPerPage] = useState<2 | 4 | 6>(4);
  const [busy, setBusy] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950">
            <Upload className="h-3.5 w-3.5" />
            Select Images ({files.length})
            <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
          </label>
          <select value={perPage} onChange={(e) => setPerPage(Number(e.target.value) as 2 | 4 | 6)} className="h-9 rounded-lg border px-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-900">
            <option value={2}>2 Images / A4 Page</option>
            <option value={4}>4 Images / A4 Page</option>
            <option value={6}>6 Images / A4 Page</option>
          </select>
        </div>
        <button
          type="button"
          disabled={files.length === 0 || busy}
          onClick={async () => {
            setBusy(true);
            try {
              const blob = await buildImagesGridPdf(files, perPage);
              downloadBlob(blob, "images-grid-a4.pdf");
            } finally {
              setBusy(false);
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          {busy ? "Building PDF..." : "Build Grid PDF"}
        </button>
      </div>
      {files.length > 0 && (
        <ul className="space-y-1 rounded-xl border p-3 text-xs dark:border-zinc-800">
          {files.map((f, i) => <li key={i}>{i + 1}. {f.name} ({Math.round(f.size / 1024)} KB)</li>)}
        </ul>
      )}
    </div>
  );
}

function SinglePdfOpPanel({ slug }: { slug: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [info, setInfo] = useState<PdfMetadataInfo | null>(null);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaAuthor, setMetaAuthor] = useState("");
  const [metaSubject, setMetaSubject] = useState("");
  const [metaKeywords, setMetaKeywords] = useState("");
  const [oddEvenTarget, setOddEvenTarget] = useState<"odd" | "even" | "all">("even");
  const [rotAngle, setRotAngle] = useState<90 | 180 | 270>(180);
  const [blankMode, setBlankMode] = useState<"after-each" | "at-end" | "at-start">("after-each");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelect(f: File | undefined) {
    if (!f) return;
    setError(null);
    if (!f.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a valid .pdf file.");
      return;
    }
    setFile(f);
    try {
      const inspected = await inspectPdfMetadata(f);
      setInfo(inspected);
      setMetaTitle(inspected.title);
      setMetaAuthor(inspected.author);
      setMetaSubject(inspected.subject);
      setMetaKeywords(inspected.keywords);
    } catch {
      setError("Could not parse this PDF file cleanly.");
    }
  }

  async function runAction() {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      let blob: Blob;
      if (slug === "pdf-metadata-editor") {
        blob = await saveUpdatedPdfMetadata(file, {
          title: metaTitle,
          author: metaAuthor,
          subject: metaSubject,
          keywords: metaKeywords,
        });
      } else if (slug === "pdf-reverse-pages") {
        blob = await reversePdfPageOrder(file);
      } else if (slug === "pdf-rotate-odd-even") {
        blob = await rotateOddEvenPdfPages(file, oddEvenTarget, rotAngle);
      } else if (slug === "pdf-blank-page-inserter") {
        blob = await insertBlankPagesPdf(file, blankMode);
      } else if (slug === "pdf-grayscale-converter") {
        blob = await convertPdfToGrayscale(file);
      } else {
        blob = await build2UpHandoutPdf(file);
      }
      downloadBlob(blob, `${file.name.replace(/\.pdf$/i, "")}-${slug}.pdf`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "PDF processing failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/50">
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950">
          <Upload className="h-3.5 w-3.5" />
          {file ? file.name : "Select Local PDF"}
          <input type="file" accept=".pdf,application/pdf" className="hidden" onChange={(e) => void handleFileSelect(e.target.files?.[0])} />
        </label>

        {slug !== "pdf-page-size-inspector" && (
          <button type="button" disabled={!file || busy} onClick={() => void runAction()} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-40">
            <Download className="h-3.5 w-3.5" />
            {busy ? "Processing Locally..." : "Process & Download PDF"}
          </button>
        )}
      </div>

      {error && <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs text-rose-800">{error}</div>}

      {!file && (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-300 py-14 text-center dark:border-zinc-700">
          <FileText className="h-8 w-8 text-zinc-400" />
          <p className="mt-2 text-sm font-bold">Choose a PDF from your device</p>
          <p className="mt-1 text-xs text-zinc-500">100% browser processing via pdf-lib — files never leave your computer.</p>
        </div>
      )}

      {file && info && slug === "pdf-metadata-editor" && (
        <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-950">
          <input type="text" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} placeholder="Document Title" className="h-10 rounded-xl border bg-zinc-50 px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
          <input type="text" value={metaAuthor} onChange={(e) => setMetaAuthor(e.target.value)} placeholder="Author Name" className="h-10 rounded-xl border bg-zinc-50 px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
          <input type="text" value={metaSubject} onChange={(e) => setMetaSubject(e.target.value)} placeholder="Subject" className="h-10 rounded-xl border bg-zinc-50 px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
          <input type="text" value={metaKeywords} onChange={(e) => setMetaKeywords(e.target.value)} placeholder="Keywords (comma separated)" className="h-10 rounded-xl border bg-zinc-50 px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
        </div>
      )}

      {file && slug === "pdf-rotate-odd-even" && (
        <div className="flex flex-wrap gap-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <select value={oddEvenTarget} onChange={(e) => setOddEvenTarget(e.target.value as typeof oddEvenTarget)} className="h-9 rounded-lg border px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900">
            <option value="even">Even Pages Only (2, 4, 6...)</option>
            <option value="odd">Odd Pages Only (1, 3, 5...)</option>
            <option value="all">All Pages</option>
          </select>
          <select value={rotAngle} onChange={(e) => setRotAngle(Number(e.target.value) as 90 | 180 | 270)} className="h-9 rounded-lg border px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900">
            <option value={90}>Rotate +90° CW</option>
            <option value={180}>Rotate 180° (Upside Down Fix)</option>
            <option value={270}>Rotate 270° (90° CCW)</option>
          </select>
        </div>
      )}

      {file && slug === "pdf-blank-page-inserter" && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <select value={blankMode} onChange={(e) => setBlankMode(e.target.value as typeof blankMode)} className="h-9 rounded-lg border px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900">
            <option value="after-each">Insert a blank page after every slide/page</option>
            <option value="at-start">Insert blank cover page at start</option>
            <option value="at-end">Append blank page at end</option>
          </select>
        </div>
      )}

      {info && (
        <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="text-xs font-bold">
            Total Pages: {info.pageCount} · Creator: {info.creator || "—"} · Producer: {info.producer || "—"}
          </div>
          <div className="max-h-60 overflow-auto rounded-xl border dark:border-zinc-800">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-zinc-50 text-[11px] uppercase text-zinc-500 dark:bg-zinc-900">
                <tr>
                  <th className="px-3 py-2">Page</th>
                  <th className="px-3 py-2">Paper Size</th>
                  <th className="px-3 py-2">Dimensions (mm)</th>
                  <th className="px-3 py-2">Rotation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
                {info.pages.map((p) => (
                  <tr key={p.pageNumber}>
                    <td className="px-3 py-1.5 font-bold">#{p.pageNumber}</td>
                    <td className="px-3 py-1.5">{p.formatGuess}</td>
                    <td className="px-3 py-1.5">{p.widthMm} × {p.heightMm} mm</td>
                    <td className="px-3 py-1.5">{p.rotation}°</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Archive, Download, FileText, Loader2, RotateCcw } from "lucide-react";
import { FileDropZone } from "@/components/tools/shared/FileDropZone";
import {
  downloadEntriesAsZip,
  downloadPdfBytes,
  formatBytes,
  loadPdfLibDocument,
  parsePageRanges,
  validatePdfFile,
} from "@/lib/pdf-utils";

type SplitMode = "all" | "chunk" | "ranges";

interface SplitPart {
  name: string;
  pageLabel: string;
  bytes: Uint8Array;
}

export function SplitPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [mode, setMode] = useState<SplitMode>("all");
  const [chunkSize, setChunkSize] = useState(2);
  const [rangeInput, setRangeInput] = useState("1-2, 3-4");
  const [parts, setParts] = useState<SplitPart[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    setParts([]);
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
      if (loaded.pageCount >= 2) {
        const mid = Math.ceil(loaded.pageCount / 2);
        setRangeInput(`1-${mid}, ${mid + 1}-${loaded.pageCount}`);
      } else {
        setRangeInput("1");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load PDF.");
    }
  };

  const handleSplit = async () => {
    if (!bytes || !file) return;
    setError(null);
    setProcessing(true);
    setParts([]);

    try {
      const srcDoc = await PDFDocument.load(bytes);
      const baseName = file.name.replace(/\.pdf$/i, "");
      const groups: { indices: number[]; label: string }[] = [];

      if (mode === "all") {
        for (let i = 0; i < pageCount; i++) {
          groups.push({ indices: [i], label: `page-${i + 1}` });
        }
      } else if (mode === "chunk") {
        const step = Math.max(1, Math.min(pageCount, Math.floor(chunkSize) || 1));
        for (let i = 0; i < pageCount; i += step) {
          const end = Math.min(pageCount, i + step);
          const idxs = Array.from({ length: end - i }, (_, k) => i + k);
          groups.push({
            indices: idxs,
            label: i + 1 === end ? `page-${i + 1}` : `pages-${i + 1}-${end}`,
          });
        }
      } else {
        const rawSegments = rangeInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        if (rawSegments.length === 0) {
          setError("Enter comma-separated ranges like 1-3, 4-6.");
          setProcessing(false);
          return;
        }
        for (const seg of rawSegments) {
          const parsed = parsePageRanges(seg, pageCount);
          if (parsed.error) {
            setError(parsed.error);
            setProcessing(false);
            return;
          }
          groups.push({
            indices: parsed.indices,
            label: `pages-${seg.replace(/\s+/g, "")}`,
          });
        }
      }

      const generated: SplitPart[] = [];
      for (let i = 0; i < groups.length; i++) {
        const g = groups[i];
        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(srcDoc, g.indices);
        copied.forEach((p) => outDoc.addPage(p));
        const outBytes = await outDoc.save({ useObjectStreams: true });
        generated.push({
          name: `${baseName}-${g.label}.pdf`,
          pageLabel: `${g.indices.length} page${g.indices.length === 1 ? "" : "s"}`,
          bytes: outBytes,
        });
      }

      setParts(generated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to split PDF.");
    } finally {
      setProcessing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setBytes(null);
    setPageCount(0);
    setParts([]);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropZone
          accept=".pdf,application/pdf"
          label="Drop a PDF file to split"
          hint="Splits into individual pages, fixed chunks, or custom ranges locally."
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

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { id: "all", title: "Every Page", desc: "1 PDF per page" },
              { id: "chunk", title: "Fixed Chunks", desc: "Every N pages" },
              { id: "ranges", title: "Custom Ranges", desc: "Comma-separated ranges" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setMode(opt.id as SplitMode);
                  setParts([]);
                }}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  mode === opt.id
                    ? "border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/30"
                    : "border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/50"
                }`}
              >
                <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  {opt.title}
                </p>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {opt.desc}
                </p>
              </button>
            ))}
          </div>

          {mode === "chunk" && (
            <div className="max-w-xs">
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Pages per split PDF
              </label>
              <input
                type="number"
                min={1}
                max={Math.max(1, pageCount)}
                value={chunkSize}
                onChange={(e) => setChunkSize(Number(e.target.value))}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          )}

          {mode === "ranges" && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Custom split ranges (each comma-separated segment becomes one PDF)
              </label>
              <input
                type="text"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                placeholder="e.g. 1-3, 4-6, 7"
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleSplit}
            disabled={processing}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" />}
            {processing ? "Splitting PDF..." : "Split PDF"}
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {parts.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Generated {parts.length} PDF file{parts.length === 1 ? "" : "s"}
            </h3>
            <button
              type="button"
              onClick={() =>
                downloadEntriesAsZip(
                  parts.map((p) => ({ name: p.name, data: p.bytes })),
                  `${file?.name.replace(/\.pdf$/i, "") || "split"}-pdfs.zip`
                )
              }
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-medium text-white hover:bg-emerald-700"
            >
              <Archive className="h-4 w-4" />
              Download All as ZIP
            </button>
          </div>

          <ul className="grid gap-2 sm:grid-cols-2">
            {parts.map((part) => (
              <li
                key={part.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 px-3.5 py-2.5 dark:border-zinc-800"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {part.name}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {part.pageLabel} · {formatBytes(part.bytes.length)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadPdfBytes(part.bytes, part.name)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  Save
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

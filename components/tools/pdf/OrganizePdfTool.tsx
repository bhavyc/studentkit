"use client";

import { useState } from "react";
import { degrees, PDFDocument } from "pdf-lib";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  Copy,
  Download,
  FileText,
  Loader2,
  RotateCcw,
  RotateCw,
  Trash2,
} from "lucide-react";
import { FileDropZone } from "@/components/tools/shared/FileDropZone";
import {
  downloadPdfBytes,
  formatBytes,
  loadPdfLibDocument,
  renderPdfPagesToJpeg,
  validatePdfFile,
} from "@/lib/pdf-utils";

interface PageCardItem {
  uid: string;
  origIndex: number; // 0-based original page index
  origNumber: number; // 1-based original page number
  rotationDelta: number; // 0 | 90 | 180 | 270
  thumbUrl: string | null;
}

const MAX_THUMB_PAGES = 60;

export function OrganizePdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [origCards, setOrigCards] = useState<PageCardItem[]>([]);
  const [cards, setCards] = useState<PageCardItem[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const [loadingThumbs, setLoadingThumbs] = useState(false);
  const [thumbProgress, setThumbProgress] = useState("");
  const [processing, setProcessing] = useState(false);
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setError(null);
    setResultBytes(null);
    setCards([]);
    setOrigCards([]);

    const invalid = validatePdfFile(f);
    if (invalid) {
      setError(invalid);
      return;
    }

    try {
      const loaded = await loadPdfLibDocument(f);
      setFile(f);
      setBytes(loaded.bytes);
      setLoadingThumbs(true);

      const thumbCount = Math.min(loaded.pageCount, MAX_THUMB_PAGES);
      const pageNums = Array.from({ length: thumbCount }, (_, i) => i + 1);
      const rendered = await renderPdfPagesToJpeg(loaded.bytes, {
        scale: 0.42,
        quality: 0.72,
        pageNumbers: pageNums,
        onProgress: (cur, total) =>
          setThumbProgress(`Rendering preview ${cur} of ${total}...`),
      });

      const thumbMap = new Map<number, string>();
      for (const r of rendered) {
        thumbMap.set(r.pageNumber, r.dataUrl);
      }

      const initial: PageCardItem[] = Array.from({ length: loaded.pageCount }, (_, i) => ({
        uid: `pg-${i + 1}-${Math.random().toString(36).slice(2, 6)}`,
        origIndex: i,
        origNumber: i + 1,
        rotationDelta: 0,
        thumbUrl: thumbMap.get(i + 1) ?? null,
      }));

      setOrigCards(initial);
      setCards(initial);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load PDF.");
    } finally {
      setLoadingThumbs(false);
      setThumbProgress("");
    }
  };

  const moveCard = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= cards.length) return;
    setResultBytes(null);
    setCards((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const handleDropOn = (targetIdx: number) => {
    if (dragIndex === null || dragIndex === targetIdx) {
      setDragIndex(null);
      return;
    }
    setResultBytes(null);
    setCards((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(dragIndex, 1);
      copy.splice(targetIdx, 0, moved);
      return copy;
    });
    setDragIndex(null);
  };

  const rotateCard = (uid: string) => {
    setResultBytes(null);
    setCards((prev) =>
      prev.map((c) =>
        c.uid === uid ? { ...c, rotationDelta: (c.rotationDelta + 90) % 360 } : c
      )
    );
  };

  const duplicateCard = (idx: number) => {
    setResultBytes(null);
    setCards((prev) => {
      const copy = [...prev];
      const src = copy[idx];
      copy.splice(idx + 1, 0, {
        ...src,
        uid: `pg-${src.origNumber}-dup-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      });
      return copy;
    });
  };

  const removeCard = (uid: string) => {
    if (cards.length <= 1) {
      setError("Keep at least 1 page in the document.");
      return;
    }
    setError(null);
    setResultBytes(null);
    setCards((prev) => prev.filter((c) => c.uid !== uid));
  };

  const handleBuild = async () => {
    if (!bytes || cards.length === 0) return;
    setError(null);
    setProcessing(true);

    try {
      const srcDoc = await PDFDocument.load(bytes);
      const outDoc = await PDFDocument.create();

      for (const item of cards) {
        const [copied] = await outDoc.copyPages(srcDoc, [item.origIndex]);
        if (item.rotationDelta !== 0) {
          const curAngle = copied.getRotation().angle;
          copied.setRotation(degrees((curAngle + item.rotationDelta) % 360));
        }
        outDoc.addPage(copied);
      }

      const out = await outDoc.save({ useObjectStreams: true });
      setResultBytes(out);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to organize PDF.");
    } finally {
      setProcessing(false);
    }
  };

  const handleResetFile = () => {
    setFile(null);
    setBytes(null);
    setCards([]);
    setOrigCards([]);
    setResultBytes(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropZone
          accept=".pdf,application/pdf"
          label="Drop a PDF file to reorder, rotate, or delete pages"
          hint="Live thumbnail grid runs 100% locally in your browser."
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
                  {cards.length} page{cards.length === 1 ? "" : "s"} in output ·{" "}
                  {formatBytes(file.size)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setResultBytes(null);
                  setCards((prev) => [...prev].reverse());
                }}
                disabled={loadingThumbs || cards.length < 2}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                Reverse
              </button>
              <button
                type="button"
                onClick={() => {
                  setResultBytes(null);
                  setCards((prev) =>
                    prev.map((c) => ({ ...c, rotationDelta: (c.rotationDelta + 90) % 360 }))
                  );
                }}
                disabled={loadingThumbs || cards.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <RotateCw className="h-3.5 w-3.5" />
                Rotate All
              </button>
              <button
                type="button"
                onClick={() => {
                  setResultBytes(null);
                  setError(null);
                  setCards(origCards);
                }}
                disabled={loadingThumbs}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Order
              </button>
              <button
                type="button"
                onClick={handleResetFile}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                Change File
              </button>
            </div>
          </div>

          {loadingThumbs ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-zinc-300 py-14 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              <span>{thumbProgress || "Preparing page thumbnails..."}</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {cards.map((card, idx) => (
                <div
                  key={card.uid}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropOn(idx)}
                  onDragEnd={() => setDragIndex(null)}
                  className={`group flex flex-col justify-between rounded-xl border bg-white p-2.5 transition-all dark:bg-zinc-950 ${
                    dragIndex === idx
                      ? "border-blue-600 opacity-50 ring-2 ring-blue-500/30"
                      : "border-zinc-200 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between text-[11px]">
                    <span className="rounded bg-zinc-950 px-1.5 py-0.5 font-mono font-semibold text-white dark:bg-zinc-800">
                      #{idx + 1}
                    </span>
                    <span className="text-zinc-500">
                      Orig {card.origNumber}
                      {card.rotationDelta !== 0 ? ` (+${card.rotationDelta}°)` : ""}
                    </span>
                  </div>

                  <div className="relative flex h-40 cursor-grab items-center justify-center overflow-hidden rounded-lg border border-zinc-100 bg-zinc-50 p-1.5 dark:border-zinc-800 dark:bg-zinc-900">
                    {card.thumbUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={card.thumbUrl}
                        alt={`Page ${card.origNumber}`}
                        style={{ transform: `rotate(${card.rotationDelta}deg)` }}
                        className="max-h-full max-w-full object-contain transition-transform duration-150"
                      />
                    ) : (
                      <span className="font-mono text-xs text-zinc-500">
                        Page {card.origNumber}
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-1">
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => moveCard(idx, -1)}
                        disabled={idx === 0}
                        title="Move left"
                        aria-label="Move page left"
                        className="rounded p-1 text-zinc-500 hover:bg-zinc-100 disabled:opacity-30 dark:hover:bg-zinc-800"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveCard(idx, 1)}
                        disabled={idx === cards.length - 1}
                        title="Move right"
                        aria-label="Move page right"
                        className="rounded p-1 text-zinc-500 hover:bg-zinc-100 disabled:opacity-30 dark:hover:bg-zinc-800"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => rotateCard(card.uid)}
                        title="Rotate 90°"
                        aria-label="Rotate page 90 degrees"
                        className="rounded p-1 text-zinc-500 hover:bg-zinc-100 hover:text-blue-600 dark:hover:bg-zinc-800"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateCard(idx)}
                        title="Duplicate page"
                        aria-label="Duplicate page"
                        className="rounded p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeCard(card.uid)}
                        title="Delete page"
                        aria-label="Delete page"
                        className="rounded p-1 text-zinc-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={handleBuild}
            disabled={processing || loadingThumbs || cards.length === 0}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" />}
            {processing ? "Building PDF..." : "Build Organized PDF"}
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
              Organized PDF ready ({cards.length} pages · {formatBytes(resultBytes.length)})
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Vector text and formatting preserved locally.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadPdfBytes(
                resultBytes,
                `${file.name.replace(/\.pdf$/i, "")}-organized.pdf`
              )
            }
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" />
            Download Organized PDF
          </button>
        </div>
      )}
    </div>
  );
}

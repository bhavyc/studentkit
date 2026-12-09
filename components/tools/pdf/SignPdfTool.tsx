"use client";

import { useRef, useState } from "react";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import {
  Download,
  Eraser,
  FileText,
  Loader2,
  PenTool,
  RotateCcw,
  Type,
  Upload,
} from "lucide-react";
import { FileDropZone } from "@/components/tools/shared/FileDropZone";
import {
  downloadPdfBytes,
  formatBytes,
  loadPdfLibDocument,
  renderPdfPagesToJpeg,
  validateImageFile,
  validatePdfFile,
} from "@/lib/pdf-utils";

type SigMode = "draw" | "type" | "upload";

function typedTextToPngDataUrl(text: string, color: string): string {
  const canvas = document.createElement("canvas");
  canvas.width = 560;
  canvas.height = 170;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = 'italic 64px Georgia, "Times New Roman", serif';
  ctx.fillText(text.trim() || "Signature", canvas.width / 2, canvas.height / 2);
  return canvas.toDataURL("image/png");
}

async function dataUrlToPngBytes(dataUrl: string): Promise<{
  bytes: Uint8Array;
  width: number;
  height: number;
}> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Could not decode signature image."));
    el.src = dataUrl;
  });
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth || img.width || 400;
  canvas.height = img.naturalHeight || img.height || 140;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");
  ctx.drawImage(img, 0, 0);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Failed to encode signature PNG."))),
      "image/png"
    );
  });
  return {
    bytes: new Uint8Array(await blob.arrayBuffer()),
    width: canvas.width,
    height: canvas.height,
  };
}

export function SignPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [targetPage, setTargetPage] = useState(1);
  const [pagePreviewUrl, setPagePreviewUrl] = useState<string>("");
  const [renderingPreview, setRenderingPreview] = useState(false);

  const [sigMode, setSigMode] = useState<SigMode>("draw");
  const [inkColor, setInkColor] = useState<"#09090b" | "#1d4ed8">("#09090b");
  const [typedName, setTypedName] = useState("Bhavya Sharma");
  const [uploadedSigUrl, setUploadedSigUrl] = useState<string>("");
  const [drawnSigUrl, setDrawnSigUrl] = useState<string>("");
  const [hasDrawn, setHasDrawn] = useState(false);

  const [posX, setPosX] = useState(72); // % center X
  const [posY, setPosY] = useState(82); // % center Y
  const [sigWidthPct, setSigWidthPct] = useState(24); // % of page width
  const [includeDate, setIncludeDate] = useState(false);
  const [dateText, setDateText] = useState(() =>
    new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  );

  const [processing, setProcessing] = useState(false);
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);

  const padRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const previewBoxRef = useRef<HTMLDivElement>(null);
  const draggingSigRef = useRef(false);

  const loadPagePreview = async (pdfBytes: Uint8Array, pageNum: number) => {
    setRenderingPreview(true);
    try {
      const pages = await renderPdfPagesToJpeg(pdfBytes, {
        scale: 1.2,
        quality: 0.85,
        pageNumbers: [pageNum],
      });
      if (pages[0]) {
        setPagePreviewUrl(pages[0].dataUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to render page preview.");
    } finally {
      setRenderingPreview(false);
    }
  };

  const handlePdfSelected = async (files: File[]) => {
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
      setTargetPage(1);
      await loadPagePreview(loaded.bytes, 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load PDF.");
    }
  };

  // Signature Pad drawing handlers
  const getPadPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = padRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const onPadDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = padRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPadPoint(e);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const onPadMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = padRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;
    const pt = getPadPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    setHasDrawn(true);
  };

  const onPadUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (padRef.current) {
      setDrawnSigUrl(padRef.current.toDataURL("image/png"));
      setResultBytes(null);
    }
  };

  const clearPad = () => {
    const canvas = padRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasDrawn(false);
    setDrawnSigUrl("");
    setResultBytes(null);
  };

  const handleUploadSig = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const invalid = validateImageFile(f);
    if (invalid) {
      setError(invalid);
      return;
    }
    setError(null);
    setResultBytes(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUploadedSigUrl(reader.result);
      }
    };
    reader.readAsDataURL(f);
  };

  const activeSignatureDataUrl =
    sigMode === "draw"
      ? hasDrawn
        ? drawnSigUrl
        : ""
      : sigMode === "type"
        ? typedName.trim()
          ? typedTextToPngDataUrl(typedName, inkColor)
          : ""
        : uploadedSigUrl;

  const moveSignatureFromPointer = (clientX: number, clientY: number) => {
    const box = previewBoxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(6, Math.min(94, ((clientY - rect.top) / rect.height) * 100));
    setPosX(Math.round(xPct));
    setPosY(Math.round(yPct));
    setResultBytes(null);
  };

  const handleSignPdf = async () => {
    if (!bytes || !activeSignatureDataUrl) {
      setError("Please create or upload a signature first.");
      return;
    }
    setError(null);
    setProcessing(true);

    try {
      const { bytes: sigBytes, width: sigW, height: sigH } = await dataUrlToPngBytes(
        activeSignatureDataUrl
      );
      const pdfDoc = await PDFDocument.load(bytes);
      const embeddedSig = await pdfDoc.embedPng(sigBytes);
      const page = pdfDoc.getPages()[targetPage - 1];
      const { width: pageW, height: pageH } = page.getSize();

      const drawW = pageW * (sigWidthPct / 100);
      const drawH = drawW * (sigH / Math.max(1, sigW));
      const rawX = pageW * (posX / 100) - drawW / 2;
      const rawTop = pageH * (posY / 100) - drawH / 2;
      const x = Math.max(8, Math.min(pageW - drawW - 8, rawX));
      const y = Math.max(includeDate ? 24 : 8, Math.min(pageH - drawH - 8, pageH - rawTop - drawH));

      page.drawImage(embeddedSig, { x, y, width: drawW, height: drawH });

      if (includeDate && dateText.trim()) {
        const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const label = dateText.trim();
        const fontSize = 9.5;
        const textW = font.widthOfTextAtSize(label, fontSize);
        page.drawText(label, {
          x: x + (drawW - textW) / 2,
          y: Math.max(6, y - 12),
          size: fontSize,
          font,
          color: rgb(0.25, 0.28, 0.35),
        });
      }

      const out = await pdfDoc.save({ useObjectStreams: true });
      setResultBytes(out);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign PDF.");
    } finally {
      setProcessing(false);
    }
  };

  const handleResetAll = () => {
    setFile(null);
    setBytes(null);
    setPageCount(0);
    setPagePreviewUrl("");
    setResultBytes(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <FileDropZone
          accept=".pdf,application/pdf"
          label="Drop a PDF document to sign"
          hint="Draw, type, or upload your signature and stamp it locally in your browser."
          onFilesSelected={handlePdfSelected}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Controls */}
          <div className="space-y-5 lg:col-span-5">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/50">
              <div className="flex min-w-0 items-center gap-2.5">
                <FileText className="h-4 w-4 shrink-0 text-rose-500" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-zinc-950 dark:text-zinc-50">
                    {file.name}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {pageCount} pages · {formatBytes(file.size)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <RotateCcw className="h-3 w-3" />
                Change
              </button>
            </div>

            {/* Signature Mode Tabs */}
            <div className="space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900">
                {[
                  { id: "draw", label: "Draw", icon: PenTool },
                  { id: "type", label: "Type", icon: Type },
                  { id: "upload", label: "Upload", icon: Upload },
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setSigMode(tab.id as SigMode);
                        setResultBytes(null);
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold ${
                        sigMode === tab.id
                          ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50"
                          : "text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {sigMode !== "upload" && (
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-600 dark:text-zinc-400">
                    Ink Color:
                  </span>
                  <div className="flex gap-2">
                    {[
                      { hex: "#09090b" as const, label: "Black" },
                      { hex: "#1d4ed8" as const, label: "Blue" },
                    ].map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => setInkColor(c.hex)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                          inkColor === c.hex
                            ? "border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                            : "border-zinc-200 dark:border-zinc-700"
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {sigMode === "draw" && (
                <div className="space-y-2">
                  <canvas
                    ref={padRef}
                    width={460}
                    height={150}
                    onPointerDown={onPadDown}
                    onPointerMove={onPadMove}
                    onPointerUp={onPadUp}
                    onPointerLeave={onPadUp}
                    className="h-36 w-full touch-none rounded-xl border border-dashed border-zinc-300 bg-white dark:border-zinc-700"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-zinc-500">
                      Draw with mouse, trackpad, or finger
                    </span>
                    <button
                      type="button"
                      onClick={clearPad}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200"
                    >
                      <Eraser className="h-3.5 w-3.5" />
                      Clear
                    </button>
                  </div>
                </div>
              )}

              {sigMode === "type" && (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={typedName}
                    onChange={(e) => {
                      setTypedName(e.target.value);
                      setResultBytes(null);
                    }}
                    placeholder="Type your full name..."
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  />
                  {activeSignatureDataUrl && (
                    <div className="rounded-xl border border-zinc-200 bg-white p-2 text-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={activeSignatureDataUrl}
                        alt="Typed signature preview"
                        className="mx-auto h-16 object-contain"
                      />
                    </div>
                  )}
                </div>
              )}

              {sigMode === "upload" && (
                <div className="space-y-2">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                    onChange={handleUploadSig}
                    className="block w-full text-xs text-zinc-600 file:mr-3 file:rounded-lg file:border file:border-zinc-200 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold dark:text-zinc-400 dark:file:border-zinc-700 dark:file:bg-zinc-900 dark:file:text-zinc-100"
                  />
                  {uploadedSigUrl && (
                    <div className="rounded-xl border border-zinc-200 bg-white p-2 text-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={uploadedSigUrl}
                        alt="Uploaded signature preview"
                        className="mx-auto h-16 object-contain"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Placement & Date Options */}
            <div className="space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              {pageCount > 1 && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Page to Sign (1 – {pageCount})
                  </label>
                  <select
                    value={targetPage}
                    onChange={(e) => {
                      const nextPage = Number(e.target.value);
                      setTargetPage(nextPage);
                      setResultBytes(null);
                      if (bytes) void loadPagePreview(bytes, nextPage);
                    }}
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  >
                    {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
                      <option key={p} value={p}>
                        Page {p}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Signature Size ({sigWidthPct}% page width)
                </label>
                <input
                  type="range"
                  min={12}
                  max={45}
                  value={sigWidthPct}
                  onChange={(e) => {
                    setSigWidthPct(Number(e.target.value));
                    setResultBytes(null);
                  }}
                  className="w-full accent-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Horizontal ({posX}%)
                  </label>
                  <input
                    type="range"
                    min={10}
                    max={90}
                    value={posX}
                    onChange={(e) => {
                      setPosX(Number(e.target.value));
                      setResultBytes(null);
                    }}
                    className="w-full accent-blue-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Vertical ({posY}%)
                  </label>
                  <input
                    type="range"
                    min={8}
                    max={92}
                    value={posY}
                    onChange={(e) => {
                      setPosY(Number(e.target.value));
                      setResultBytes(null);
                    }}
                    className="w-full accent-blue-600"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  <input
                    type="checkbox"
                    checked={includeDate}
                    onChange={(e) => {
                      setIncludeDate(e.target.checked);
                      setResultBytes(null);
                    }}
                    className="rounded accent-blue-600"
                  />
                  Add date stamp below signature
                </label>
                {includeDate && (
                  <input
                    type="text"
                    value={dateText}
                    onChange={(e) => {
                      setDateText(e.target.value);
                      setResultBytes(null);
                    }}
                    className="h-8 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                  />
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignPdf}
              disabled={processing || !activeSignatureDataUrl}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              {processing ? "Embedding Signature..." : "Sign & Build PDF"}
            </button>
          </div>

          {/* Right Interactive Page Placement Preview */}
          <div className="space-y-2 lg:col-span-7">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Click or Drag on Page {targetPage} to Position Signature
              </p>
              {renderingPreview && (
                <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Rendering...
                </span>
              )}
            </div>

            <div
              ref={previewBoxRef}
              onPointerDown={(e) => {
                draggingSigRef.current = true;
                moveSignatureFromPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (draggingSigRef.current) {
                  moveSignatureFromPointer(e.clientX, e.clientY);
                }
              }}
              onPointerUp={() => {
                draggingSigRef.current = false;
              }}
              onPointerLeave={() => {
                draggingSigRef.current = false;
              }}
              className="relative cursor-crosshair select-none overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800"
            >
              {pagePreviewUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={pagePreviewUrl}
                  alt={`PDF page ${targetPage} preview`}
                  draggable={false}
                  className="block h-auto w-full"
                />
              ) : (
                <div className="flex h-96 items-center justify-center text-xs text-zinc-400">
                  Rendering PDF page preview...
                </div>
              )}

              {activeSignatureDataUrl && pagePreviewUrl && (
                <div
                  style={{
                    left: `${posX}%`,
                    top: `${posY}%`,
                    width: `${sigWidthPct}%`,
                    transform: "translate(-50%, -50%)",
                  }}
                  className="pointer-events-none absolute rounded border border-dashed border-blue-500 bg-blue-50/15 p-1 text-center"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeSignatureDataUrl}
                    alt="Placed signature preview"
                    className="h-auto w-full object-contain"
                  />
                  {includeDate && dateText.trim() && (
                    <span className="block text-[10px] font-medium text-zinc-700">
                      {dateText}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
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
              Signed PDF ready ({formatBytes(resultBytes.length)})
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Signature embedded locally on Page {targetPage}.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadPdfBytes(
                resultBytes,
                `${file.name.replace(/\.pdf$/i, "")}-signed.pdf`
              )
            }
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" />
            Download Signed PDF
          </button>
        </div>
      )}
    </div>
  );
}

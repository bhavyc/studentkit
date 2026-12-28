"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import { Download, FileImage, Printer, RotateCcw, Upload } from "lucide-react";
import { downloadBlob } from "@/lib/pdf-utils";

type AspectPresetId =
  | "passport-35x45"
  | "visa-2x2"
  | "square"
  | "4x3"
  | "16x9";

const ASPECT_PRESETS: Array<{
  id: AspectPresetId;
  label: string;
  ratioW: number;
  ratioH: number;
  outW: number;
  outH: number;
  mmW: number;
  mmH: number;
}> = [
  {
    id: "passport-35x45",
    label: "Passport (35×45 mm)",
    ratioW: 35,
    ratioH: 45,
    outW: 413,
    outH: 531,
    mmW: 35,
    mmH: 45,
  },
  {
    id: "visa-2x2",
    label: "US / Visa (2×2 in)",
    ratioW: 1,
    ratioH: 1,
    outW: 600,
    outH: 600,
    mmW: 50.8,
    mmH: 50.8,
  },
  {
    id: "square",
    label: "1:1 Profile Square",
    ratioW: 1,
    ratioH: 1,
    outW: 800,
    outH: 800,
    mmW: 45,
    mmH: 45,
  },
  {
    id: "4x3",
    label: "4:3 Standard Slide",
    ratioW: 4,
    ratioH: 3,
    outW: 1200,
    outH: 900,
    mmW: 60,
    mmH: 45,
  },
  {
    id: "16x9",
    label: "16:9 Widescreen",
    ratioW: 16,
    ratioH: 9,
    outW: 1280,
    outH: 720,
    mmW: 80,
    mmH: 45,
  },
];

const MAX_FILE_BYTES = 15 * 1024 * 1024;

export function ImageCropperPassportTool() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [fileName, setFileName] = useState("photo");
  const [presetId, setPresetId] = useState<AspectPresetId>("passport-35x45");
  const [zoom, setZoom] = useState(1.1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [bgHex, setBgHex] = useState("#ffffff");
  const [outputFormat, setOutputFormat] = useState<"image/jpeg" | "image/png">(
    "image/jpeg"
  );
  const [sheetCopies, setSheetCopies] = useState(8);
  const [error, setError] = useState<string | null>(null);
  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const preset = useMemo(
    () => ASPECT_PRESETS.find((p) => p.id === presetId) ?? ASPECT_PRESETS[0],
    [presetId]
  );

  function renderCroppedToCanvas(canvas: HTMLCanvasElement, img: HTMLImageElement) {
    canvas.width = preset.outW;
    canvas.height = preset.outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Base cover scale to fill output box nicely at zoom=1
    const rad = (rotationDeg * Math.PI) / 180;
    const coverScale = Math.max(
      canvas.width / img.width,
      canvas.height / img.height
    );
    const drawScale = coverScale * zoom;

    ctx.save();
    ctx.translate(
      canvas.width / 2 + (offsetX / 100) * canvas.width * 0.5,
      canvas.height / 2 + (offsetY / 100) * canvas.height * 0.5
    );
    ctx.rotate(rad);
    ctx.scale(drawScale, drawScale);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    ctx.restore();
  }

  useEffect(() => {
    if (!loadedImage || !previewCanvasRef.current) return;
    renderCroppedToCanvas(previewCanvasRef.current, loadedImage);
  });

  function handleUpload(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid JPG, PNG, or WebP image file.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError("Image is larger than 15 MB. Please choose a smaller photo.");
      return;
    }

    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      if (imageSrc) URL.revokeObjectURL(imageSrc);
      setImageSrc(url);
      setLoadedImage(img);
      setFileName(file.name.replace(/\.[^.]+$/, ""));
      setZoom(1.05);
      setOffsetX(0);
      setOffsetY(0);
      setRotationDeg(0);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError("Failed to decode image inside your browser.");
    };
    img.src = url;
  }

  function handleDownloadSingle() {
    if (!loadedImage) return;
    const exportCanvas = document.createElement("canvas");
    renderCroppedToCanvas(exportCanvas, loadedImage);
    exportCanvas.toBlob(
      (blob) => {
        if (!blob) return;
        const ext = outputFormat === "image/png" ? "png" : "jpg";
        downloadBlob(blob, `${fileName}-${preset.id}.${ext}`);
      },
      outputFormat,
      0.94
    );
  }

  function handleDownloadA4Sheet() {
    if (!loadedImage) return;
    const exportCanvas = document.createElement("canvas");
    renderCroppedToCanvas(exportCanvas, loadedImage);
    const dataUrl = exportCanvas.toDataURL("image/jpeg", 0.95);

    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageW = 210;
    const gap = 6;
    const photoW = preset.mmW;
    const photoH = preset.mmH;
    const cols = Math.max(1, Math.floor((pageW - 20 + gap) / (photoW + gap)));
    const gridW = cols * photoW + (cols - 1) * gap;
    const startX = (pageW - gridW) / 2;
    let x = startX;
    let y = 18;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `StudentKit Print Sheet — ${preset.label} (${sheetCopies} copies, A4 100% scale)`,
      pageW / 2,
      11,
      { align: "center" }
    );

    for (let i = 0; i < sheetCopies; i++) {
      if (y + photoH > 282) {
        doc.addPage();
        y = 18;
        x = startX;
      }
      doc.addImage(dataUrl, "JPEG", x, y, photoW, photoH);
      doc.setDrawColor(180, 180, 190);
      doc.setLineWidth(0.2);
      doc.rect(x, y, photoW, photoH);

      x += photoW + gap;
      if (x + photoW > pageW - startX + 1) {
        x = startX;
        y += photoH + gap;
      }
    }

    downloadBlob(doc.output("blob"), `${fileName}-a4-print-sheet.pdf`);
  }

  return (
    <div className="space-y-6">
      {/* Upload & Presets Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleUpload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Upload className="h-3.5 w-3.5" />
            {loadedImage ? "Change Photo" : "Upload Photo"}
          </button>

          <select
            value={presetId}
            onChange={(e) => setPresetId(e.target.value as AspectPresetId)}
            aria-label="Crop aspect preset"
            className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
          >
            {ASPECT_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label} ({p.outW}×{p.outH}px)
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!loadedImage}
            onClick={() => {
              setZoom(1.05);
              setOffsetX(0);
              setOffsetY(0);
              setRotationDeg(0);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Framing
          </button>
          <button
            type="button"
            disabled={!loadedImage}
            onClick={handleDownloadSingle}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <Download className="h-3.5 w-3.5" />
            Download Image
          </button>
          <button
            type="button"
            disabled={!loadedImage}
            onClick={handleDownloadA4Sheet}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
          >
            <Printer className="h-3.5 w-3.5" />
            A4 Print Sheet PDF
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      )}

      {!loadedImage ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 px-6 py-16 text-center transition-colors hover:border-blue-500 hover:bg-blue-50/30 dark:border-zinc-700 dark:bg-zinc-900/30"
        >
          <FileImage className="h-10 w-10 text-zinc-400" />
          <p className="mt-3 text-sm font-bold text-zinc-900 dark:text-zinc-100">
            Click to upload a portrait or image locally
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Crop exact Passport (35×45mm), US Visa (2×2&quot;), or Square photos and export an A4 print sheet — zero server uploads.
          </p>
        </button>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Controls */}
          <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-950">
            <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
              Framing &amp; Export Settings
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <div className="mb-1 flex justify-between font-medium text-zinc-600 dark:text-zinc-400">
                  <span>Zoom</span>
                  <span className="font-mono">{zoom.toFixed(2)}×</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between font-medium text-zinc-600 dark:text-zinc-400">
                  <span>Horizontal Pan</span>
                  <span className="font-mono">{offsetX}%</span>
                </div>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={offsetX}
                  onChange={(e) => setOffsetX(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between font-medium text-zinc-600 dark:text-zinc-400">
                  <span>Vertical Pan</span>
                  <span className="font-mono">{offsetY}%</span>
                </div>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={offsetY}
                  onChange={(e) => setOffsetY(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between font-medium text-zinc-600 dark:text-zinc-400">
                  <span>Straighten / Rotate</span>
                  <span className="font-mono">{rotationDeg}°</span>
                </div>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={rotationDeg}
                  onChange={(e) => setRotationDeg(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Backdrop Fill
                </label>
                <input
                  type="color"
                  value={bgHex}
                  onChange={(e) => setBgHex(e.target.value)}
                  className="h-9 w-full cursor-pointer rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Image Format
                </label>
                <select
                  value={outputFormat}
                  onChange={(e) =>
                    setOutputFormat(e.target.value as "image/jpeg" | "image/png")
                  }
                  className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <option value="image/jpeg">JPG (Portal Standard)</option>
                  <option value="image/png">PNG (Lossless)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Copies on A4 Print Sheet PDF
              </label>
              <select
                value={sheetCopies}
                onChange={(e) => setSheetCopies(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
              >
                {[4, 6, 8, 12, 16].map((n) => (
                  <option key={n} value={n}>
                    {n} photos on A4 PDF
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Live Canvas Preview */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-100/80 p-6 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900/50">
            <canvas
              ref={previewCanvasRef}
              className="max-h-96 max-w-full rounded-lg border border-zinc-300 bg-white shadow-md dark:border-zinc-700"
            />
            <p className="mt-3 font-mono text-[11px] text-zinc-500">
              Output: {preset.outW} × {preset.outH} px ({preset.label})
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

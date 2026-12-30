"use client";

import { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import { Download, RotateCw, Upload } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import { getBestTextHex, rgbToHex, rgbToHsl } from "@/lib/color-utils";
import { downloadBlob } from "@/lib/pdf-utils";

const MAX_IMG_BYTES = 15 * 1024 * 1024;

export function CanvasImageSuiteTool({ slug }: { slug: string }) {
  if (slug === "favicon-app-icon-generator") {
    return <FaviconGeneratorPanel />;
  }
  return <ImageCanvasWorkbench slug={slug} />;
}

function FaviconGeneratorPanel() {
  const [text, setText] = useState("SK");
  const [bgHex, setBgHex] = useState("#2563eb");
  const [fgHex, setFgHex] = useState("#ffffff");
  const [radiusPct, setRadiusPct] = useState(24);
  const [busy, setBusy] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 256, 256);

    const r = (radiusPct / 100) * 128;
    ctx.fillStyle = bgHex;
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(256 - r, 0);
    ctx.quadraticCurveTo(256, 0, 256, r);
    ctx.lineTo(256, 256 - r);
    ctx.quadraticCurveTo(256, 256, 256 - r, 256);
    ctx.lineTo(r, 256);
    ctx.quadraticCurveTo(0, 256, 0, 256 - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = fgHex;
    ctx.font = "bold 124px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text.slice(0, 3) || "A", 128, 134);
  }, [text, bgHex, fgHex, radiusPct]);

  async function handleExportZip() {
    setBusy(true);
    try {
      const zip = new JSZip();
      const sizes = [16, 32, 64, 180, 192, 512];
      for (const sz of sizes) {
        const off = document.createElement("canvas");
        off.width = sz;
        off.height = sz;
        const ctx = off.getContext("2d");
        if (ctx && canvasRef.current) {
          ctx.drawImage(canvasRef.current, 0, 0, sz, sz);
          const blob = await new Promise<Blob | null>((res) => off.toBlob(res, "image/png"));
          if (blob) zip.file(`icon-${sz}x${sz}.png`, blob);
        }
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      downloadBlob(zipBlob, "studentkit-favicon-pack.zip");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 lg:col-span-6 dark:border-zinc-800 dark:bg-zinc-950">
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-500">Monogram / Emoji (1–3 chars)</label>
          <input type="text" maxLength={3} value={text} onChange={(e) => setText(e.target.value)} className="h-10 w-full rounded-xl border bg-zinc-50 px-3 font-mono text-base font-bold dark:border-zinc-700 dark:bg-zinc-900" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-500">Background</label>
            <input type="color" value={bgHex} onChange={(e) => setBgHex(e.target.value)} className="h-9 w-full rounded-lg border p-0.5" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-zinc-500">Text Color</label>
            <input type="color" value={fgHex} onChange={(e) => setFgHex(e.target.value)} className="h-9 w-full rounded-lg border p-0.5" />
          </div>
        </div>
        <div className="text-xs">
          <div className="mb-1 flex justify-between"><span>Corner Radius</span><span className="font-mono">{radiusPct}%</span></div>
          <input type="range" min={0} max={100} value={radiusPct} onChange={(e) => setRadiusPct(Number(e.target.value))} className="w-full accent-blue-600" />
        </div>
        <button type="button" disabled={busy} onClick={() => void handleExportZip()} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950">
          <Download className="h-4 w-4" />
          {busy ? "Building Icon Pack..." : "Download Favicon Pack (.zip)"}
        </button>
      </div>
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-6 lg:col-span-6 dark:border-zinc-800 dark:bg-zinc-900">
        <canvas ref={canvasRef} className="h-40 w-40 rounded-2xl shadow-md" />
        <p className="text-xs text-zinc-500">Generates 16, 32, 64, 180 (Apple), 192 &amp; 512 px PNGs locally</p>
      </div>
    </div>
  );
}

function ImageCanvasWorkbench({ slug }: { slug: string }) {
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("image");
  const [error, setError] = useState<string | null>(null);

  // Format / Filter / Transform states
  const [outFmt, setOutFmt] = useState<"image/png" | "image/jpeg" | "image/webp">("image/png");
  const [grayscale, setGrayscale] = useState(slug === "image-filters-grayscale" ? 100 : 0);
  const [sepia, setSepia] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [rotDeg, setRotDeg] = useState(0);
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [watermarkText, setWatermarkText] = useState("STUDENTKIT.DEV");
  const [watermarkAlpha, setWatermarkAlpha] = useState(0.35);
  const [topCaption, setTopCaption] = useState("WHEN THE CODE COMPILES");
  const [bottomCaption, setBottomCaption] = useState("ON THE FIRST TRY");
  const [padAspect, setPadAspect] = useState<"1:1" | "16:9" | "4:5">("1:1");
  const [padColor, setPadColor] = useState("#0f172a");
  const [pickedHex, setPickedHex] = useState<string>("#2563eb");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  function drawToCanvas(canvas: HTMLCanvasElement, img: HTMLImageElement) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (slug === "aspect-ratio-padding-maker") {
      const targetRatio = padAspect === "1:1" ? 1 : padAspect === "16:9" ? 16 / 9 : 4 / 5;
      const baseW = Math.max(img.width, Math.round(img.height * targetRatio));
      const baseH = Math.round(baseW / targetRatio);
      canvas.width = baseW;
      canvas.height = baseH;
      ctx.fillStyle = padColor;
      ctx.fillRect(0, 0, baseW, baseH);
      const scale = Math.min((baseW * 0.92) / img.width, (baseH * 0.92) / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (baseW - dw) / 2, (baseH - dh) / 2, dw, dh);
      return;
    }

    const rad = (rotDeg * Math.PI) / 180;
    const swapDims = Math.abs(rotDeg % 180) === 90;
    canvas.width = swapDims ? img.height : img.width;
    canvas.height = swapDims ? img.width : img.height;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (outFmt === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.save();
    ctx.filter = `grayscale(${grayscale}%) sepia(${sepia}%) brightness(${brightness}%) contrast(${contrast}%)`;
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(rad);
    ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    ctx.restore();

    if (slug === "image-watermark-tool" && watermarkText.trim()) {
      ctx.save();
      ctx.globalAlpha = watermarkAlpha;
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 2;
      const fSize = Math.max(20, Math.round(canvas.width * 0.055));
      ctx.font = `bold ${fSize}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(-0.35);
      ctx.strokeText(watermarkText, 0, 0);
      ctx.fillText(watermarkText, 0, 0);
      ctx.restore();
    }

    if (slug === "meme-caption-maker") {
      const fSize = Math.max(24, Math.round(canvas.width * 0.075));
      ctx.font = `900 ${fSize}px Impact, system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = Math.max(3, fSize * 0.12);
      if (topCaption.trim()) {
        ctx.strokeText(topCaption.toUpperCase(), canvas.width / 2, fSize + 14, canvas.width * 0.92);
        ctx.fillText(topCaption.toUpperCase(), canvas.width / 2, fSize + 14, canvas.width * 0.92);
      }
      if (bottomCaption.trim()) {
        ctx.strokeText(bottomCaption.toUpperCase(), canvas.width / 2, canvas.height - 20, canvas.width * 0.92);
        ctx.fillText(bottomCaption.toUpperCase(), canvas.width / 2, canvas.height - 20, canvas.width * 0.92);
      }
    }
  }

  useEffect(() => {
    if (loadedImg && canvasRef.current) {
      drawToCanvas(canvasRef.current, loadedImg);
    }
  });

  function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Please choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_IMG_BYTES) {
      setError("Image exceeds 15 MB browser limit.");
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      setLoadedImg(img);
      setFileName(file.name.replace(/\.[^.]+$/, ""));
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError("Unable to decode image file.");
    };
    img.src = url;
  }

  function handleCanvasClick(e: React.MouseEvent<HTMLCanvasElement>) {
    if (slug !== "image-color-picker-eyedropper" || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const pixel = ctx.getImageData(Math.max(0, x), Math.max(0, y), 1, 1).data;
    setPickedHex(rgbToHex({ r: pixel[0], g: pixel[1], b: pixel[2] }));
  }

  function handleDownload() {
    if (!loadedImg) return;
    const out = document.createElement("canvas");
    drawToCanvas(out, loadedImg);
    out.toBlob(
      (blob) => {
        if (!blob) return;
        const ext = outFmt === "image/png" ? "png" : outFmt === "image/webp" ? "webp" : "jpg";
        downloadBlob(blob, `${fileName}-${slug}.${ext}`);
      },
      outFmt,
      0.92
    );
  }

  const pickedHsl = rgbToHsl({
    r: parseInt(pickedHex.slice(1, 3), 16) || 0,
    g: parseInt(pickedHex.slice(3, 5), 16) || 0,
    b: parseInt(pickedHex.slice(5, 7), 16) || 0,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="flex flex-wrap items-center gap-2">
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ""; }} />
          <button type="button" onClick={() => fileInputRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950">
            <Upload className="h-3.5 w-3.5" />
            {loadedImg ? "Change Image" : "Upload Local Image"}
          </button>

          {slug === "image-format-converter" && (
            <select value={outFmt} onChange={(e) => setOutFmt(e.target.value as typeof outFmt)} className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-900">
              <option value="image/png">Convert to PNG</option>
              <option value="image/jpeg">Convert to JPG</option>
              <option value="image/webp">Convert to WebP</option>
            </select>
          )}
        </div>

        {slug !== "image-color-picker-eyedropper" && (
          <button type="button" disabled={!loadedImg} onClick={handleDownload} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40">
            <Download className="h-3.5 w-3.5" />
            Download Output
          </button>
        )}
      </div>

      {error && <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs text-rose-800">{error}</div>}

      {!loadedImg ? (
        <button type="button" onClick={() => fileInputRef.current?.click()} className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 py-14 text-center hover:border-blue-500 dark:border-zinc-700 dark:bg-zinc-900/30">
          <Upload className="h-8 w-8 text-zinc-400" />
          <p className="mt-2 text-sm font-bold">Select a JPG, PNG, or WebP image from your device</p>
          <p className="mt-1 text-xs text-zinc-500">Processed locally via HTML5 Canvas — zero server uploads.</p>
        </button>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-950">
            {slug === "image-filters-grayscale" && (
              <div className="space-y-3 text-xs">
                {[
                  { l: "Grayscale", v: grayscale, s: setGrayscale, max: 100 },
                  { l: "Sepia", v: sepia, s: setSepia, max: 100 },
                  { l: "Brightness", v: brightness, s: setBrightness, max: 200 },
                  { l: "Contrast", v: contrast, s: setContrast, max: 200 },
                ].map((c) => (
                  <div key={c.l}>
                    <div className="flex justify-between font-medium"><span>{c.l}</span><span className="font-mono">{c.v}%</span></div>
                    <input type="range" min={0} max={c.max} value={c.v} onChange={(e) => c.s(Number(e.target.value))} className="w-full accent-blue-600" />
                  </div>
                ))}
              </div>
            )}

            {slug === "image-rotate-flip" && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setRotDeg((d) => (d + 90) % 360)} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium dark:border-zinc-700"><RotateCw className="h-3.5 w-3.5" /> +90° ({rotDeg}°)</button>
                  <button type="button" onClick={() => setFlipX((v) => !v)} className="rounded-lg border px-3 py-1.5 text-xs font-medium dark:border-zinc-700">Flip Horizontal</button>
                  <button type="button" onClick={() => setFlipY((v) => !v)} className="rounded-lg border px-3 py-1.5 text-xs font-medium dark:border-zinc-700">Flip Vertical</button>
                </div>
              </div>
            )}

            {slug === "image-watermark-tool" && (
              <div className="space-y-3 text-xs">
                <input type="text" value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} className="h-9 w-full rounded-lg border bg-zinc-50 px-3 dark:border-zinc-700 dark:bg-zinc-900" placeholder="Watermark text..." />
                <div>
                  <div className="flex justify-between"><span>Opacity</span><span>{Math.round(watermarkAlpha * 100)}%</span></div>
                  <input type="range" min={0.1} max={0.9} step={0.05} value={watermarkAlpha} onChange={(e) => setWatermarkAlpha(Number(e.target.value))} className="w-full accent-blue-600" />
                </div>
              </div>
            )}

            {slug === "meme-caption-maker" && (
              <div className="space-y-3">
                <input type="text" value={topCaption} onChange={(e) => setTopCaption(e.target.value)} placeholder="Top caption..." className="h-9 w-full rounded-lg border bg-zinc-50 px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
                <input type="text" value={bottomCaption} onChange={(e) => setBottomCaption(e.target.value)} placeholder="Bottom caption..." className="h-9 w-full rounded-lg border bg-zinc-50 px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
              </div>
            )}

            {slug === "aspect-ratio-padding-maker" && (
              <div className="space-y-3">
                <select value={padAspect} onChange={(e) => setPadAspect(e.target.value as typeof padAspect)} className="h-9 w-full rounded-lg border px-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-900">
                  <option value="1:1">1:1 Square Frame</option>
                  <option value="4:5">4:5 Portrait Frame</option>
                  <option value="16:9">16:9 Widescreen Frame</option>
                </select>
                <input type="color" value={padColor} onChange={(e) => setPadColor(e.target.value)} className="h-9 w-full rounded-lg border p-0.5" />
              </div>
            )}

            {slug === "image-color-picker-eyedropper" && (
              <div className="space-y-3">
                <p className="text-xs text-zinc-500">Click anywhere on the image preview to sample exact pixel color.</p>
                <div className="flex items-center justify-between rounded-xl p-4" style={{ backgroundColor: pickedHex, color: getBestTextHex(pickedHex) }}>
                  <div>
                    <div className="font-mono text-lg font-bold uppercase">{pickedHex}</div>
                    <div className="font-mono text-xs opacity-90">hsl({pickedHsl.h}°, {pickedHsl.s}%, {pickedHsl.l}%)</div>
                  </div>
                  <CopyButton text={pickedHex} label="Copy HEX" />
                </div>
              </div>
            )}

            {slug === "image-format-converter" && (
              <div className="text-xs text-zinc-600 dark:text-zinc-400">
                Original dimensions: <strong className="font-mono">{loadedImg.width} × {loadedImg.height} px</strong>. Click Download Output to save cleanly in your chosen format.
              </div>
            )}
          </div>

          <div className="flex items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-100 p-4 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900">
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              className={`max-h-96 max-w-full rounded-lg shadow-sm ${slug === "image-color-picker-eyedropper" ? "cursor-crosshair" : ""}`}
            />
          </div>
        </div>
      )}
    </div>
  );
}

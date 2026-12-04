"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, RotateCcw } from "lucide-react";
import { downloadBlob } from "@/lib/pdf-utils";

export function QrCodeGeneratorTool() {
  const [text, setText] = useState("https://studentkit.pages.dev");
  const [size, setSize] = useState(320);
  const [fgColor, setFgColor] = useState("#09090b");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [level, setLevel] = useState<"L" | "M" | "Q" | "H">("M");
  const [pngUrl, setPngUrl] = useState<string>("");
  const [svgMarkup, setSvgMarkup] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const hasContent = text.trim().length > 0;

  useEffect(() => {
    let active = true;
    const content = text.trim();
    if (!content) {
      return;
    }

    const opts = {
      width: size,
      margin: 2,
      errorCorrectionLevel: level,
      color: { dark: fgColor, light: bgColor },
    };

    Promise.all([
      QRCode.toDataURL(content, opts),
      QRCode.toString(content, { ...opts, type: "svg" }),
    ])
      .then(([dataUrl, svg]) => {
        if (!active) return;
        setError(null);
        setPngUrl(dataUrl);
        setSvgMarkup(svg);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not generate QR code.");
      });

    return () => {
      active = false;
    };
  }, [text, size, fgColor, bgColor, level]);

  const downloadPng = () => {
    if (!pngUrl) return;
    const a = document.createElement("a");
    a.href = pngUrl;
    a.download = "studentkit-qr.png";
    a.click();
  };

  const downloadSvg = () => {
    if (!svgMarkup) return;
    downloadBlob(
      new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" }),
      "studentkit-qr.svg"
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            URL, Text, or Presentation Link
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder="Paste a Google Form link, GitHub repo URL, or plain text..."
            className="w-full rounded-xl border border-zinc-200 bg-white p-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              PNG Resolution ({size}px)
            </label>
            <select
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value={256}>256 × 256 px</option>
              <option value={320}>320 × 320 px</option>
              <option value={512}>512 × 512 px (Slides)</option>
              <option value={1024}>1024 × 1024 px (Print)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Error Correction
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as "L" | "M" | "Q" | "H")}
              className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="L">Low (7%)</option>
              <option value="M">Medium (15%)</option>
              <option value="Q">Quartile (25%)</option>
              <option value="H">High (30%)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Foreground Color
            </label>
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="h-10 w-full cursor-pointer rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Background Color
            </label>
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="h-10 w-full cursor-pointer rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            disabled={!hasContent || !pngUrl}
            onClick={downloadPng}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-40 dark:bg-white dark:text-zinc-950"
          >
            <Download className="h-4 w-4" />
            Download PNG
          </button>
          <button
            type="button"
            disabled={!hasContent || !svgMarkup}
            onClick={downloadSvg}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <Download className="h-4 w-4" />
            Download SVG
          </button>
          <button
            type="button"
            onClick={() => {
              setText("https://studentkit.pages.dev");
              setFgColor("#09090b");
              setBgColor("#ffffff");
              setLevel("M");
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-zinc-200 px-3 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-950/60">
        {error ? (
          <p className="text-xs text-rose-600">{error}</p>
        ) : hasContent && pngUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={pngUrl}
              alt="Generated QR Code"
              className="h-56 w-56 rounded-xl border border-zinc-200 bg-white p-2 shadow-2xs"
            />
            <p className="mt-3 text-xs text-zinc-500">
              Scannable offline QR preview ({level} correction)
            </p>
          </>
        ) : (
          <p className="text-xs text-zinc-500">Enter text or URL to preview QR code</p>
        )}
      </div>
    </div>
  );
}

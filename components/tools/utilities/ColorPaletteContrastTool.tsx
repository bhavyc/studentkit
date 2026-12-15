"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  Check,
  Copy,
  Download,
  ImagePlus,
  RotateCcw,
  Shuffle,
  Wand2,
  X,
} from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import {
  buildCssVariablesExport,
  buildTailwindCssExport,
  evaluateWcag,
  extractDominantColorsFromPixels,
  generateHarmonyPalette,
  generateShadeScale,
  getBestTextHex,
  hexToRgb,
  normalizeHex,
  rgbToHsl,
  suggestAccessibleForeground,
  type HarmonyMode,
} from "@/lib/color-utils";
import { downloadBlob } from "@/lib/pdf-utils";

const INITIAL_FG = "#0f172a";
const INITIAL_BG = "#f8fafc";
const INITIAL_SEED = "#2563eb";
const MAX_IMAGE_BYTES = 12 * 1024 * 1024;

type ExportFormat = "css" | "tailwind" | "json";

export function ColorPaletteContrastTool() {
  const [fgHex, setFgHex] = useState(INITIAL_FG);
  const [fgDraft, setFgDraft] = useState(INITIAL_FG);
  const [bgHex, setBgHex] = useState(INITIAL_BG);
  const [bgDraft, setBgDraft] = useState(INITIAL_BG);
  const [seedHex, setSeedHex] = useState(INITIAL_SEED);
  const [seedDraft, setSeedDraft] = useState(INITIAL_SEED);
  const [harmonyMode, setHarmonyMode] = useState<HarmonyMode>("analogous");
  const [customPalette, setCustomPalette] = useState<string[] | null>(null);
  const [exportFormat, setExportFormat] = useState<ExportFormat>("css");
  const [copiedSwatch, setCopiedSwatch] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [imageLabel, setImageLabel] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const wcag = useMemo(() => evaluateWcag(fgHex, bgHex), [fgHex, bgHex]);
  const scale = useMemo(() => generateShadeScale(seedHex), [seedHex]);
  const palette = useMemo(
    () => customPalette ?? generateHarmonyPalette(seedHex, harmonyMode),
    [customPalette, seedHex, harmonyMode]
  );

  const fgRgb = useMemo(() => hexToRgb(fgHex), [fgHex]);
  const fgHsl = useMemo(() => rgbToHsl(fgRgb), [fgRgb]);
  const bgRgb = useMemo(() => hexToRgb(bgHex), [bgHex]);
  const bgHsl = useMemo(() => rgbToHsl(bgRgb), [bgRgb]);

  const exportSnippet = useMemo(() => {
    if (exportFormat === "tailwind") return buildTailwindCssExport(scale);
    if (exportFormat === "json") {
      return JSON.stringify(
        {
          palette,
          scale: Object.fromEntries(scale.map((s) => [String(s.step), s.hex])),
        },
        null,
        2
      );
    }
    return buildCssVariablesExport(palette, scale);
  }, [exportFormat, palette, scale]);

  function applyFg(hex: string) {
    setFgHex(hex);
    setFgDraft(hex);
  }

  function applyBg(hex: string) {
    setBgHex(hex);
    setBgDraft(hex);
  }

  function applySeed(hex: string) {
    setSeedHex(hex);
    setSeedDraft(hex);
    setCustomPalette(null);
    setImageLabel(null);
  }

  function handleRandomize() {
    const h = Math.floor(Math.random() * 360);
    const s = 55 + Math.floor(Math.random() * 35);
    const l = 40 + Math.floor(Math.random() * 22);
    const canvas = `hsl(${h} ${s}% ${l}%)`;
    void canvas;
    // Convert HSL via rgb conversion helper indirectly using DOM-free math
    const c = (1 - Math.abs((2 * l) / 100 - 1)) * (s / 100);
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l / 100 - c / 2;
    let r1 = 0;
    let g1 = 0;
    let b1 = 0;
    if (h < 60) [r1, g1, b1] = [c, x, 0];
    else if (h < 120) [r1, g1, b1] = [x, c, 0];
    else if (h < 180) [r1, g1, b1] = [0, c, x];
    else if (h < 240) [r1, g1, b1] = [0, x, c];
    else if (h < 300) [r1, g1, b1] = [x, 0, c];
    else [r1, g1, b1] = [c, 0, x];
    const toHex = (v: number) =>
      Math.round((v + m) * 255)
        .toString(16)
        .padStart(2, "0");
    applySeed(`#${toHex(r1)}${toHex(g1)}${toHex(b1)}`);
  }

  async function handleCopyHex(hex: string) {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedSwatch(hex);
      window.setTimeout(() => {
        setCopiedSwatch((cur) => (cur === hex ? null : cur));
      }, 1500);
    } catch {
      // ignore clipboard restrictions
    }
  }

  function handleImageUpload(file: File | undefined) {
    if (!file) return;
    setImageError(null);
    if (!file.type.startsWith("image/")) {
      setImageError("Please select a valid JPG, PNG, or WebP image file.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setImageError("Image exceeds 12 MB limit. Choose a smaller screenshot or photo.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      try {
        const maxSide = 160;
        const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          setImageError("Canvas 2D context unavailable in this browser.");
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const extracted = extractDominantColorsFromPixels(imageData.data, 5);
        if (extracted.length === 0) {
          setImageError("Could not extract visible opaque colors from that image.");
          return;
        }
        setSeedHex(extracted[0]);
        setSeedDraft(extracted[0]);
        setCustomPalette(extracted);
        setImageLabel(file.name);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setImageError("Unable to decode this image file in the browser.");
    };
    img.src = objectUrl;
  }

  function handleDownloadSvg() {
    const width = 900;
    const height = 220;
    const colW = width / palette.length;
    const rects = palette
      .map((hex, i) => {
        const x = i * colW;
        const labelFill = getBestTextHex(hex);
        return `<rect x="${x}" y="0" width="${colW}" height="${height}" fill="${hex}" />
<text x="${x + colW / 2}" y="${height - 28}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="16" font-weight="700" fill="${labelFill}">${hex.toUpperCase()}</text>`;
      })
      .join("\n");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
${rects}
</svg>`;
    downloadBlob(
      new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
      "studentkit-palette.svg"
    );
  }

  function handleReset() {
    applyFg(INITIAL_FG);
    applyBg(INITIAL_BG);
    applySeed(INITIAL_SEED);
    setHarmonyMode("analogous");
    setImageError(null);
  }

  return (
    <div className="space-y-6">
      {/* WCAG Contrast Checker Panel */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
              WCAG 2.1 Contrast Checker
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Check text readability, swap pairs, or auto-adjust text color to meet AA/AAA accessibility.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const prevFg = fgHex;
                applyFg(bgHex);
                applyBg(prevFg);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Swap FG / BG
            </button>
            {!wcag.aaNormal && (
              <button
                type="button"
                onClick={() => applyFg(suggestAccessibleForeground(fgHex, bgHex, 4.55))}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Wand2 className="h-3.5 w-3.5" />
                Auto-Fix AA (4.5:1)
              </button>
            )}
            {wcag.aaNormal && !wcag.aaaNormal && (
              <button
                type="button"
                onClick={() => applyFg(suggestAccessibleForeground(fgHex, bgHex, 7.05))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
              >
                <Wand2 className="h-3.5 w-3.5" />
                Boost to AAA (7:1)
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          {/* Controls & Metrics */}
          <div className="space-y-4 lg:col-span-6">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
                <label className="mb-1.5 block text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                  Text / Foreground Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={fgHex}
                    onChange={(e) => applyFg(e.target.value)}
                    aria-label="Foreground color picker"
                    className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-700"
                  />
                  <input
                    type="text"
                    value={fgDraft}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFgDraft(val);
                      const norm = normalizeHex(val);
                      if (norm) setFgHex(norm);
                    }}
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 font-mono text-xs uppercase dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
                <div className="mt-2 font-mono text-[11px] text-zinc-500">
                  rgb({fgRgb.r}, {fgRgb.g}, {fgRgb.b}) · hsl({fgHsl.h}°, {fgHsl.s}%, {fgHsl.l}%)
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
                <label className="mb-1.5 block text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                  Background Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={bgHex}
                    onChange={(e) => applyBg(e.target.value)}
                    aria-label="Background color picker"
                    className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-700"
                  />
                  <input
                    type="text"
                    value={bgDraft}
                    onChange={(e) => {
                      const val = e.target.value;
                      setBgDraft(val);
                      const norm = normalizeHex(val);
                      if (norm) setBgHex(norm);
                    }}
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 font-mono text-xs uppercase dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
                <div className="mt-2 font-mono text-[11px] text-zinc-500">
                  rgb({bgRgb.r}, {bgRgb.g}, {bgRgb.b}) · hsl({bgHsl.h}°, {bgHsl.s}%, {bgHsl.l}%)
                </div>
              </div>
            </div>

            {/* WCAG Score Badges */}
            <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Contrast Ratio
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    wcag.aaaNormal
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                      : wcag.aaNormal
                      ? "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"
                      : wcag.aaLarge
                      ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                  }`}
                >
                  {wcag.grade}
                </span>
              </div>
              <div className="mt-1 text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
                {wcag.ratioLabel}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                {[
                  { label: "AA Normal Text (4.5:1)", pass: wcag.aaNormal },
                  { label: "AAA Normal Text (7.0:1)", pass: wcag.aaaNormal },
                  { label: "AA Large / Bold (3.0:1)", pass: wcag.aaLarge },
                  { label: "AAA Large / UI (4.5:1)", pass: wcag.aaaLarge },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 font-medium ${
                      item.pass
                        ? "border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                        : "border-rose-200 bg-rose-50/70 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    {item.pass ? (
                      <Check className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <X className="h-3.5 w-3.5 shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Live Readability Preview */}
          <div
            className="flex flex-col justify-between rounded-xl border border-zinc-200 p-5 lg:col-span-6 dark:border-zinc-800"
            style={{ backgroundColor: bgHex, color: fgHex }}
          >
            <div className="space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-widest opacity-80">
                Live Accessibility Preview
              </div>
              <h3 className="text-2xl font-extrabold leading-tight">
                Readable typography matters across every device.
              </h3>
              <p className="text-sm leading-relaxed opacity-95">
                Normal body text (14–16px) requires at least a 4.5:1 contrast ratio for WCAG AA compliance, while 18px+ bold headings pass AA at 3.0:1.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span
                className="inline-flex items-center rounded-lg px-3.5 py-1.5 text-xs font-bold"
                style={{ backgroundColor: fgHex, color: bgHex }}
              >
                Inverted Button CTA
              </span>
              <span
                className="inline-flex items-center rounded-lg border px-3 py-1.5 text-xs font-semibold"
                style={{ borderColor: fgHex }}
              >
                Outlined Badge
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Harmony Palette & Image Color Extractor */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
              Color Palette &amp; Image Extractor
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {imageLabel
                ? `Extracted dominant colors locally from "${imageLabel}".`
                : "Generate color harmonies from any brand hex or extract colors from a local image."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 dark:border-zinc-700 dark:bg-zinc-900">
              <input
                type="color"
                value={seedHex}
                onChange={(e) => applySeed(e.target.value)}
                aria-label="Base brand color"
                className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <input
                type="text"
                value={seedDraft}
                onChange={(e) => {
                  setSeedDraft(e.target.value);
                  const norm = normalizeHex(e.target.value);
                  if (norm) {
                    setSeedHex(norm);
                    setCustomPalette(null);
                    setImageLabel(null);
                  }
                }}
                className="w-18 bg-transparent font-mono text-xs uppercase focus:outline-none"
              />
            </div>

            <select
              value={harmonyMode}
              onChange={(e) => {
                setHarmonyMode(e.target.value as HarmonyMode);
                setCustomPalette(null);
                setImageLabel(null);
              }}
              aria-label="Color harmony scheme"
              className="h-8 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="analogous">Analogous</option>
              <option value="complementary">Complementary</option>
              <option value="triadic">Triadic</option>
              <option value="split-complementary">Split Complementary</option>
              <option value="monochromatic">Monochromatic</option>
            </select>

            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Random
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleImageUpload(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-zinc-950 px-3 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              Extract from Image
            </button>
          </div>
        </div>

        {imageError && (
          <div className="mt-3 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
            {imageError}
          </div>
        )}

        <div className="mt-4 grid gap-3 sm:grid-cols-5">
          {palette.map((hex, index) => {
            const rgb = hexToRgb(hex);
            const hsl = rgbToHsl(rgb);
            const textHex = getBestTextHex(hex);
            return (
              <div
                key={`${hex}-${index}`}
                className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800"
              >
                <div
                  className="flex h-28 flex-col justify-between p-3"
                  style={{ backgroundColor: hex, color: textHex }}
                >
                  <span className="font-mono text-xs font-bold uppercase">
                    {hex}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyHex(hex)}
                    className="inline-flex w-fit items-center gap-1 rounded-md bg-black/15 px-2 py-1 text-[11px] font-medium backdrop-blur-xs hover:bg-black/25"
                  >
                    {copiedSwatch === hex ? (
                      <>
                        <Check className="h-3 w-3" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <div className="space-y-2 bg-zinc-50/70 p-2.5 text-[11px] dark:bg-zinc-900/60">
                  <div className="font-mono text-zinc-600 dark:text-zinc-400">
                    {rgb.r}, {rgb.g}, {rgb.b} · {hsl.h}°
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => applyFg(hex)}
                      className="rounded border border-zinc-200 bg-white py-1 font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                    >
                      Set FG
                    </button>
                    <button
                      type="button"
                      onClick={() => applyBg(hex)}
                      className="rounded border border-zinc-200 bg-white py-1 font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                    >
                      Set BG
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 50-950 Shade Scale & Developer Export */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 lg:col-span-6 dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
            50–950 Tint &amp; Shade Scale ({seedHex.toUpperCase()})
          </h2>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {scale.map((stop) => (
              <button
                key={stop.step}
                type="button"
                onClick={() => void handleCopyHex(stop.hex)}
                className="flex flex-col items-start rounded-xl border border-black/10 p-2.5 text-left transition-transform hover:-translate-y-0.5"
                style={{ backgroundColor: stop.hex, color: stop.textHex }}
              >
                <span className="text-[11px] font-bold">{stop.step}</span>
                <span className="mt-1 font-mono text-[11px] uppercase opacity-90">
                  {copiedSwatch === stop.hex ? "Copied!" : stop.hex}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 lg:col-span-6 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
              {(
                [
                  { id: "css", label: "CSS Vars" },
                  { id: "tailwind", label: "Tailwind v4" },
                  { id: "json", label: "JSON" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setExportFormat(tab.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                    exportFormat === tab.id
                      ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50"
                      : "text-zinc-600 dark:text-zinc-400"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <CopyButton text={exportSnippet} label="Copy Code" />
              <button
                type="button"
                onClick={handleDownloadSvg}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Download className="h-3.5 w-3.5" />
                SVG Swatch
              </button>
            </div>
          </div>

          <pre className="max-h-72 overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 font-mono text-xs leading-relaxed text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-200">
            {exportSnippet}
          </pre>
        </div>
      </div>
    </div>
  );
}

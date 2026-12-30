"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import { downloadBlob } from "@/lib/pdf-utils";

export function CssDesignGeneratorsTool({ slug }: { slug: string }) {
  switch (slug) {
    case "css-box-shadow-generator":
      return <BoxShadowPanel />;
    case "css-gradient-generator":
      return <GradientPanel />;
    case "css-border-radius-glassmorphism":
      return <GlassRadiusPanel />;
    case "css-flexbox-grid-playground":
      return <FlexboxGridPanel />;
    case "px-rem-em-vw-converter":
      return <PxRemClampPanel />;
    case "svg-to-data-uri-optimizer":
      return <SvgDataUriPanel />;
    case "meta-tag-og-generator":
      return <MetaOgPanel />;
    default:
      return null;
  }
}

function BoxShadowPanel() {
  const [x, setX] = useState(0);
  const [y, setY] = useState(14);
  const [blur, setBlur] = useState(32);
  const [spread, setSpread] = useState(-6);
  const [opacity, setOpacity] = useState(0.22);
  const [inset, setInset] = useState(false);

  const shadowValue = `${inset ? "inset " : ""}${x}px ${y}px ${blur}px ${spread}px rgba(15, 23, 42, ${opacity})`;
  const cssCode = `box-shadow: ${shadowValue};`;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-950">
        {[
          { label: "Horizontal Offset (X)", min: -40, max: 40, val: x, set: setX, unit: "px" },
          { label: "Vertical Offset (Y)", min: -40, max: 60, val: y, set: setY, unit: "px" },
          { label: "Blur Radius", min: 0, max: 90, val: blur, set: setBlur, unit: "px" },
          { label: "Spread Radius", min: -30, max: 30, val: spread, set: setSpread, unit: "px" },
        ].map((ctrl) => (
          <div key={ctrl.label} className="text-xs">
            <div className="mb-1 flex justify-between font-medium">
              <span>{ctrl.label}</span>
              <span className="font-mono">{ctrl.val}{ctrl.unit}</span>
            </div>
            <input type="range" min={ctrl.min} max={ctrl.max} value={ctrl.val} onChange={(e) => ctrl.set(Number(e.target.value))} className="w-full accent-blue-600" />
          </div>
        ))}
        <div className="text-xs">
          <div className="mb-1 flex justify-between font-medium">
            <span>Shadow Opacity</span>
            <span className="font-mono">{opacity}</span>
          </div>
          <input type="range" min={0} max={1} step={0.02} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full accent-blue-600" />
        </div>
        <label className="flex items-center gap-2 text-xs font-medium">
          <input type="checkbox" checked={inset} onChange={(e) => setInset(e.target.checked)} className="accent-blue-600" />
          Inset Shadow
        </label>
        <div className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900">
          <code className="truncate font-mono text-xs">{cssCode}</code>
          <CopyButton text={cssCode} label="Copy CSS" />
        </div>
      </div>
      <div className="flex min-h-72 items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-100 p-8 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex h-40 w-56 items-center justify-center rounded-2xl bg-white text-xs font-bold text-zinc-800" style={{ boxShadow: shadowValue }}>
          Live Shadow Preview
        </div>
      </div>
    </div>
  );
}

function GradientPanel() {
  const [kind, setKind] = useState<"linear" | "radial" | "conic">("linear");
  const [angle, setAngle] = useState(135);
  const [c1, setC1] = useState("#2563eb");
  const [c2, setC2] = useState("#7c3aed");
  const [c3, setC3] = useState("#ec4899");

  const bgValue =
    kind === "linear"
      ? `linear-gradient(${angle}deg, ${c1}, ${c2}, ${c3})`
      : kind === "radial"
      ? `radial-gradient(circle at center, ${c1}, ${c2}, ${c3})`
      : `conic-gradient(from ${angle}deg, ${c1}, ${c2}, ${c3}, ${c1})`;
  const css = `background: ${bgValue};`;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-4 sm:grid-cols-5 dark:border-zinc-800 dark:bg-zinc-950">
        <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} className="h-9 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-900">
          <option value="linear">Linear</option>
          <option value="radial">Radial</option>
          <option value="conic">Conic</option>
        </select>
        <input type="color" value={c1} onChange={(e) => setC1(e.target.value)} className="h-9 w-full cursor-pointer rounded-lg border p-0.5" />
        <input type="color" value={c2} onChange={(e) => setC2(e.target.value)} className="h-9 w-full cursor-pointer rounded-lg border p-0.5" />
        <input type="color" value={c3} onChange={(e) => setC3(e.target.value)} className="h-9 w-full cursor-pointer rounded-lg border p-0.5" />
        <input type="number" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value) || 0)} className="h-9 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-900" />
      </div>
      <div className="h-56 w-full rounded-2xl border border-zinc-200 shadow-inner" style={{ background: bgValue }} />
      <div className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900">
        <code className="truncate font-mono text-xs">{css}</code>
        <CopyButton text={css} label="Copy CSS" />
      </div>
    </div>
  );
}

function GlassRadiusPanel() {
  const [tl, setTl] = useState(24);
  const [tr, setTr] = useState(8);
  const [br, setBr] = useState(24);
  const [bl, setBl] = useState(8);
  const [blur, setBlur] = useState(14);
  const [alpha, setAlpha] = useState(0.25);

  const radius = `${tl}px ${tr}px ${br}px ${bl}px`;
  const css = `background: rgba(255, 255, 255, ${alpha});\nbackdrop-filter: blur(${blur}px);\nborder-radius: ${radius};\nborder: 1px solid rgba(255, 255, 255, 0.35);`;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="grid grid-cols-2 gap-2 text-xs">
          {[
            { l: "Top Left", v: tl, s: setTl },
            { l: "Top Right", v: tr, s: setTr },
            { l: "Bottom Right", v: br, s: setBr },
            { l: "Bottom Left", v: bl, s: setBl },
          ].map((c) => (
            <div key={c.l}>
              <div className="flex justify-between"><span>{c.l}</span><span className="font-mono">{c.v}px</span></div>
              <input type="range" min={0} max={64} value={c.v} onChange={(e) => c.s(Number(e.target.value))} className="w-full accent-blue-600" />
            </div>
          ))}
        </div>
        <div className="text-xs">
          <div className="flex justify-between"><span>Backdrop Blur</span><span className="font-mono">{blur}px</span></div>
          <input type="range" min={0} max={32} value={blur} onChange={(e) => setBlur(Number(e.target.value))} className="w-full accent-blue-600" />
        </div>
        <div className="text-xs">
          <div className="flex justify-between"><span>Glass Opacity</span><span className="font-mono">{alpha}</span></div>
          <input type="range" min={0.05} max={0.8} step={0.05} value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} className="w-full accent-blue-600" />
        </div>
        <pre className="overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11px] dark:border-zinc-800 dark:bg-zinc-900">{css}</pre>
        <CopyButton text={css} label="Copy Glass CSS" />
      </div>
      <div className="flex min-h-72 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-violet-600 to-rose-500 p-8 lg:col-span-7">
        <div
          className="flex h-44 w-64 items-center justify-center p-6 text-center text-sm font-bold text-white shadow-xl"
          style={{
            background: `rgba(255, 255, 255, ${alpha})`,
            backdropFilter: `blur(${blur}px)`,
            borderRadius: radius,
            border: "1px solid rgba(255,255,255,0.35)",
          }}
        >
          Glassmorphism Card Preview
        </div>
      </div>
    </div>
  );
}

function FlexboxGridPanel() {
  const [displayMode, setDisplayMode] = useState<"flex" | "grid">("flex");
  const [justify, setJustify] = useState("space-between");
  const [align, setAlign] = useState("center");
  const [gap, setGap] = useState(12);
  const [cols, setCols] = useState(3);

  const css =
    displayMode === "flex"
      ? `display: flex;\njustify-content: ${justify};\nalign-items: ${align};\ngap: ${gap}px;\nflex-wrap: wrap;`
      : `display: grid;\ngrid-template-columns: repeat(${cols}, minmax(0, 1fr));\ngap: ${gap}px;`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
        <select value={displayMode} onChange={(e) => setDisplayMode(e.target.value as "flex" | "grid")} className="h-8 rounded-lg border px-2.5 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-900">
          <option value="flex">Flexbox</option>
          <option value="grid">CSS Grid</option>
        </select>
        {displayMode === "flex" ? (
          <>
            <select value={justify} onChange={(e) => setJustify(e.target.value)} className="h-8 rounded-lg border px-2 text-xs dark:border-zinc-700 dark:bg-zinc-900">
              <option value="flex-start">justify: flex-start</option>
              <option value="center">justify: center</option>
              <option value="space-between">justify: space-between</option>
              <option value="space-around">justify: space-around</option>
            </select>
            <select value={align} onChange={(e) => setAlign(e.target.value)} className="h-8 rounded-lg border px-2 text-xs dark:border-zinc-700 dark:bg-zinc-900">
              <option value="stretch">align: stretch</option>
              <option value="center">align: center</option>
              <option value="flex-start">align: flex-start</option>
              <option value="flex-end">align: flex-end</option>
            </select>
          </>
        ) : (
          <label className="flex items-center gap-1.5 text-xs">
            Columns:
            <input type="number" min={1} max={6} value={cols} onChange={(e) => setCols(Number(e.target.value) || 3)} className="h-8 w-14 rounded-lg border px-2 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-900" />
          </label>
        )}
        <label className="flex items-center gap-1.5 text-xs">
          Gap (px):
          <input type="number" min={0} max={48} value={gap} onChange={(e) => setGap(Number(e.target.value) || 0)} className="h-8 w-16 rounded-lg border px-2 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-900" />
        </label>
        <CopyButton text={css} label="Copy CSS" />
      </div>

      <div
        className="min-h-48 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-900/50"
        style={
          displayMode === "flex"
            ? { display: "flex", justifyContent: justify, alignItems: align, gap: `${gap}px`, flexWrap: "wrap" }
            : { display: "grid", gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: `${gap}px` }
        }
      >
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="rounded-xl bg-blue-600 px-5 py-4 text-center font-mono text-sm font-bold text-white shadow-xs">
            Box {n}
          </div>
        ))}
      </div>
    </div>
  );
}

function PxRemClampPanel() {
  const [rootPx, setRootPx] = useState("16");
  const [px, setPx] = useState("24");
  const [vpWidth, setVpWidth] = useState("1440");

  const r = Math.max(1, Number(rootPx) || 16);
  const v = Number(px) || 0;
  const vwBase = Math.max(1, Number(vpWidth) || 1440);
  const remVal = v / r;
  const vwVal = (v / vwBase) * 100;
  const clampCss = `font-size: clamp(${Number((remVal * 0.85).toFixed(3))}rem, ${Number((vwVal + 0.5).toFixed(2))}vw, ${Number(remVal.toFixed(3))}rem);`;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-950">
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-500">Pixels (px)</label>
          <input type="number" value={px} onChange={(e) => setPx(e.target.value)} className="h-10 w-full rounded-xl border bg-zinc-50 px-3 font-mono text-sm font-bold dark:border-zinc-700 dark:bg-zinc-900" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-500">Root Font Size (px)</label>
          <input type="number" value={rootPx} onChange={(e) => setRootPx(e.target.value)} className="h-10 w-full rounded-xl border bg-zinc-50 px-3 font-mono text-sm font-bold dark:border-zinc-700 dark:bg-zinc-900" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-500">Design Viewport Width (px)</label>
          <input type="number" value={vpWidth} onChange={(e) => setVpWidth(e.target.value)} className="h-10 w-full rounded-xl border bg-zinc-50 px-3 font-mono text-sm font-bold dark:border-zinc-700 dark:bg-zinc-900" />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-xl border bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
          <div><div className="text-[11px] text-zinc-500">REM / EM</div><div className="font-mono text-lg font-bold">{Number(remVal.toFixed(4))}rem</div></div>
          <CopyButton text={`${Number(remVal.toFixed(4))}rem`} label="Copy" />
        </div>
        <div className="flex items-center justify-between rounded-xl border bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
          <div><div className="text-[11px] text-zinc-500">Viewport Width</div><div className="font-mono text-lg font-bold">{Number(vwVal.toFixed(3))}vw</div></div>
          <CopyButton text={`${Number(vwVal.toFixed(3))}vw`} label="Copy" />
        </div>
        <div className="flex items-center justify-between gap-2 rounded-xl border bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
          <div className="min-w-0"><div className="text-[11px] text-zinc-500">Fluid CSS clamp()</div><div className="truncate font-mono text-xs font-bold">{clampCss}</div></div>
          <CopyButton text={clampCss} label="Copy" />
        </div>
      </div>
    </div>
  );
}

function SvgDataUriPanel() {
  const [svg, setSvg] = useState(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/></svg>`);
  const minified = useMemo(() => svg.replace(/\s+/g, " ").replace(/>\s+</g, "><").trim(), [svg]);
  const dataUri = useMemo(() => `data:image/svg+xml,${encodeURIComponent(minified)}`, [minified]);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-12">
        <textarea rows={7} value={svg} onChange={(e) => setSvg(e.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white p-3 font-mono text-xs lg:col-span-8 dark:border-zinc-800 dark:bg-zinc-950" />
        <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 p-4 lg:col-span-4 dark:border-zinc-800 dark:bg-zinc-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={dataUri} alt="SVG preview" className="h-24 w-24 object-contain" />
          <div className="mt-2 font-mono text-[11px] text-zinc-500">{minified.length} bytes minified</div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={minified} label="Copy Minified SVG" />
        <CopyButton text={`background-image: url("${dataUri}");`} label="Copy CSS url()" />
        <button type="button" onClick={() => downloadBlob(new Blob([minified], { type: "image/svg+xml" }), "optimized.svg")} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium dark:border-zinc-700">
          <Download className="h-3.5 w-3.5" />
          Download .svg
        </button>
      </div>
    </div>
  );
}

function MetaOgPanel() {
  const [title, setTitle] = useState("StudentKit — Free All-in-One Utility Platform");
  const [desc, setDesc] = useState("150+ browser-based tools for PDFs, study notes, cover pages, math calculators, and developer utilities with zero uploads.");
  const [url, setUrl] = useState("https://studentkit.toolskits.workers.dev/");
  const [image, setImage] = useState("https://studentkit.toolskits.workers.dev/og-image.jpg");

  const html = `<title>${title}</title>
<meta name="description" content="${desc}" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="website" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${desc}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${image}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${title}" />
<meta name="twitter:description" content="${desc}" />`;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-950">
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-500">Page Title ({title.length} chars)</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="h-9 w-full rounded-lg border bg-zinc-50 px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-500">Canonical URL</label>
          <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} className="h-9 w-full rounded-lg border bg-zinc-50 px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-zinc-500">Meta Description ({desc.length} chars)</label>
          <textarea rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full rounded-lg border bg-zinc-50 p-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-zinc-500">OG Image URL</label>
          <input type="text" value={image} onChange={(e) => setImage(e.target.value)} className="h-9 w-full rounded-lg border bg-zinc-50 px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="text-[11px] font-semibold uppercase text-zinc-400">Google SERP Preview</div>
        <div className="mt-1.5 text-xs text-emerald-700 dark:text-emerald-400">{url}</div>
        <div className="text-base font-bold text-blue-700 dark:text-blue-400">{title}</div>
        <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{desc}</p>
      </div>

      <div className="space-y-2">
        <div className="flex justify-end"><CopyButton text={html} label="Copy <head> HTML" /></div>
        <pre className="overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-900">{html}</pre>
      </div>
    </div>
  );
}

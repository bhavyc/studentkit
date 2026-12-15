export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export type HarmonyMode =
  | "analogous"
  | "complementary"
  | "triadic"
  | "split-complementary"
  | "monochromatic";

export interface WcagEvaluation {
  ratio: number;
  ratioLabel: string;
  aaNormal: boolean;
  aaaNormal: boolean;
  aaLarge: boolean;
  aaaLarge: boolean;
  grade: "AAA" | "AA" | "AA Large" | "Fail";
}

export interface ShadeStop {
  step: number;
  hex: string;
  textHex: string;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function normalizeHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split("")
      .map((c) => c + c)
      .join("");
    return `#${expanded.toLowerCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toLowerCase()}`;
  }
  return null;
}

export function hexToRgb(hex: string): RgbColor {
  const norm = normalizeHex(hex) ?? "#000000";
  const raw = norm.slice(1);
  return {
    r: parseInt(raw.slice(0, 2), 16),
    g: parseInt(raw.slice(2, 4), 16),
    b: parseInt(raw.slice(4, 6), 16),
  };
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const toHex = (n: number) =>
    clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rn = clamp(r, 0, 255) / 255;
  const gn = clamp(g, 0, 255) / 255;
  const bn = clamp(b, 0, 255) / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) {
    return { h: 0, s: 0, l: Math.round(l * 100) };
  }

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

  let h = 0;
  if (max === rn) {
    h = (gn - bn) / d + (gn < bn ? 6 : 0);
  } else if (max === gn) {
    h = (bn - rn) / d + 2;
  } else {
    h = (rn - gn) / d + 4;
  }
  h /= 6;

  return {
    h: Math.round(h * 360) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb({ h, s, l }: HslColor): RgbColor {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  if (sn === 0) {
    const gray = Math.round(ln * 255);
    return { r: gray, g: gray, b: gray };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;

  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

export function hslToHex(hsl: HslColor): string {
  return rgbToHex(hslToRgb(hsl));
}

/**
 * WCAG 2.1 relative luminance calculation.
 */
export function getRelativeLuminance({ r, g, b }: RgbColor): number {
  const linearize = (channel: number) => {
    const c = clamp(channel, 0, 255) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(hexToRgb(fgHex));
  const l2 = getRelativeLuminance(hexToRgb(bgHex));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function evaluateWcag(fgHex: string, bgHex: string): WcagEvaluation {
  const ratio = getContrastRatio(fgHex, bgHex);
  const aaNormal = ratio >= 4.5;
  const aaaNormal = ratio >= 7.0;
  const aaLarge = ratio >= 3.0;
  const aaaLarge = ratio >= 4.5;

  let grade: WcagEvaluation["grade"] = "Fail";
  if (aaaNormal) grade = "AAA";
  else if (aaNormal) grade = "AA";
  else if (aaLarge) grade = "AA Large";

  return {
    ratio,
    ratioLabel: `${ratio.toFixed(2)}:1`,
    aaNormal,
    aaaNormal,
    aaLarge,
    aaaLarge,
    grade,
  };
}

export function getBestTextHex(bgHex: string): string {
  const whiteRatio = getContrastRatio("#ffffff", bgHex);
  const darkRatio = getContrastRatio("#09090b", bgHex);
  return whiteRatio >= darkRatio ? "#ffffff" : "#09090b";
}

/**
 * Adjusts foreground lightness along its original hue & saturation to meet target WCAG ratio.
 */
export function suggestAccessibleForeground(
  fgHex: string,
  bgHex: string,
  targetRatio = 4.5
): string {
  if (getContrastRatio(fgHex, bgHex) >= targetRatio) {
    return normalizeHex(fgHex) ?? fgHex;
  }

  const fgHsl = rgbToHsl(hexToRgb(fgHex));
  const bgLum = getRelativeLuminance(hexToRgb(bgHex));
  const preferDarker = bgLum > 0.35;

  // Binary search lightness toward 0 (if background is light) or 100 (if background is dark)
  let bestHex: string | null = null;
  let lo = preferDarker ? 0 : fgHsl.l;
  let hi = preferDarker ? fgHsl.l : 100;

  for (let i = 0; i < 16; i++) {
    const mid = Math.round((lo + hi) / 2);
    const candidate = hslToHex({ h: fgHsl.h, s: fgHsl.s, l: mid });
    const ratio = getContrastRatio(candidate, bgHex);
    if (ratio >= targetRatio) {
      bestHex = candidate;
      if (preferDarker) {
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    } else if (preferDarker) {
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }

  if (bestHex) return bestHex;
  return getBestTextHex(bgHex);
}

/**
 * Generates a 5-color harmony palette from a seed hex color.
 */
export function generateHarmonyPalette(
  seedHex: string,
  mode: HarmonyMode
): string[] {
  const base = rgbToHsl(hexToRgb(seedHex));
  const wrapHue = (delta: number) => (((base.h + delta) % 360) + 360) % 360;

  switch (mode) {
    case "complementary":
      return [
        hslToHex({ h: base.h, s: base.s, l: clamp(base.l + 18, 15, 92) }),
        hslToHex(base),
        hslToHex({ h: base.h, s: clamp(base.s - 18, 10, 90), l: clamp(base.l - 18, 12, 80) }),
        hslToHex({ h: wrapHue(180), s: base.s, l: base.l }),
        hslToHex({ h: wrapHue(180), s: clamp(base.s - 10, 15, 95), l: clamp(base.l + 16, 20, 90) }),
      ];
    case "triadic":
      return [
        hslToHex(base),
        hslToHex({ h: base.h, s: clamp(base.s - 15, 10, 90), l: clamp(base.l + 22, 20, 92) }),
        hslToHex({ h: wrapHue(120), s: base.s, l: base.l }),
        hslToHex({ h: wrapHue(240), s: base.s, l: base.l }),
        hslToHex({ h: wrapHue(240), s: clamp(base.s - 10, 10, 90), l: clamp(base.l - 16, 12, 78) }),
      ];
    case "split-complementary":
      return [
        hslToHex(base),
        hslToHex({ h: base.h, s: base.s, l: clamp(base.l + 20, 20, 92) }),
        hslToHex({ h: wrapHue(150), s: base.s, l: base.l }),
        hslToHex({ h: wrapHue(210), s: base.s, l: base.l }),
        hslToHex({ h: wrapHue(210), s: clamp(base.s - 15, 12, 90), l: clamp(base.l - 18, 12, 80) }),
      ];
    case "monochromatic":
      return [
        hslToHex({ h: base.h, s: clamp(base.s - 10, 8, 95), l: 92 }),
        hslToHex({ h: base.h, s: base.s, l: 74 }),
        hslToHex(base),
        hslToHex({ h: base.h, s: clamp(base.s + 6, 10, 100), l: 34 }),
        hslToHex({ h: base.h, s: clamp(base.s + 8, 10, 100), l: 16 }),
      ];
    case "analogous":
    default:
      return [
        hslToHex({ h: wrapHue(-30), s: base.s, l: clamp(base.l + 8, 16, 88) }),
        hslToHex({ h: wrapHue(-15), s: base.s, l: base.l }),
        hslToHex(base),
        hslToHex({ h: wrapHue(15), s: base.s, l: base.l }),
        hslToHex({ h: wrapHue(30), s: base.s, l: clamp(base.l - 8, 14, 84) }),
      ];
  }
}

/**
 * Generates an 11-step Tailwind-style 50–950 shade scale around a seed color.
 */
export function generateShadeScale(seedHex: string): ShadeStop[] {
  const base = rgbToHsl(hexToRgb(seedHex));
  const steps: Array<{ step: number; l: number; sAdjust: number }> = [
    { step: 50, l: 96, sAdjust: -12 },
    { step: 100, l: 91, sAdjust: -8 },
    { step: 200, l: 82, sAdjust: -4 },
    { step: 300, l: 71, sAdjust: 0 },
    { step: 400, l: 60, sAdjust: 0 },
    { step: 500, l: 50, sAdjust: 2 },
    { step: 600, l: 42, sAdjust: 4 },
    { step: 700, l: 34, sAdjust: 4 },
    { step: 800, l: 26, sAdjust: 2 },
    { step: 900, l: 18, sAdjust: 0 },
    { step: 950, l: 11, sAdjust: -4 },
  ];

  return steps.map(({ step, l, sAdjust }) => {
    const hex = hslToHex({
      h: base.h,
      s: clamp(base.s + sAdjust, 0, 100),
      l,
    });
    return {
      step,
      hex,
      textHex: getBestTextHex(hex),
    };
  });
}

/**
 * Extracts distinct dominant colors from RGBA pixel bytes via color-bucket quantization.
 */
export function extractDominantColorsFromPixels(
  rgba: Uint8ClampedArray | number[],
  count = 5
): string[] {
  const buckets = new Map<
    string,
    { rSum: number; gSum: number; bSum: number; hits: number }
  >();

  // Stride across pixels for speed and quantize to 24-step buckets
  const step = rgba.length > 40000 ? 16 : 4;
  for (let i = 0; i + 3 < rgba.length; i += step) {
    const a = rgba[i + 3];
    if (a < 128) continue;
    const r = rgba[i];
    const g = rgba[i + 1];
    const b = rgba[i + 2];
    const qr = Math.floor(r / 24);
    const qg = Math.floor(g / 24);
    const qb = Math.floor(b / 24);
    const key = `${qr}-${qg}-${qb}`;
    const prev = buckets.get(key);
    if (prev) {
      prev.rSum += r;
      prev.gSum += g;
      prev.bSum += b;
      prev.hits += 1;
    } else {
      buckets.set(key, { rSum: r, gSum: g, bSum: b, hits: 1 });
    }
  }

  const sorted = Array.from(buckets.values())
    .map((b) => ({
      r: Math.round(b.rSum / b.hits),
      g: Math.round(b.gSum / b.hits),
      b: Math.round(b.bSum / b.hits),
      hits: b.hits,
    }))
    .sort((a, b) => b.hits - a.hits);

  const selected: RgbColor[] = [];
  const minDistanceSq = 38 * 38;

  for (const candidate of sorted) {
    const farEnough = selected.every((c) => {
      const dr = c.r - candidate.r;
      const dg = c.g - candidate.g;
      const db = c.b - candidate.b;
      return dr * dr + dg * dg + db * db >= minDistanceSq;
    });
    if (farEnough) {
      selected.push({ r: candidate.r, g: candidate.g, b: candidate.b });
      if (selected.length >= count) break;
    }
  }

  // Fill remaining slots if image is nearly monochrome
  for (const candidate of sorted) {
    if (selected.length >= count) break;
    const hex = rgbToHex(candidate);
    if (!selected.some((c) => rgbToHex(c) === hex)) {
      selected.push({ r: candidate.r, g: candidate.g, b: candidate.b });
    }
  }

  return selected.map(rgbToHex);
}

export function buildCssVariablesExport(
  palette: string[],
  scale: ShadeStop[]
): string {
  const lines = [":root {"];
  palette.forEach((hex, idx) => {
    lines.push(`  --palette-${idx + 1}: ${hex};`);
  });
  lines.push("");
  scale.forEach((s) => {
    lines.push(`  --brand-${s.step}: ${s.hex};`);
  });
  lines.push("}");
  return lines.join("\n");
}

export function buildTailwindCssExport(scale: ShadeStop[]): string {
  const lines = ["@theme {"];
  scale.forEach((s) => {
    lines.push(`  --color-brand-${s.step}: ${s.hex};`);
  });
  lines.push("}");
  return lines.join("\n");
}

export interface TimestampConversion {
  valid: boolean;
  error: string | null;
  unixSeconds: number | null;
  unixMillis: number | null;
  isoUtc: string;
  localFormatted: string;
  relative: string;
}

export interface CronFieldMatch {
  valid: boolean;
  error: string | null;
  values: Set<number>;
}

export interface CronAnalysis {
  valid: boolean;
  error: string | null;
  explanation: string;
  nextRuns: string[];
}

export function formatRelativeTime(targetMs: number, nowMs = Date.now()): string {
  const diffSec = Math.round((targetMs - nowMs) / 1000);
  const abs = Math.abs(diffSec);
  const suffix = diffSec >= 0 ? "from now" : "ago";
  if (abs < 5) return "just now";
  if (abs < 60) return `${abs}s ${suffix}`;
  if (abs < 3600) return `${Math.round(abs / 60)}m ${suffix}`;
  if (abs < 86400) return `${Math.round(abs / 3600)}h ${suffix}`;
  const days = Math.round(abs / 86400);
  if (days < 365) return `${days}d ${suffix}`;
  return `${(days / 365).toFixed(1)}y ${suffix}`;
}

export function parseUnixOrDateInput(
  raw: string,
  nowMs = Date.now()
): TimestampConversion {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: "Enter a Unix timestamp (seconds or ms) or an ISO date string.",
      unixSeconds: null,
      unixMillis: null,
      isoUtc: "",
      localFormatted: "",
      relative: "",
    };
  }

  let ms: number;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    const num = Number(trimmed);
    // Treat >= 1e12 or <= -1e12 as milliseconds; smaller magnitudes as seconds
    ms = Math.abs(num) >= 1e12 ? Math.round(num) : Math.round(num * 1000);
  } else {
    ms = Date.parse(trimmed);
  }

  if (!Number.isFinite(ms)) {
    return {
      valid: false,
      error: "Could not parse timestamp or date string.",
      unixSeconds: null,
      unixMillis: null,
      isoUtc: "",
      localFormatted: "",
      relative: "",
    };
  }

  const d = new Date(ms);
  return {
    valid: true,
    error: null,
    unixSeconds: Math.floor(ms / 1000),
    unixMillis: ms,
    isoUtc: d.toISOString(),
    localFormatted: d.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZoneName: "short",
    }),
    relative: formatRelativeTime(ms, nowMs),
  };
}

function parseCronField(expr: string, min: number, max: number): CronFieldMatch {
  const values = new Set<number>();
  const parts = expr.split(",").map((p) => p.trim());

  for (const part of parts) {
    if (!part) {
      return { valid: false, error: `Empty segment in "${expr}"`, values };
    }

    const [rangePart, stepPart] = part.split("/");
    const step = stepPart !== undefined ? Number(stepPart) : 1;
    if (!Number.isInteger(step) || step <= 0) {
      return { valid: false, error: `Invalid step "${stepPart}" in "${part}"`, values };
    }

    let start = min;
    let end = max;

    if (rangePart === "*") {
      // keep min..max
    } else if (rangePart.includes("-")) {
      const [aStr, bStr] = rangePart.split("-");
      start = Number(aStr);
      end = Number(bStr);
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < min ||
        end > max ||
        start > end
      ) {
        return {
          valid: false,
          error: `Range "${rangePart}" out of bounds (${min}-${max})`,
          values,
        };
      }
    } else {
      const single = Number(rangePart);
      if (!Number.isInteger(single) || single < min || single > max) {
        return {
          valid: false,
          error: `Value "${rangePart}" out of bounds (${min}-${max})`,
          values,
        };
      }
      start = single;
      end = stepPart !== undefined ? max : single;
    }

    for (let v = start; v <= end; v += step) {
      values.add(v);
    }
  }

  return { valid: true, error: null, values };
}

function describeCronField(raw: string, unit: string, names?: string[]): string {
  if (raw === "*") return `every ${unit}`;
  if (raw.startsWith("*/")) return `every ${raw.slice(2)} ${unit}s`;
  if (names) {
    const idx = Number(raw);
    if (Number.isInteger(idx) && names[idx] !== undefined) return names[idx];
  }
  return `${unit} ${raw}`;
}

/**
 * Parses a standard 5-field cron expression (minute hour day-of-month month day-of-week)
 * and calculates upcoming execution dates in local time.
 */
export function evaluateCronExpression(
  expr: string,
  fromMs = Date.now(),
  runCount = 5
): CronAnalysis {
  const fields = expr.trim().split(/\s+/);
  if (fields.length !== 5) {
    return {
      valid: false,
      error: `Expected 5 space-separated fields (min hour dom month dow), got ${fields.length}.`,
      explanation: "",
      nextRuns: [],
    };
  }

  const [minStr, hourStr, domStr, monStr, dowStr] = fields;
  const mins = parseCronField(minStr, 0, 59);
  const hours = parseCronField(hourStr, 0, 23);
  const doms = parseCronField(domStr, 1, 31);
  const mons = parseCronField(monStr, 1, 12);
  const dowsRaw = parseCronField(dowStr, 0, 7);

  for (const check of [mins, hours, doms, mons, dowsRaw]) {
    if (!check.valid) {
      return { valid: false, error: check.error, explanation: "", nextRuns: [] };
    }
  }

  // Normalize Sunday=7 to 0
  const dows = new Set<number>();
  dowsRaw.values.forEach((d) => dows.add(d === 7 ? 0 : d));

  const dowNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const monNames = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const explanation = `Runs at ${describeCronField(minStr, "minute")}, ${describeCronField(
    hourStr,
    "hour"
  )}, on ${describeCronField(domStr, "day")}, in ${describeCronField(
    monStr,
    "month",
    monNames
  )}, (${describeCronField(dowStr, "weekday", dowNames)}).`;

  // Advance minute by minute (capped at 1 year = 525,960 mins max search)
  const cursor = new Date(fromMs);
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  const nextRuns: string[] = [];
  const maxIterations = 60 * 24 * 366;

  for (let i = 0; i < maxIterations && nextRuns.length < runCount; i++) {
    const mon = cursor.getMonth() + 1;
    const dom = cursor.getDate();
    const dow = cursor.getDay();
    const hr = cursor.getHours();
    const min = cursor.getMinutes();

    const domWildcard = domStr === "*";
    const dowWildcard = dowStr === "*";
    const dayMatches =
      !domWildcard && !dowWildcard
        ? doms.values.has(dom) || dows.has(dow)
        : doms.values.has(dom) && dows.has(dow);

    if (
      mons.values.has(mon) &&
      dayMatches &&
      hours.values.has(hr) &&
      mins.values.has(min)
    ) {
      nextRuns.push(
        cursor.toLocaleString(undefined, {
          weekday: "short",
          year: "numeric",
          month: "short",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    }

    cursor.setMinutes(cursor.getMinutes() + 1);
  }

  return {
    valid: true,
    error: null,
    explanation,
    nextRuns,
  };
}

/**
 * Parses an integer string in any radix 2..36 into a BigInt cleanly.
 */
export function parseBigIntInBase(raw: string, radix: number): {
  ok: boolean;
  value: bigint | null;
  error: string | null;
} {
  let clean = raw.trim().replace(/[\s_]/g, "");
  if (!clean) {
    return { ok: false, value: null, error: "Enter a number to convert." };
  }

  let negative = false;
  if (clean.startsWith("-")) {
    negative = true;
    clean = clean.slice(1);
  } else if (clean.startsWith("+")) {
    clean = clean.slice(1);
  }

  if (radix === 16 && /^0x/i.test(clean)) clean = clean.slice(2);
  if (radix === 2 && /^0b/i.test(clean)) clean = clean.slice(2);
  if (radix === 8 && /^0o/i.test(clean)) clean = clean.slice(2);

  if (!clean) {
    return { ok: false, value: null, error: "Incomplete number after prefix." };
  }

  const digits = "0123456789abcdefghijklmnopqrstuvwxyz".slice(0, radix);
  const lower = clean.toLowerCase();
  let acc = BigInt(0);
  const bigRadix = BigInt(radix);

  for (const ch of lower) {
    const idx = digits.indexOf(ch);
    if (idx === -1) {
      return {
        ok: false,
        value: null,
        error: `Character "${ch}" is invalid for base ${radix}.`,
      };
    }
    acc = acc * bigRadix + BigInt(idx);
  }

  return { ok: true, value: negative ? -acc : acc, error: null };
}

export function formatTwosComplement(value: bigint, bits: 8 | 16 | 32): string {
  const mask = (BigInt(1) << BigInt(bits)) - BigInt(1);
  const unsigned = BigInt.asUintN(bits, value & mask);
  return unsigned.toString(2).padStart(bits, "0");
}

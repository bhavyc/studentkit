export interface JsonValidationResult {
  valid: boolean;
  formatted: string;
  minified: string;
  error: string | null;
  line: number | null;
  column: number | null;
  parsed: unknown;
}

export interface CsvParseResult {
  headers: string[];
  rows: string[][];
  objects: Record<string, string>[];
}

function getLineColFromPos(text: string, pos: number): { line: number; column: number } {
  const slice = text.slice(0, Math.max(0, pos));
  const lines = slice.split("\n");
  return {
    line: lines.length,
    column: lines[lines.length - 1].length + 1,
  };
}

export function sortJsonKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortJsonKeysDeep);
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      out[key] = sortJsonKeysDeep((value as Record<string, unknown>)[key]);
    }
    return out;
  }
  return value;
}

export function inspectJson(
  raw: string,
  indent = 2,
  sortKeys = false
): JsonValidationResult {
  if (!raw.trim()) {
    return {
      valid: false,
      formatted: "",
      minified: "",
      error: "Paste JSON text to validate, format, or convert.",
      line: null,
      column: null,
      parsed: null,
    };
  }

  try {
    const parsed = JSON.parse(raw);
    const normalized = sortKeys ? sortJsonKeysDeep(parsed) : parsed;
    return {
      valid: true,
      formatted: JSON.stringify(normalized, null, indent),
      minified: JSON.stringify(normalized),
      error: null,
      line: null,
      column: null,
      parsed: normalized,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid JSON syntax.";
    const posMatch = msg.match(/position\s+(\d+)/i);
    let line: number | null = null;
    let column: number | null = null;
    if (posMatch) {
      const lc = getLineColFromPos(raw, Number(posMatch[1]));
      line = lc.line;
      column = lc.column;
    }
    return {
      valid: false,
      formatted: "",
      minified: "",
      error: msg,
      line,
      column,
      parsed: null,
    };
  }
}

function escapeCsvCell(val: string, delimiter = ","): string {
  const needsQuotes =
    val.includes(delimiter) ||
    val.includes('"') ||
    val.includes("\n") ||
    val.includes("\r");
  if (!needsQuotes) return val;
  return `"${val.replace(/"/g, '""')}"`;
}

function flattenObject(
  obj: Record<string, unknown>,
  prefix = "",
  out: Record<string, string> = {}
): Record<string, string> {
  for (const [k, v] of Object.entries(obj)) {
    const nextKey = prefix ? `${prefix}.${k}` : k;
    if (v === null || v === undefined) {
      out[nextKey] = "";
    } else if (Array.isArray(v)) {
      out[nextKey] = JSON.stringify(v);
    } else if (typeof v === "object") {
      flattenObject(v as Record<string, unknown>, nextKey, out);
    } else {
      out[nextKey] = String(v);
    }
  }
  return out;
}

/**
 * Converts JSON (array of objects, single object, or 2D array) into RFC 4180 CSV.
 */
export function jsonToCsv(
  parsed: unknown,
  delimiter = ","
): { ok: boolean; csv: string; headers: string[]; rowCount: number; error: string | null } {
  let rowsInput: unknown[] = [];
  if (Array.isArray(parsed)) {
    rowsInput = parsed;
  } else if (parsed !== null && typeof parsed === "object") {
    rowsInput = [parsed];
  } else {
    return {
      ok: false,
      csv: "",
      headers: [],
      rowCount: 0,
      error: "JSON must be an object or array of objects to export as CSV.",
    };
  }

  if (rowsInput.length === 0) {
    return { ok: true, csv: "", headers: [], rowCount: 0, error: null };
  }

  if (Array.isArray(rowsInput[0])) {
    const matrix = rowsInput as unknown[][];
    const headers = (matrix[0] ?? []).map((_, idx) => `col_${idx + 1}`);
    const csvLines = matrix.map((row) =>
      row.map((cell) => escapeCsvCell(cell == null ? "" : String(cell), delimiter)).join(delimiter)
    );
    return {
      ok: true,
      csv: csvLines.join("\n"),
      headers,
      rowCount: matrix.length,
      error: null,
    };
  }

  const flattenedRows = rowsInput.map((item) =>
    item !== null && typeof item === "object"
      ? flattenObject(item as Record<string, unknown>)
      : { value: item == null ? "" : String(item) }
  );

  const headerSet = new Set<string>();
  for (const row of flattenedRows) {
    for (const key of Object.keys(row)) {
      headerSet.add(key);
    }
  }
  const headers = Array.from(headerSet);

  const lines: string[] = [
    headers.map((h) => escapeCsvCell(h, delimiter)).join(delimiter),
  ];

  for (const row of flattenedRows) {
    lines.push(
      headers
        .map((h) => escapeCsvCell(row[h] ?? "", delimiter))
        .join(delimiter)
    );
  }

  return {
    ok: true,
    csv: lines.join("\n"),
    headers,
    rowCount: flattenedRows.length,
    error: null,
  };
}

/**
 * RFC 4180 compliant CSV parser handling quoted fields, escaped quotes, and newlines inside quotes.
 */
export function parseCsvToObjects(rawCsv: string, delimiter = ","): CsvParseResult {
  const text = rawCsv.replace(/\r\n/g, "\n").trim();
  if (!text) return { headers: [], rows: [], objects: [] };

  const table: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      table.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    table.push(row);
  }

  if (table.length === 0) return { headers: [], rows: [], objects: [] };

  const headers = table[0].map((h, i) => h.trim() || `column_${i + 1}`);
  const dataRows = table.slice(1);
  const objects = dataRows.map((r) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = r[idx] ?? "";
    });
    return obj;
  });

  return { headers, rows: dataRows, objects };
}

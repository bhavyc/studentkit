"use client";

import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  CheckCircle2,
  Download,
  FileUp,
  Minimize2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import {
  inspectJson,
  jsonToCsv,
  parseCsvToObjects,
} from "@/lib/json-csv-utils";
import { downloadBlob } from "@/lib/pdf-utils";

type Mode = "json-format" | "json-to-csv" | "csv-to-json";

const SAMPLE_JSON = `[
  {
    "id": 101,
    "name": "Aarav Sharma",
    "course": "Computer Science",
    "gpa": 9.12,
    "skills": ["TypeScript", "Next.js"]
  },
  {
    "id": 102,
    "name": "Maya Lin",
    "course": "Data Science",
    "gpa": 9.45,
    "skills": ["Python", "SQL"]
  },
  {
    "id": 103,
    "name": "Noah Brooks",
    "course": "Design Systems",
    "gpa": 8.85,
    "skills": ["Figma", "CSS"]
  }
]`;

const SAMPLE_CSV = `id,name,department,credits,grade
CS101,Data Structures,Computer Science,4,A
MA201,Linear Algebra,Mathematics,3,A+
PH104,Applied Physics,Physics,4,B+`;

export function JsonCsvFormatterTool() {
  const [mode, setMode] = useState<Mode>("json-format");
  const [jsonInput, setJsonInput] = useState(SAMPLE_JSON);
  const [csvInput, setCsvInput] = useState(SAMPLE_CSV);
  const [indent, setIndent] = useState<2 | 4>(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [delimiter, setDelimiter] = useState<"," | ";" | "\t">(",");
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const jsonCheck = useMemo(
    () => inspectJson(jsonInput, indent, sortKeys),
    [jsonInput, indent, sortKeys]
  );

  const jsonCsvResult = useMemo(() => {
    if (!jsonCheck.valid) {
      return { ok: false, csv: "", headers: [] as string[], rowCount: 0, error: jsonCheck.error };
    }
    return jsonToCsv(jsonCheck.parsed, delimiter);
  }, [jsonCheck, delimiter]);

  const csvParsed = useMemo(
    () => parseCsvToObjects(csvInput, delimiter),
    [csvInput, delimiter]
  );

  const csvAsJsonText = useMemo(
    () => JSON.stringify(csvParsed.objects, null, indent),
    [csvParsed.objects, indent]
  );

  async function handleFileUpload(file: File | undefined) {
    if (!file) return;
    setFileError(null);
    if (file.size > 5 * 1024 * 1024) {
      setFileError("File exceeds 5 MB limit for responsive browser formatting.");
      return;
    }
    try {
      const text = await file.text();
      if (mode === "csv-to-json" || file.name.toLowerCase().endsWith(".csv")) {
        setCsvInput(text);
        setMode("csv-to-json");
      } else {
        setJsonInput(text);
      }
    } catch {
      setFileError(`Could not read "${file.name}".`);
    }
  }

  return (
    <div className="space-y-6">
      {/* Mode & Settings Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-2.5 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="inline-flex flex-wrap gap-1">
          {(
            [
              { id: "json-format", label: "Format & Validate JSON" },
              { id: "json-to-csv", label: "JSON -> CSV" },
              { id: "csv-to-json", label: "CSV -> JSON" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === m.id
                  ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                  : "text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={indent}
            onChange={(e) => setIndent(Number(e.target.value) as 2 | 4)}
            aria-label="JSON indentation"
            className="h-8 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value={2}>2-space indent</option>
            <option value={4}>4-space indent</option>
          </select>

          {mode !== "json-format" && (
            <select
              value={delimiter}
              onChange={(e) => setDelimiter(e.target.value as "," | ";" | "\t")}
              aria-label="CSV delimiter"
              className="h-8 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value=",">Comma (,)</option>
              <option value=";">Semicolon (;)</option>
              <option value={"\t"}>Tab (TSV)</option>
            </select>
          )}

          {mode === "json-format" && (
            <label className="inline-flex cursor-pointer items-center gap-1.5 px-2 text-xs text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={sortKeys}
                onChange={(e) => setSortKeys(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-blue-600"
              />
              Sort keys A-Z
            </label>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.csv,.txt"
            className="hidden"
            onChange={(e) => {
              void handleFileUpload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <FileUp className="h-3.5 w-3.5" />
            Load .json / .csv
          </button>
          <button
            type="button"
            onClick={() => {
              if (mode === "csv-to-json") setCsvInput(SAMPLE_CSV);
              else setJsonInput(SAMPLE_JSON);
              setFileError(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load Sample
          </button>
          {mode === "json-format" && jsonCheck.valid && (
            <>
              <button
                type="button"
                onClick={() => setJsonInput(jsonCheck.formatted)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Beautify Input
              </button>
              <button
                type="button"
                onClick={() => setJsonInput(jsonCheck.minified)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                Minify Input
              </button>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CopyButton
            text={
              mode === "json-to-csv"
                ? jsonCsvResult.csv
                : mode === "csv-to-json"
                ? csvAsJsonText
                : jsonCheck.formatted
            }
            label="Copy Output"
          />
          <button
            type="button"
            onClick={() => {
              const content =
                mode === "json-to-csv"
                  ? jsonCsvResult.csv
                  : mode === "csv-to-json"
                  ? csvAsJsonText
                  : jsonCheck.formatted;
              if (!content) return;
              const isCsv = mode === "json-to-csv";
              downloadBlob(
                new Blob([content], {
                  type: isCsv ? "text/csv;charset=utf-8" : "application/json;charset=utf-8",
                }),
                isCsv ? "converted.csv" : "formatted.json"
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Download className="h-3.5 w-3.5" />
            Export {mode === "json-to-csv" ? ".csv" : ".json"}
          </button>
          <button
            type="button"
            onClick={() => {
              if (mode === "csv-to-json") setCsvInput("");
              else setJsonInput("");
              setFileError(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      {fileError && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {fileError}
        </div>
      )}

      {/* Dual Panes */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="json-csv-source"
              className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
            >
              {mode === "csv-to-json" ? "CSV Input" : "JSON Input"}
            </label>
            {mode !== "csv-to-json" &&
              (jsonCheck.valid ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Valid JSON
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Syntax Error
                  {jsonCheck.line ? ` (Ln ${jsonCheck.line}, Col ${jsonCheck.column})` : ""}
                </span>
              ))}
          </div>

          <textarea
            id="json-csv-source"
            rows={13}
            spellCheck={false}
            value={mode === "csv-to-json" ? csvInput : jsonInput}
            onChange={(e) =>
              mode === "csv-to-json"
                ? setCsvInput(e.target.value)
                : setJsonInput(e.target.value)
            }
            placeholder={
              mode === "csv-to-json"
                ? "Paste CSV rows with header row..."
                : "Paste raw or minified JSON here..."
            }
            className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-zinc-950 focus:border-blue-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
              {mode === "json-to-csv"
                ? `CSV Output (${jsonCsvResult.rowCount} rows)`
                : mode === "csv-to-json"
                ? `JSON Output (${csvParsed.objects.length} items)`
                : "Formatted JSON"}
            </span>
          </div>

          {(mode === "json-format" && !jsonCheck.valid) ||
          (mode === "json-to-csv" && !jsonCsvResult.ok) ? (
            <div className="flex min-h-[19rem] items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                {mode === "json-to-csv" ? jsonCsvResult.error : jsonCheck.error}
              </span>
            </div>
          ) : (
            <textarea
              readOnly
              rows={13}
              value={
                mode === "json-to-csv"
                  ? jsonCsvResult.csv
                  : mode === "csv-to-json"
                  ? csvAsJsonText
                  : jsonCheck.formatted
              }
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 font-mono text-xs leading-relaxed text-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-100"
            />
          )}
        </div>
      </div>

      {/* Live CSV Table Preview when converting */}
      {mode !== "json-format" &&
        ((mode === "csv-to-json" && csvParsed.headers.length > 0) ||
          (mode === "json-to-csv" && jsonCsvResult.ok && jsonCsvResult.headers.length > 0)) && (
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            <div className="border-b border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
              Table Preview (First 20 rows)
            </div>
            <div className="max-h-72 overflow-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50/80 text-[11px] uppercase text-zinc-500 dark:bg-zinc-900/60">
                  <tr>
                    {(mode === "csv-to-json" ? csvParsed.headers : jsonCsvResult.headers).map(
                      (h) => (
                        <th key={h} className="border-b border-zinc-200 px-3 py-2 font-semibold dark:border-zinc-800">
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
                  {mode === "csv-to-json"
                    ? csvParsed.rows.slice(0, 20).map((row, rIdx) => (
                        <tr key={rIdx}>
                          {csvParsed.headers.map((h, cIdx) => (
                            <td key={h} className="px-3 py-2 text-zinc-800 dark:text-zinc-200">
                              {row[cIdx] ?? ""}
                            </td>
                          ))}
                        </tr>
                      ))
                    : parseCsvToObjects(jsonCsvResult.csv, delimiter)
                        .rows.slice(0, 20)
                        .map((row, rIdx) => (
                          <tr key={rIdx}>
                            {jsonCsvResult.headers.map((h, cIdx) => (
                              <td key={h} className="px-3 py-2 text-zinc-800 dark:text-zinc-200">
                                {row[cIdx] ?? ""}
                              </td>
                            ))}
                          </tr>
                        ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
    </div>
  );
}

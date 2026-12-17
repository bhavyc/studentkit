"use client";

import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  Download,
  FileUp,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import {
  decodeBase64Utf8,
  decodeUrlString,
  encodeBase64Utf8,
  encodeUrlString,
  inspectJwtToken,
  parseUrlDetails,
} from "@/lib/encoding-utils";
import { downloadBlob } from "@/lib/pdf-utils";

type InspectorTab = "base64" | "url" | "jwt";

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6InN0dWRlbnRraXQtZGVtby0xIn0." +
  "eyJzdWIiOiJzdHVkZW50XzIwNDgiLCJuYW1lIjoiQWFyYXYgU2hhcm1hIiwicm9sZSI6ImRldmVsb3BlciIsImNhbXB1cyI6Ik5JVCIsImlhdCI6MTc5NjAwMDAwMCwiZXhwIjoxODkzNDU2MDAwfQ." +
  "demo_signature_stays_local_in_browser";

const SAMPLE_URL =
  "https://studentkit.toolskits.workers.dev/tools/regex-tester/?preset=email&flags=gim&ref=campus+portal#playground";

const SAMPLE_BASE64_TEXT = "StudentKit — 100% client-side tools! 🚀 नमस्ते";

const MAX_FILE_BYTES = 5 * 1024 * 1024;

export function Base64UrlJwtTool() {
  const [activeTab, setActiveTab] = useState<InspectorTab>("base64");

  // Base64 state
  const [b64Plain, setB64Plain] = useState(SAMPLE_BASE64_TEXT);
  const [b64Encoded, setB64Encoded] = useState(
    () => encodeBase64Utf8(SAMPLE_BASE64_TEXT, false).output
  );
  const [b64UrlSafe, setB64UrlSafe] = useState(false);
  const [b64Direction, setB64Direction] = useState<"encode" | "decode">("encode");
  const [fileDataUri, setFileDataUri] = useState<string>("");
  const [fileLabel, setFileLabel] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // URL state
  const [urlPlain, setUrlPlain] = useState(SAMPLE_URL);
  const [urlEncoded, setUrlEncoded] = useState(
    () => encodeUrlString(SAMPLE_URL, "component").output
  );
  const [urlMode, setUrlMode] = useState<"component" | "uri">("component");
  const [urlDirection, setUrlDirection] = useState<"encode" | "decode">("encode");

  // JWT state
  const [jwtInput, setJwtInput] = useState(SAMPLE_JWT);

  const b64OutputResult = useMemo(() => {
    if (b64Direction === "encode") {
      return encodeBase64Utf8(b64Plain, b64UrlSafe);
    }
    return decodeBase64Utf8(b64Encoded);
  }, [b64Direction, b64Plain, b64Encoded, b64UrlSafe]);

  const urlOutputResult = useMemo(() => {
    if (urlDirection === "encode") {
      return encodeUrlString(urlPlain, urlMode);
    }
    return decodeUrlString(urlEncoded, urlMode);
  }, [urlDirection, urlPlain, urlEncoded, urlMode]);

  const urlParts = useMemo(() => {
    const candidate =
      urlDirection === "encode" ? urlPlain : urlOutputResult.output || urlEncoded;
    return parseUrlDetails(candidate);
  }, [urlDirection, urlPlain, urlEncoded, urlOutputResult.output]);

  const jwtResult = useMemo(() => inspectJwtToken(jwtInput), [jwtInput]);

  function handleFileToBase64(file: File | undefined) {
    if (!file) return;
    setFileError(null);
    if (file.size > MAX_FILE_BYTES) {
      setFileError(`"${file.name}" exceeds the 5 MB browser preview limit.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const res = typeof reader.result === "string" ? reader.result : "";
      setFileDataUri(res);
      setFileLabel(`${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
    };
    reader.onerror = () => {
      setFileError(`Failed to read "${file.name}" locally.`);
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-2 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="inline-flex flex-wrap gap-1">
          {(
            [
              { id: "base64", label: "Base64 Encode / Decode" },
              { id: "url", label: "URL & Query Parser" },
              { id: "jwt", label: "JWT Token Inspector" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? "bg-zinc-950 text-white shadow-xs dark:bg-white dark:text-zinc-950"
                  : "text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="px-2 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
          100% offline — secrets &amp; tokens stay on your device
        </span>
      </div>

      {/* BASE64 PANEL */}
      {activeTab === "base64" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
                {(["encode", "decode"] as const).map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => {
                      if (dir === "decode" && b64Direction === "encode") {
                        setB64Encoded(b64OutputResult.output);
                      } else if (dir === "encode" && b64Direction === "decode" && b64OutputResult.ok) {
                        setB64Plain(b64OutputResult.output);
                      }
                      setB64Direction(dir);
                    }}
                    className={`rounded-md px-3 py-1 text-xs font-semibold capitalize ${
                      b64Direction === dir
                        ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50"
                        : "text-zinc-600 dark:text-zinc-400"
                    }`}
                  >
                    {dir}
                  </button>
                ))}
              </div>

              {b64Direction === "encode" && (
                <label className="inline-flex cursor-pointer items-center gap-1.5 px-2 text-xs text-zinc-700 dark:text-zinc-300">
                  <input
                    type="checkbox"
                    checked={b64UrlSafe}
                    onChange={(e) => setB64UrlSafe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-blue-600"
                  />
                  Base64URL safe (- / _, no padding)
                </label>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (b64Direction === "encode") {
                    setB64Encoded(b64OutputResult.output);
                    setB64Direction("decode");
                  } else if (b64OutputResult.ok) {
                    setB64Plain(b64OutputResult.output);
                    setB64Direction("encode");
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Swap
              </button>
              <CopyButton text={b64OutputResult.output} label="Copy Output" />
              <button
                type="button"
                onClick={() => {
                  setB64Plain("");
                  setB64Encoded("");
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="b64-input"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
              >
                {b64Direction === "encode" ? "Plain UTF-8 Text Input" : "Base64 / Base64URL Input"}
              </label>
              <textarea
                id="b64-input"
                rows={8}
                spellCheck={false}
                value={b64Direction === "encode" ? b64Plain : b64Encoded}
                onChange={(e) =>
                  b64Direction === "encode"
                    ? setB64Plain(e.target.value)
                    : setB64Encoded(e.target.value)
                }
                placeholder={
                  b64Direction === "encode"
                    ? "Enter plain text, JSON, or Unicode string..."
                    : "Paste standard Base64 or Base64URL string..."
                }
                className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-zinc-950 focus:border-blue-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                  {b64Direction === "encode" ? "Base64 Output" : "Decoded UTF-8 Output"}
                </span>
                <button
                  type="button"
                  disabled={!b64OutputResult.output}
                  onClick={() =>
                    downloadBlob(
                      new Blob([b64OutputResult.output], {
                        type: "text/plain;charset=utf-8",
                      }),
                      b64Direction === "encode" ? "encoded-base64.txt" : "decoded-text.txt"
                    )
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:underline disabled:opacity-40 dark:text-blue-400"
                >
                  <Download className="h-3 w-3" />
                  Download .txt
                </button>
              </div>
              {b64OutputResult.ok ? (
                <textarea
                  readOnly
                  rows={8}
                  value={b64OutputResult.output}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 font-mono text-xs leading-relaxed text-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-100"
                />
              ) : (
                <div className="flex min-h-[12.5rem] items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{b64OutputResult.error}</span>
                </div>
              )}
            </div>
          </div>

          {/* Local File / Image -> Base64 Data URI */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                  File / Image to Base64 Data URI
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {fileLabel
                    ? `Converted locally: ${fileLabel}`
                    : "Convert PNG, SVG, JPG, or small assets (up to 5 MB) into inline Base64 Data URIs."}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    handleFileToBase64(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  <FileUp className="h-3.5 w-3.5" />
                  Choose Local File
                </button>
                {fileDataUri && <CopyButton text={fileDataUri} label="Copy Data URI" />}
              </div>
            </div>
            {fileError && (
              <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                {fileError}
              </p>
            )}
            {fileDataUri && (
              <textarea
                readOnly
                rows={3}
                value={fileDataUri}
                className="mt-3 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11px] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              />
            )}
          </div>
        </div>
      )}

      {/* URL ENCODER & QUERY PARSER PANEL */}
      {activeTab === "url" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
                {(["encode", "decode"] as const).map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => {
                      if (dir === "decode" && urlDirection === "encode") {
                        setUrlEncoded(urlOutputResult.output);
                      } else if (dir === "encode" && urlDirection === "decode" && urlOutputResult.ok) {
                        setUrlPlain(urlOutputResult.output);
                      }
                      setUrlDirection(dir);
                    }}
                    className={`rounded-md px-3 py-1 text-xs font-semibold capitalize ${
                      urlDirection === dir
                        ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50"
                        : "text-zinc-600 dark:text-zinc-400"
                    }`}
                  >
                    {dir}
                  </button>
                ))}
              </div>

              <select
                value={urlMode}
                onChange={(e) => setUrlMode(e.target.value as "component" | "uri")}
                className="h-8 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
              >
                <option value="component">encodeURIComponent (Params &amp; Values)</option>
                <option value="uri">encodeURI (Preserve : / ? &amp; =)</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <CopyButton text={urlOutputResult.output} label="Copy Output" />
              <button
                type="button"
                onClick={() => {
                  setUrlPlain("");
                  setUrlEncoded("");
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="url-input"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
              >
                {urlDirection === "encode" ? "Decoded URL / Query Text" : "Percent-Encoded Input"}
              </label>
              <textarea
                id="url-input"
                rows={6}
                spellCheck={false}
                value={urlDirection === "encode" ? urlPlain : urlEncoded}
                onChange={(e) =>
                  urlDirection === "encode"
                    ? setUrlPlain(e.target.value)
                    : setUrlEncoded(e.target.value)
                }
                placeholder="Paste URL, query string, or parameter value..."
                className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-zinc-950 focus:border-blue-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                {urlDirection === "encode" ? "Encoded Result" : "Decoded Result"}
              </span>
              {urlOutputResult.ok ? (
                <textarea
                  readOnly
                  rows={6}
                  value={urlOutputResult.output}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 font-mono text-xs leading-relaxed text-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-100"
                />
              ) : (
                <div className="flex min-h-[10rem] items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{urlOutputResult.error}</span>
                </div>
              )}
            </div>
          </div>

          {/* Parsed URL Breakdown */}
          {(urlParts.validUrl || urlParts.params.length > 0) && (
            <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                Parsed URL Components &amp; Query Parameters
              </h3>
              {urlParts.validUrl && (
                <div className="grid gap-2 sm:grid-cols-4">
                  {[
                    { label: "Protocol", val: urlParts.protocol },
                    { label: "Host", val: urlParts.host },
                    { label: "Path", val: urlParts.pathname },
                    { label: "Hash", val: urlParts.hash || "—" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/40"
                    >
                      <div className="text-[11px] font-medium text-zinc-500">{item.label}</div>
                      <div className="mt-0.5 truncate font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {item.val}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {urlParts.params.length > 0 && (
                <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="bg-zinc-50 text-[11px] uppercase text-zinc-500 dark:bg-zinc-900">
                      <tr>
                        <th className="px-3 py-2">Query Key</th>
                        <th className="px-3 py-2">Decoded Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
                      {urlParts.params.map((p, i) => (
                        <tr key={`${p.key}-${i}`}>
                          <td className="px-3 py-2 font-semibold text-blue-700 dark:text-blue-300">
                            {p.key}
                          </td>
                          <td className="break-all px-3 py-2 text-zinc-800 dark:text-zinc-200">
                            {p.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* JWT INSPECTOR PANEL */}
      {activeTab === "jwt" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setJwtInput(SAMPLE_JWT)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Load Sample JWT
              </button>
              <button
                type="button"
                onClick={() => setJwtInput("")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>

            {jwtResult.valid && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-zinc-100 px-2.5 py-1 font-mono text-xs font-bold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                  alg: {jwtResult.algorithm}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                    jwtResult.expirationStatus === "active"
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                      : jwtResult.expirationStatus === "expired"
                      ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                      : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                  }`}
                >
                  {jwtResult.expirationStatus === "active" ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : jwtResult.expirationStatus === "expired" ? (
                    <ShieldAlert className="h-3.5 w-3.5" />
                  ) : (
                    <Clock className="h-3.5 w-3.5" />
                  )}
                  {jwtResult.expirationLabel}
                </span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="jwt-token-input"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
            >
              Encoded JWT (Bearer prefix optional)
            </label>
            <textarea
              id="jwt-token-input"
              rows={4}
              spellCheck={false}
              value={jwtInput}
              onChange={(e) => setJwtInput(e.target.value)}
              placeholder="Paste eyJhbGciOi... header.payload.signature token"
              className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-zinc-950 focus:border-blue-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          {jwtResult.parts && (
            <div className="break-all rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-900/50">
              <span className="text-rose-600 dark:text-rose-400">{jwtResult.parts[0]}</span>
              <span className="text-zinc-400">.</span>
              <span className="text-blue-600 dark:text-blue-400">{jwtResult.parts[1]}</span>
              <span className="text-zinc-400">.</span>
              <span className="text-emerald-600 dark:text-emerald-400">{jwtResult.parts[2]}</span>
            </div>
          )}

          {jwtResult.error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{jwtResult.error}</span>
            </div>
          )}

          {jwtResult.valid && (
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-2 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    Decoded Header
                  </span>
                  <CopyButton text={jwtResult.headerPretty} label="Copy Header" />
                </div>
                <pre className="overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-3 font-mono text-xs text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
                  {jwtResult.headerPretty}
                </pre>

                {jwtResult.timestamps.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                      Human-Readable Timestamps
                    </div>
                    {jwtResult.timestamps.map((ts) => (
                      <div
                        key={ts.claim}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200/80 bg-zinc-50 px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/50"
                      >
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">
                          {ts.label}
                        </span>
                        <span className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                          {ts.iso}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    Decoded Payload Claims
                  </span>
                  <CopyButton text={jwtResult.payloadPretty} label="Copy Payload" />
                </div>
                <pre className="max-h-80 overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-3 font-mono text-xs text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
                  {jwtResult.payloadPretty}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

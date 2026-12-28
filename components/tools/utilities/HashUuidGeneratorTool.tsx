"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, FileUp, Hash, RefreshCw, XCircle } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import {
  digestBytesHex,
  generateNanoId,
  generateUlid,
  generateUuidV4,
} from "@/lib/crypto-dev-utils";

type TabMode = "hash" | "uuid";
type HashAlgo = "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512";

const ALGOS: HashAlgo[] = ["SHA-256", "SHA-512", "SHA-384", "SHA-1"];

export function HashUuidGeneratorTool() {
  const [tab, setTab] = useState<TabMode>("hash");

  // Hash text/file state
  const [textInput, setTextInput] = useState("StudentKit runs 100% in your browser.");
  const [hashes, setHashes] = useState<Record<HashAlgo, string>>({
    "SHA-256": "",
    "SHA-512": "",
    "SHA-384": "",
    "SHA-1": "",
  });
  const [uppercase, setUppercase] = useState(false);
  const [verifyChecksum, setVerifyChecksum] = useState("");
  const [hashedFileLabel, setHashedFileLabel] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // UUID / ID state
  const [idType, setIdType] = useState<"uuid" | "ulid" | "nanoid">("uuid");
  const [batchCount, setBatchCount] = useState(5);
  const [nanoSize, setNanoSize] = useState(21);
  const [ids, setIds] = useState<string[]>(() =>
    Array.from({ length: 5 }, () => generateUuidV4())
  );

  // Compute text hashes asynchronously via Web Crypto API
  useEffect(() => {
    if (hashedFileLabel) return;
    let active = true;
    const bytes = new TextEncoder().encode(textInput);

    Promise.all(ALGOS.map((alg) => digestBytesHex(bytes, alg)))
      .then((results) => {
        if (!active) return;
        const map = {} as Record<HashAlgo, string>;
        ALGOS.forEach((alg, idx) => {
          map[alg] = results[idx];
        });
        setHashes(map);
      })
      .catch(() => {
        // ignore subtle crypto errors
      });

    return () => {
      active = false;
    };
  }, [textInput, hashedFileLabel]);

  async function handleFileHash(file: File | undefined) {
    if (!file) return;
    setFileError(null);
    if (file.size > 150 * 1024 * 1024) {
      setFileError("File exceeds 150 MB browser memory limit.");
      return;
    }
    try {
      const buffer = await file.arrayBuffer();
      const results = await Promise.all(
        ALGOS.map((alg) => digestBytesHex(buffer, alg))
      );
      const map = {} as Record<HashAlgo, string>;
      ALGOS.forEach((alg, idx) => {
        map[alg] = results[idx];
      });
      setHashes(map);
      setHashedFileLabel(`${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
    } catch {
      setFileError(`Could not compute hashes for "${file.name}".`);
    }
  }

  function regenerateIds(
    nextType = idType,
    nextCount = batchCount,
    nextNano = nanoSize
  ) {
    const out: string[] = [];
    for (let i = 0; i < nextCount; i++) {
      if (nextType === "uuid") out.push(generateUuidV4());
      else if (nextType === "ulid") out.push(generateUlid(Date.now() + i));
      else out.push(generateNanoId(nextNano));
    }
    setIds(out);
  }

  const normalizedExpected = verifyChecksum.trim().toLowerCase();
  const matchedAlgo = normalizedExpected
    ? ALGOS.find((alg) => hashes[alg]?.toLowerCase() === normalizedExpected) ?? null
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-2 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="inline-flex gap-1">
          {(
            [
              { id: "hash", label: "SHA-256 / File Checksum" },
              { id: "uuid", label: "UUID / ULID / NanoID" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                tab === t.id
                  ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                  : "text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <span className="inline-flex items-center gap-1.5 px-2 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
          <Hash className="h-3.5 w-3.5" />
          Native Web Crypto — zero server uploads
        </span>
      </div>

      {tab === "hash" ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={(e) => {
                  void handleFileHash(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <FileUp className="h-3.5 w-3.5" />
                Hash Any Local File
              </button>
              {hashedFileLabel && (
                <button
                  type="button"
                  onClick={() => setHashedFileLabel(null)}
                  className="rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200"
                >
                  Switch back to Text Mode
                </button>
              )}
            </div>

            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={uppercase}
                onChange={(e) => setUppercase(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-blue-600"
              />
              Uppercase Hex
            </label>
          </div>

          {fileError && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
              {fileError}
            </div>
          )}

          {hashedFileLabel ? (
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs font-medium text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-200">
              Computed hashes locally for file: <strong>{hashedFileLabel}</strong>
            </div>
          ) : (
            <div className="space-y-2">
              <label
                htmlFor="hash-text-input"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
              >
                Input Text (UTF-8)
              </label>
              <textarea
                id="hash-text-input"
                rows={4}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Type or paste text to hash in real time..."
                className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-zinc-950 focus:border-blue-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>
          )}

          <div className="space-y-2.5">
            {ALGOS.map((alg) => {
              const display = uppercase ? hashes[alg].toUpperCase() : hashes[alg];
              return (
                <div
                  key={alg}
                  className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                      {alg}
                    </div>
                    <code className="block break-all font-mono text-xs text-zinc-900 dark:text-zinc-100">
                      {display || "Computing..."}
                    </code>
                  </div>
                  <CopyButton text={display} label="Copy" />
                </div>
              );
            })}
          </div>

          <div className="space-y-2 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
            <label
              htmlFor="checksum-verify"
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Verify Against Expected Checksum
            </label>
            <input
              id="checksum-verify"
              type="text"
              value={verifyChecksum}
              onChange={(e) => setVerifyChecksum(e.target.value)}
              placeholder="Paste expected SHA-256 / SHA-512 hash here to verify exact match..."
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-900"
            />
            {normalizedExpected &&
              (matchedAlgo ? (
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Verified exact match against {matchedAlgo}!
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  <XCircle className="h-4 w-4" />
                  Does not match any computed digest above.
                </div>
              ))}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={idType}
                onChange={(e) => {
                  const next = e.target.value as "uuid" | "ulid" | "nanoid";
                  setIdType(next);
                  regenerateIds(next, batchCount, nanoSize);
                }}
                aria-label="ID format"
                className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-900"
              >
                <option value="uuid">UUID v4 (RFC 4122)</option>
                <option value="ulid">ULID (Time-Sortable)</option>
                <option value="nanoid">NanoID (URL-Safe)</option>
              </select>

              <select
                value={batchCount}
                onChange={(e) => {
                  const nextCount = Number(e.target.value);
                  setBatchCount(nextCount);
                  regenerateIds(idType, nextCount, nanoSize);
                }}
                aria-label="Quantity"
                className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
              >
                {[1, 5, 10, 25].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "ID" : "IDs"}
                  </option>
                ))}
              </select>

              {idType === "nanoid" && (
                <select
                  value={nanoSize}
                  onChange={(e) => {
                    const s = Number(e.target.value);
                    setNanoSize(s);
                    regenerateIds("nanoid", batchCount, s);
                  }}
                  aria-label="NanoID length"
                  className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
                >
                  {[12, 16, 21, 32].map((s) => (
                    <option key={s} value={s}>
                      {s} chars
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => regenerateIds()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Generate Fresh IDs
              </button>
              <CopyButton text={ids.join("\n")} label="Copy All" />
            </div>
          </div>

          <div className="space-y-2">
            {ids.map((id, i) => (
              <div
                key={`${id}-${i}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <code className="font-mono text-sm text-zinc-950 dark:text-zinc-100">
                  {id}
                </code>
                <CopyButton text={id} label="Copy" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

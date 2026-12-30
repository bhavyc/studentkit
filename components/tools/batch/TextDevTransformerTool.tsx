"use client";

import { useMemo, useState } from "react";
import { Download, RotateCcw, Volume2 } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import {
  beautifyCssSimple,
  caesarShift,
  decodeHtmlEntities,
  encodeHtmlEntities,
  extractTokensFromText,
  formatSqlSimple,
  fromAsciiBinaryHex,
  htmlToMarkdownSimple,
  jsObjectLiteralToJson,
  jsonToYamlSimple,
  markdownToHtmlSimple,
  minifyCssSimple,
  morseToText,
  rot47,
  styleUnicodeText,
  textToMorse,
  toAsciiBinaryHex,
  toSlug,
  upsideDownText,
  yamlToJsonSimple,
} from "@/lib/batch-text-dev";
import { downloadBlob } from "@/lib/pdf-utils";

const SAMPLE_LINES = `alpha
Beta
alpha
Gamma
delta
Beta
epsilon`;

export function TextDevTransformerTool({ slug }: { slug: string }) {
  if (slug === "markdown-table-generator") return <MarkdownTablePanel />;
  if (slug === "lorem-ipsum-generator") return <LoremIpsumPanel />;
  return <GenericTextDevPanel slug={slug} />;
}

const LOREM_SENTENCES = [
  "StudentKit builds fast privacy-first browser utilities with zero server dependencies.",
  "Modern academic productivity relies on clean workflows, local processing, and distraction-free focus.",
  "Consistent typography, readable contrast, and concise summaries improve project reports.",
  "Every client-side transformation keeps unpublished drafts safely on your device.",
  "Structured outlines turn dense research notes into clear study guides before finals.",
  "Responsive layouts adapt seamlessly across desktops, tablets, and campus mobile screens.",
];

function LoremIpsumPanel() {
  const [unit, setUnit] = useState<"paragraphs" | "sentences" | "words">("paragraphs");
  const [count, setCount] = useState(3);
  const [asHtml, setAsHtml] = useState(false);

  const output = useMemo(() => {
    const safeCount = Math.max(1, Math.min(30, count));
    if (unit === "words") {
      const pool = LOREM_SENTENCES.join(" ").replace(/[.,]/g, "").split(/\s+/);
      const words = Array.from({ length: safeCount }, (_, i) => pool[i % pool.length]);
      return words.join(" ") + ".";
    }
    if (unit === "sentences") {
      const items = Array.from({ length: safeCount }, (_, i) => LOREM_SENTENCES[i % LOREM_SENTENCES.length]);
      return asHtml ? items.map((s) => `<p>${s}</p>`).join("\n") : items.join(" ");
    }
    const paras = Array.from({ length: safeCount }, (_, p) => {
      const s1 = LOREM_SENTENCES[(p * 2) % LOREM_SENTENCES.length];
      const s2 = LOREM_SENTENCES[(p * 2 + 1) % LOREM_SENTENCES.length];
      const s3 = LOREM_SENTENCES[(p * 2 + 2) % LOREM_SENTENCES.length];
      return `${s1} ${s2} ${s3}`;
    });
    return asHtml ? paras.map((p) => `<p>${p}</p>`).join("\n\n") : paras.join("\n\n");
  }, [unit, count, asHtml]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as "paragraphs" | "sentences" | "words")}
            className="h-9 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value="paragraphs">Paragraphs</option>
            <option value="sentences">Sentences</option>
            <option value="words">Words</option>
          </select>
          <input
            type="number"
            min={1}
            max={30}
            value={count}
            onChange={(e) => setCount(Number(e.target.value) || 1)}
            className="h-9 w-20 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 font-mono text-xs font-bold dark:border-zinc-700 dark:bg-zinc-900"
          />
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs">
            <input type="checkbox" checked={asHtml} onChange={(e) => setAsHtml(e.target.checked)} className="accent-blue-600" />
            Wrap in &lt;p&gt; tags
          </label>
        </div>
        <CopyButton text={output} label="Copy Text" />
      </div>
      <textarea
        readOnly
        rows={10}
        value={output}
        className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 text-sm leading-relaxed dark:border-zinc-800 dark:bg-zinc-950"
      />
    </div>
  );
}

function MarkdownTablePanel() {
  const [rows, setRows] = useState<string[][]>([
    ["Tool", "Category", "Runs Offline"],
    ["Merge PDF", "PDF Tools", "Yes"],
    ["Text Diff", "Study Tools", "Yes"],
    ["Regex Tester", "Utilities", "Yes"],
  ]);
  const [align, setAlign] = useState<"left" | "center" | "right">("left");

  const markdown = useMemo(() => {
    if (rows.length === 0) return "";
    const cols = rows[0].length;
    const sepToken = align === "center" ? ":---:" : align === "right" ? "---:" : "---";
    const lines = [
      `| ${rows[0].join(" | ")} |`,
      `| ${Array.from({ length: cols }, () => sepToken).join(" | ")} |`,
      ...rows.slice(1).map((r) => `| ${r.join(" | ")} |`),
    ];
    return lines.join("\n");
  }, [rows, align]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRows((p) => [...p, Array.from({ length: p[0]?.length ?? 3 }, () => "Cell")])}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
          >
            + Add Row
          </button>
          <button
            type="button"
            onClick={() => setRows((p) => p.map((r, i) => [...r, i === 0 ? `Col ${r.length + 1}` : "Value"]))}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
          >
            + Add Column
          </button>
          <select
            value={align}
            onChange={(e) => setAlign(e.target.value as "left" | "center" | "right")}
            className="h-8 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value="left">Align Left</option>
            <option value="center">Align Center</option>
            <option value="right">Align Right</option>
          </select>
        </div>
        <CopyButton text={markdown} label="Copy Markdown" />
      </div>

      <div className="overflow-auto rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
        <table className="w-full border-collapse">
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => (
                  <td key={ci} className="p-1">
                    <input
                      type="text"
                      value={cell}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((r, rIdx) =>
                            rIdx === ri ? r.map((c, cIdx) => (cIdx === ci ? e.target.value : c)) : r
                          )
                        )
                      }
                      className={`h-8 w-full rounded border border-zinc-200 px-2 text-xs dark:border-zinc-700 ${
                        ri === 0 ? "bg-zinc-100 font-bold dark:bg-zinc-800" : "bg-white dark:bg-zinc-950"
                      }`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <pre className="overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-900/60">
        {markdown}
      </pre>
    </div>
  );
}

function getDefaultInput(slug: string): string {
  switch (slug) {
    case "remove-duplicate-lines":
    case "line-numbering-prefix-suffix":
    case "list-to-json-sql-csv":
      return SAMPLE_LINES;
    case "slug-url-generator":
      return "10 Tips for Faster Studying in College (2026 Edition)!";
    case "html-entity-encoder":
      return `<button class="btn">Save & Continue</button>`;
    case "html-markdown-converter":
      return `<h1>Study Notes</h1>\n<p>Use <strong>active recall</strong> and <a href="https://studentkit.toolskits.workers.dev/">StudentKit</a>.</p>`;
    case "yaml-json-converter":
      return `name: studentkit\nversion: 2\nfree: true\nfeatures:\n  - pdf\n  - notes\n  - calculators`;
    case "xml-json-formatter":
      return `<course code="CS101"><title>Data Structures</title><credits>4</credits></course>`;
    case "sql-formatter-beautifier":
      return `select id, name, gpa from students where gpa >= 8.5 and active = true order by gpa desc limit 20;`;
    case "css-minifier-beautifier":
      return `.card {\n  border-radius: 16px;\n  padding: 20px;\n  /* subtle shadow */\n  background: #ffffff;\n}`;
    case "js-object-json-converter":
      return `{\n  name: 'StudentKit',\n  tools: 152,\n  offline: true,\n}`;
    case "email-url-extractor":
      return `Reach out to team@studentkit.dev or help@university.edu.\nVisit https://studentkit.toolskits.workers.dev/ #productivity #edtech 2026`;
    case "morse-code-translator":
      return "HELLO STUDENTKIT";
    default:
      return "StudentKit builds fast local tools in TypeScript and Next.js";
  }
}

function GenericTextDevPanel({ slug }: { slug: string }) {
  const [input, setInput] = useState(() => getDefaultInput(slug));
  const [caseMode, setCaseMode] = useState<"title" | "upper" | "lower" | "sentence" | "camel" | "pascal" | "snake" | "kebab" | "const">("title");
  const [dirMode, setDirMode] = useState<"a" | "b">("a");
  const [findStr, setFindStr] = useState("local");
  const [replaceStr, setReplaceStr] = useState("browser-side");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [shift, setShift] = useState(13);
  const [prefixStr, setPrefixStr] = useState("");
  const [suffixStr, setSuffixStr] = useState("");
  const [addNumbers, setAddNumbers] = useState(true);
  const [binFormat, setBinFormat] = useState<"binary" | "hex" | "octal" | "decimal">("binary");
  const [unicodeStyle, setUnicodeStyle] = useState<"bold" | "italic" | "monospace" | "script" | "strikethrough" | "smallcaps">("bold");
  const [listTarget, setListTarget] = useState<"json" | "sql" | "csv" | "ul">("json");
  const [extractKind, setExtractKind] = useState<"emails" | "urls" | "hashtags" | "numbers">("emails");

  const result = useMemo<{ text: string; error?: string; extra?: string }>(() => {
    switch (slug) {
      case "case-converter": {
        const words = input.replace(/([a-z])([A-Z])/g, "$1 $2").split(/[\s_-]+/).filter(Boolean);
        const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
        if (caseMode === "upper") return { text: input.toUpperCase() };
        if (caseMode === "lower") return { text: input.toLowerCase() };
        if (caseMode === "title") return { text: input.replace(/\w\S*/g, cap) };
        if (caseMode === "sentence") return { text: input.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase()) };
        if (caseMode === "camel") return { text: words.map((w, i) => (i === 0 ? w.toLowerCase() : cap(w))).join("") };
        if (caseMode === "pascal") return { text: words.map(cap).join("") };
        if (caseMode === "snake") return { text: words.map((w) => w.toLowerCase()).join("_") };
        if (caseMode === "kebab") return { text: words.map((w) => w.toLowerCase()).join("-") };
        return { text: words.map((w) => w.toUpperCase()).join("_") };
      }
      case "slug-url-generator":
        return {
          text: input
            .split(/\r?\n/)
            .map((line) => toSlug(line, "-", caseSensitive))
            .filter(Boolean)
            .join("\n"),
        };
      case "remove-duplicate-lines": {
        const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        const seen = new Set<string>();
        const unique: string[] = [];
        for (const l of lines) {
          const key = caseSensitive ? l : l.toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            unique.push(l);
          }
        }
        if (dirMode === "b") unique.sort((a, b) => a.localeCompare(b));
        return { text: unique.join("\n"), extra: `Removed ${lines.length - unique.length} duplicates` };
      }
      case "find-and-replace-text": {
        if (!findStr) return { text: input, extra: "0 replacements" };
        const esc = findStr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const re = new RegExp(esc, caseSensitive ? "g" : "gi");
        const count = (input.match(re) ?? []).length;
        return { text: input.replace(re, replaceStr), extra: `${count} replacements` };
      }
      case "line-numbering-prefix-suffix": {
        const lines = input.split(/\r?\n/);
        return {
          text: lines
            .map((l, i) => `${addNumbers ? `${i + 1}. ` : ""}${prefixStr}${l}${suffixStr}`)
            .join("\n"),
        };
      }
      case "text-reverser-upside-down":
        return {
          text: dirMode === "a" ? input.split("").reverse().join("") : upsideDownText(input),
          extra: `Words flipped: ${input.trim().split(/\s+/).reverse().join(" ")}`,
        };
      case "whitespace-line-break-cleaner":
        return {
          text:
            dirMode === "a"
              ? input.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").split("\n").map((l) => l.trim()).join("\n").trim()
              : input.replace(/\r?\n+/g, " ").replace(/\s+/g, " ").trim(),
        };
      case "morse-code-translator":
        return { text: dirMode === "a" ? textToMorse(input) : morseToText(input) };
      case "binary-hex-ascii-text": {
        if (dirMode === "a") return { text: toAsciiBinaryHex(input, binFormat) };
        const dec = fromAsciiBinaryHex(input, binFormat);
        return { text: dec.text, error: dec.error ?? undefined };
      }
      case "caesar-rot13-cipher":
        return {
          text: dirMode === "a" ? caesarShift(input, shift) : rot47(input),
        };
      case "word-frequency-analyzer": {
        const tokens = input.toLowerCase().match(/[a-z0-9']+/g) ?? [];
        const freq = new Map<string, number>();
        for (const t of tokens) freq.set(t, (freq.get(t) ?? 0) + 1);
        const top = Array.from(freq.entries()).sort((a, b) => b[1] - a[1]);
        return {
          text: top.map(([w, c]) => `${w}: ${c} (${((c / Math.max(1, tokens.length)) * 100).toFixed(1)}%)`).join("\n"),
          extra: `${tokens.length} words, ${freq.size} unique`,
        };
      }
      case "fancy-unicode-text-generator":
        return { text: styleUnicodeText(input, unicodeStyle) };
      case "list-to-json-sql-csv": {
        const items = input.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
        if (listTarget === "json") return { text: JSON.stringify(items, null, 2) };
        if (listTarget === "sql") return { text: `(${items.map((x) => `'${x.replace(/'/g, "''")}'`).join(", ")})` };
        if (listTarget === "ul") return { text: `<ul>\n${items.map((x) => `  <li>${x}</li>`).join("\n")}\n</ul>` };
        return { text: items.join(", ") };
      }
      case "email-url-extractor": {
        const found = extractTokensFromText(input, extractKind);
        return { text: found.join("\n"), extra: `${found.length} unique ${extractKind} found` };
      }
      case "html-entity-encoder":
        return { text: dirMode === "a" ? encodeHtmlEntities(input) : decodeHtmlEntities(input) };
      case "html-markdown-converter":
        return { text: dirMode === "a" ? htmlToMarkdownSimple(input) : markdownToHtmlSimple(input) };
      case "yaml-json-converter": {
        if (dirMode === "a") {
          const r = yamlToJsonSimple(input);
          return { text: r.json, error: r.error ?? undefined };
        }
        try {
          return { text: jsonToYamlSimple(JSON.parse(input)) };
        } catch (err) {
          return { text: "", error: err instanceof Error ? err.message : "Invalid JSON input." };
        }
      }
      case "xml-json-formatter": {
        try {
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(input, "application/xml");
          const errNode = xmlDoc.querySelector("parsererror");
          if (errNode) return { text: "", error: errNode.textContent || "Invalid XML syntax." };
          const toObj = (node: Element): unknown => {
            const children = Array.from(node.children);
            if (children.length === 0) return node.textContent ?? "";
            const obj: Record<string, unknown> = {};
            for (const c of children) obj[c.tagName] = toObj(c);
            return obj;
          };
          return {
            text:
              dirMode === "a"
                ? JSON.stringify({ [xmlDoc.documentElement.tagName]: toObj(xmlDoc.documentElement) }, null, 2)
                : new XMLSerializer().serializeToString(xmlDoc),
          };
        } catch {
          return { text: "", error: "XML parser error." };
        }
      }
      case "sql-formatter-beautifier":
        return { text: formatSqlSimple(input) };
      case "css-minifier-beautifier": {
        const out = dirMode === "a" ? minifyCssSimple(input) : beautifyCssSimple(input);
        const saved = input.length > 0 ? Math.round(((input.length - out.length) / input.length) * 100) : 0;
        return { text: out, extra: dirMode === "a" ? `${saved}% smaller (${out.length} chars)` : `${out.length} chars` };
      }
      case "js-object-json-converter": {
        const r = jsObjectLiteralToJson(input);
        return { text: r.json, error: r.error ?? undefined };
      }
      default:
        return { text: input };
    }
  }, [slug, input, caseMode, dirMode, findStr, replaceStr, caseSensitive, shift, prefixStr, suffixStr, addNumbers, binFormat, unicodeStyle, listTarget, extractKind]);

  function playMorseBeep() {
    if (typeof window === "undefined") return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const morse = dirMode === "a" ? result.text : input;
    let time = ctx.currentTime + 0.05;
    const unit = 0.065;
    for (const ch of morse.slice(0, 120)) {
      if (ch === "." || ch === "-") {
        const dur = ch === "." ? unit : unit * 3;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 640;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + dur);
        time += dur + unit;
      } else if (ch === " ") {
        time += unit * 2;
      } else if (ch === "/") {
        time += unit * 4;
      }
    }
  }

  return (
    <div className="space-y-5">
      {/* Contextual Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="flex flex-wrap items-center gap-2">
          {slug === "case-converter" && (
            <select value={caseMode} onChange={(e) => setCaseMode(e.target.value as typeof caseMode)} className="h-8 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-900">
              <option value="title">Title Case</option>
              <option value="upper">UPPERCASE</option>
              <option value="lower">lowercase</option>
              <option value="sentence">Sentence case</option>
              <option value="camel">camelCase</option>
              <option value="pascal">PascalCase</option>
              <option value="snake">snake_case</option>
              <option value="kebab">kebab-case</option>
              <option value="const">CONSTANT_CASE</option>
            </select>
          )}

          {(slug === "morse-code-translator" ||
            slug === "binary-hex-ascii-text" ||
            slug === "html-entity-encoder" ||
            slug === "html-markdown-converter" ||
            slug === "yaml-json-converter" ||
            slug === "xml-json-formatter" ||
            slug === "css-minifier-beautifier" ||
            slug === "text-reverser-upside-down" ||
            slug === "whitespace-line-break-cleaner" ||
            slug === "caesar-rot13-cipher" ||
            slug === "remove-duplicate-lines") && (
            <div className="inline-flex rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-900">
              {(["a", "b"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDirMode(m)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                    dirMode === m ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950" : "text-zinc-600 dark:text-zinc-400"
                  }`}
                >
                  {slug === "morse-code-translator"
                    ? m === "a" ? "Text -> Morse" : "Morse -> Text"
                    : slug === "binary-hex-ascii-text"
                    ? m === "a" ? "Text -> Bytes" : "Bytes -> Text"
                    : slug === "html-entity-encoder"
                    ? m === "a" ? "Encode" : "Decode"
                    : slug === "html-markdown-converter"
                    ? m === "a" ? "HTML -> MD" : "MD -> HTML"
                    : slug === "yaml-json-converter"
                    ? m === "a" ? "YAML -> JSON" : "JSON -> YAML"
                    : slug === "xml-json-formatter"
                    ? m === "a" ? "XML -> JSON" : "Normalize XML"
                    : slug === "css-minifier-beautifier"
                    ? m === "a" ? "Minify CSS" : "Beautify CSS"
                    : slug === "text-reverser-upside-down"
                    ? m === "a" ? "Reverse" : "Upside Down"
                    : slug === "whitespace-line-break-cleaner"
                    ? m === "a" ? "Clean Spaces" : "Unwrap Lines"
                    : slug === "caesar-rot13-cipher"
                    ? m === "a" ? "Caesar / ROT13" : "ROT47"
                    : m === "a" ? "Keep Input Order" : "Dedupe & Sort A-Z"}
                </button>
              ))}
            </div>
          )}

          {slug === "binary-hex-ascii-text" && (
            <select value={binFormat} onChange={(e) => setBinFormat(e.target.value as typeof binFormat)} className="h-8 rounded-lg border border-zinc-200 bg-white px-2 text-xs dark:border-zinc-700 dark:bg-zinc-900">
              <option value="binary">Binary (Base 2)</option>
              <option value="hex">Hex (Base 16)</option>
              <option value="octal">Octal (Base 8)</option>
              <option value="decimal">Decimal ASCII</option>
            </select>
          )}

          {slug === "caesar-rot13-cipher" && dirMode === "a" && (
            <label className="flex items-center gap-1.5 text-xs">
              Shift:
              <input type="number" min={1} max={25} value={shift} onChange={(e) => setShift(Number(e.target.value) || 13)} className="h-8 w-14 rounded-lg border border-zinc-200 bg-white px-2 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-900" />
            </label>
          )}

          {slug === "fancy-unicode-text-generator" && (
            <select value={unicodeStyle} onChange={(e) => setUnicodeStyle(e.target.value as typeof unicodeStyle)} className="h-8 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-900">
              <option value="bold">Mathematical Bold</option>
              <option value="italic">Mathematical Italic</option>
              <option value="monospace">Monospace</option>
              <option value="script">Cursive Script</option>
              <option value="smallcaps">Small Caps</option>
              <option value="strikethrough">Strikethrough</option>
            </select>
          )}

          {slug === "list-to-json-sql-csv" && (
            <select value={listTarget} onChange={(e) => setListTarget(e.target.value as typeof listTarget)} className="h-8 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-900">
              <option value="json">JSON Array [&quot;a&quot;,&quot;b&quot;]</option>
              <option value="sql">SQL IN (&apos;a&apos;, &apos;b&apos;)</option>
              <option value="csv">Comma Separated</option>
              <option value="ul">HTML &lt;ul&gt; List</option>
            </select>
          )}

          {slug === "email-url-extractor" && (
            <select value={extractKind} onChange={(e) => setExtractKind(e.target.value as typeof extractKind)} className="h-8 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-900">
              <option value="emails">Emails</option>
              <option value="urls">URLs</option>
              <option value="hashtags">Hashtags</option>
              <option value="numbers">Numbers</option>
            </select>
          )}

          {slug === "morse-code-translator" && (
            <button type="button" onClick={playMorseBeep} className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">
              <Volume2 className="h-3.5 w-3.5" />
              Play Audio
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {result.extra && <span className="text-xs font-medium text-zinc-500">{result.extra}</span>}
          <CopyButton text={result.text} label="Copy Output" />
          <button
            type="button"
            disabled={!result.text}
            onClick={() => downloadBlob(new Blob([result.text], { type: "text/plain;charset=utf-8" }), `${slug}.txt`)}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
          >
            <Download className="h-3.5 w-3.5" />
            .txt
          </button>
          <button
            type="button"
            onClick={() => setInput("")}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Extra Find/Replace or Line Numbering inputs */}
      {slug === "find-and-replace-text" && (
        <div className="grid gap-3 sm:grid-cols-3">
          <input type="text" value={findStr} onChange={(e) => setFindStr(e.target.value)} placeholder="Find text..." className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-xs dark:border-zinc-700 dark:bg-zinc-950" />
          <input type="text" value={replaceStr} onChange={(e) => setReplaceStr(e.target.value)} placeholder="Replace with..." className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-xs dark:border-zinc-700 dark:bg-zinc-950" />
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="accent-blue-600" />
            Match case
          </label>
        </div>
      )}

      {slug === "line-numbering-prefix-suffix" && (
        <div className="grid gap-3 sm:grid-cols-3">
          <input type="text" value={prefixStr} onChange={(e) => setPrefixStr(e.target.value)} placeholder="Line prefix..." className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-xs dark:border-zinc-700 dark:bg-zinc-950" />
          <input type="text" value={suffixStr} onChange={(e) => setSuffixStr(e.target.value)} placeholder="Line suffix..." className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-xs dark:border-zinc-700 dark:bg-zinc-950" />
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={addNumbers} onChange={(e) => setAddNumbers(e.target.checked)} className="accent-blue-600" />
            Prepend line numbers
          </label>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <textarea
          rows={11}
          spellCheck={false}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste your input text or code here..."
          className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs leading-relaxed dark:border-zinc-800 dark:bg-zinc-950"
        />
        {result.error ? (
          <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
            {result.error}
          </div>
        ) : (
          <textarea
            readOnly
            rows={11}
            value={result.text}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 font-mono text-xs leading-relaxed dark:border-zinc-800 dark:bg-zinc-900/50"
          />
        )}
      </div>
    </div>
  );
}

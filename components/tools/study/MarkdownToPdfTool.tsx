"use client";

import { useMemo, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { marked, type Tokens } from "marked";
import { generateMarkdownPdf } from "@/lib/markdown-pdf";

const DEFAULT_MARKDOWN = `# CS 201 — Data Structures Study Summary

## Binary Search Trees (BST)
A Binary Search Tree maintains the invariant that for any node:
- Left subtree values are strictly **smaller** than the node key.
- Right subtree values are **greater** than the node key.

### Time Complexities
- Average Search / Insert / Delete: \`O(log n)\`
- Worst Case (skewed tree): \`O(n)\`

> Tip: Use balanced trees like AVL or Red-Black Trees to guarantee logarithmic height.

\`\`\`ts
function binarySearch(arr: number[], target: number): number {
  let lo = 0, hi = arr.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
\`\`\`
`;

function renderInlineText(text: string): React.ReactNode[] {
  const segments = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return segments.map((seg, i) => {
    if (seg.startsWith("**") && seg.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-zinc-950 dark:text-zinc-50">
          {seg.slice(2, -2)}
        </strong>
      );
    }
    if (seg.startsWith("`") && seg.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
        >
          {seg.slice(1, -1)}
        </code>
      );
    }
    if (seg.startsWith("*") && seg.endsWith("*")) {
      return <em key={i}>{seg.slice(1, -1)}</em>;
    }
    return <span key={i}>{seg}</span>;
  });
}

export function MarkdownToPdfTool() {
  const [title, setTitle] = useState("Data Structures Revision Sheet");
  const [markdown, setMarkdown] = useState(DEFAULT_MARKDOWN);
  const [pageSize, setPageSize] = useState<"a4" | "letter">("a4");
  const [fontSize, setFontSize] = useState(11);
  const [includePageNumbers, setIncludePageNumbers] = useState(true);

  const tokens = useMemo(() => marked.lexer(markdown), [markdown]);

  const handleExport = () => {
    generateMarkdownPdf(markdown, {
      title,
      pageSize,
      fontSize,
      includePageNumbers,
    });
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Document Header Title (optional)
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Biology Chapter 4 Notes"
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Page Size
          </label>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(e.target.value as "a4" | "letter")}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value="a4">A4</option>
            <option value="letter">US Letter</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Font Size
          </label>
          <select
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            <option value={10}>10 pt (Compact)</option>
            <option value={11}>11 pt (Standard)</option>
            <option value={12}>12 pt (Large)</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          <input
            type="checkbox"
            checked={includePageNumbers}
            onChange={(e) => setIncludePageNumbers(e.target.checked)}
            className="rounded accent-blue-600"
          />
          Include page numbers in footer
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTitle("");
              setMarkdown("");
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
          <button
            type="button"
            disabled={!markdown.trim()}
            onClick={handleExport}
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-zinc-950 px-4 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Download className="h-3.5 w-3.5" />
            Export PDF
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Markdown Input
          </label>
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            rows={16}
            placeholder="# Write or paste Markdown here..."
            className="w-full rounded-xl border border-zinc-200 bg-white p-4 font-mono text-xs leading-relaxed text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Live Document Preview
          </label>
          <div className="h-[372px] overflow-y-auto rounded-xl border border-zinc-200 bg-white p-5 text-sm leading-relaxed text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
            {title.trim() && (
              <div className="mb-4 border-b border-zinc-200 pb-2 text-lg font-bold text-zinc-950 dark:border-zinc-800 dark:text-zinc-50">
                {title}
              </div>
            )}
            <div className="space-y-3">
              {tokens.map((tok, idx) => {
                if (tok.type === "heading") {
                  const h = tok as Tokens.Heading;
                  const cls =
                    h.depth === 1
                      ? "text-xl font-bold text-zinc-950 dark:text-zinc-50"
                      : h.depth === 2
                        ? "text-base font-bold text-zinc-950 dark:text-zinc-50 pt-1"
                        : "text-sm font-semibold text-zinc-900 dark:text-zinc-100";
                  return (
                    <div key={idx} className={cls}>
                      {renderInlineText(h.text)}
                    </div>
                  );
                }
                if (tok.type === "paragraph") {
                  return (
                    <p key={idx}>{renderInlineText((tok as Tokens.Paragraph).text)}</p>
                  );
                }
                if (tok.type === "list") {
                  const l = tok as Tokens.List;
                  const Tag = l.ordered ? "ol" : "ul";
                  return (
                    <Tag
                      key={idx}
                      className={`space-y-1 pl-5 ${l.ordered ? "list-decimal" : "list-disc"}`}
                    >
                      {l.items.map((item, k) => (
                        <li key={k}>{renderInlineText(item.text)}</li>
                      ))}
                    </Tag>
                  );
                }
                if (tok.type === "blockquote") {
                  return (
                    <blockquote
                      key={idx}
                      className="border-l-2 border-blue-500 pl-3 italic text-zinc-600 dark:text-zinc-400"
                    >
                      {renderInlineText((tok as Tokens.Blockquote).text)}
                    </blockquote>
                  );
                }
                if (tok.type === "code") {
                  return (
                    <pre
                      key={idx}
                      className="overflow-x-auto rounded-lg bg-zinc-100 p-3 font-mono text-xs text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100"
                    >
                      <code>{(tok as Tokens.Code).text}</code>
                    </pre>
                  );
                }
                if (tok.type === "hr") {
                  return <hr key={idx} className="border-zinc-200 dark:border-zinc-800" />;
                }
                return null;
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

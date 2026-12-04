"use client";

import { useMemo, useState } from "react";
import { Download, RotateCcw, Sparkles } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import { downloadBlob } from "@/lib/pdf-utils";

const SAMPLE_ESSAY = `Academic productivity depends less on long marathon study hours and more on deliberate, structured review cycles. When college students break complex reading assignments into active recall checkpoints, retention improves noticeably.

Good notes summarize core arguments in your own words, highlight key definitions, and leave room for practice questions before exam week arrives.`;

const STOP_WORDS = new Set([
  "the", "and", "a", "an", "to", "of", "in", "for", "on", "is", "it", "that",
  "with", "as", "by", "or", "are", "be", "this", "from", "at", "was", "were",
]);

export function WordCounterTool() {
  const [text, setText] = useState("");

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const wordsList = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const words = wordsList.length;
    const charsWithSpaces = text.length;
    const charsWithoutSpaces = text.replace(/\s/g, "").length;
    const sentences = trimmed
      ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
      : 0;
    const readingMins = words === 0 ? 0 : Math.max(1, Math.ceil(words / 200));
    const speakingMins = words === 0 ? 0 : Math.max(1, Math.ceil(words / 130));
    const avgWordLen =
      words === 0
        ? "0.0"
        : (
            wordsList.reduce((acc, w) => acc + w.replace(/[^\p{L}\p{N}]/gu, "").length, 0) /
            words
          ).toFixed(1);

    const freq = new Map<string, number>();
    for (const raw of wordsList) {
      const clean = raw.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
      if (clean.length < 3 || STOP_WORDS.has(clean)) continue;
      freq.set(clean, (freq.get(clean) ?? 0) + 1);
    }
    const topWords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return {
      words,
      charsWithSpaces,
      charsWithoutSpaces,
      sentences,
      paragraphs,
      readingMins,
      speakingMins,
      avgWordLen,
      topWords,
    };
  }, [text]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Words", value: stats.words },
          { label: "Characters", value: stats.charsWithSpaces },
          { label: "No Spaces", value: stats.charsWithoutSpaces },
          { label: "Sentences", value: stats.sentences },
          { label: "Paragraphs", value: stats.paragraphs },
          { label: "Avg Word Len", value: stats.avgWordLen },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60"
          >
            <div className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              {card.value}
            </div>
            <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {card.label}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400">
          <span>
            Est. reading time:{" "}
            <strong className="text-zinc-950 dark:text-zinc-100">
              {stats.readingMins} min
            </strong>
          </span>
          <span>·</span>
          <span>
            Est. speaking time:{" "}
            <strong className="text-zinc-950 dark:text-zinc-100">
              {stats.speakingMins} min
            </strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setText(SAMPLE_ESSAY)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load Sample
          </button>
          <CopyButton text={text} label="Copy Text" />
          <button
            type="button"
            disabled={!text}
            onClick={() =>
              downloadBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), "essay.txt")
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <Download className="h-3.5 w-3.5" />
            Export .txt
          </button>
          <button
            type="button"
            onClick={() => setText("")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={11}
        placeholder="Paste or start typing your essay, lab abstract, or assignment response..."
        className="w-full rounded-xl border border-zinc-200 bg-white p-4 text-sm leading-relaxed text-zinc-950 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
      />

      {stats.topWords.length > 0 && (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Most Frequent Keywords
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {stats.topWords.map(([word, count]) => (
              <span
                key={word}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <span>{word}</span>
                <span className="rounded bg-zinc-100 px-1.5 py-0.2 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                  {count}×
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

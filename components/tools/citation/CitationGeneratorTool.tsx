"use client";

import { useMemo, useState } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import { useLocalStorageState } from "@/hooks/useLocalStorageState";
import {
  generateCitation,
  type CitationStyle,
  type SourceType,
} from "@/lib/citation-utils";
import { STORAGE_KEYS } from "@/lib/storage";

interface SavedCitation {
  id: string;
  style: CitationStyle;
  reference: string;
}

interface CitationGeneratorToolProps {
  defaultStyle: CitationStyle;
}

export function CitationGeneratorTool({ defaultStyle }: CitationGeneratorToolProps) {
  const [sourceType, setSourceType] = useState<SourceType>("website");
  const [authors, setAuthors] = useState("Sarah Jenkins");
  const [title, setTitle] = useState("Effective Active Recall Strategies for University Exams");
  const [publicationDate, setPublicationDate] = useState("2025-09-14");
  const [publisherOrSite, setPublisherOrSite] = useState("Journal of Higher Education");
  const [url, setUrl] = useState("https://example.edu/research/active-recall");
  const [volume, setVolume] = useState("14");
  const [issue, setIssue] = useState("2");
  const [pages, setPages] = useState("45-62");
  const [accessDate, setAccessDate] = useState("2026-12-03");

  const [savedList, setSavedList] = useLocalStorageState<SavedCitation[]>(
    STORAGE_KEYS.CITATIONS,
    []
  );

  const result = useMemo(
    () =>
      generateCitation({
        style: defaultStyle,
        sourceType,
        authors,
        title,
        publicationDate,
        publisherOrSite,
        url,
        volume,
        issue,
        pages,
        accessDate,
      }),
    [
      defaultStyle,
      sourceType,
      authors,
      title,
      publicationDate,
      publisherOrSite,
      url,
      volume,
      issue,
      pages,
      accessDate,
    ]
  );

  const styleList = useMemo(
    () =>
      savedList
        .filter((item) => item.style === defaultStyle)
        .sort((a, b) => a.reference.localeCompare(b.reference)),
    [savedList, defaultStyle]
  );

  const addToBibliography = () => {
    if (!result.reference) return;
    setSavedList((prev) => [
      ...prev,
      { id: `cit-${Date.now()}`, style: defaultStyle, reference: result.reference },
    ]);
  };

  const resetForm = () => {
    setAuthors("");
    setTitle("");
    setPublicationDate("");
    setPublisherOrSite("");
    setUrl("");
    setVolume("");
    setIssue("");
    setPages("");
  };

  const styleLabel = defaultStyle === "apa" ? "APA 7th Edition" : "MLA 9th Edition";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-950">
          {(
            [
              { id: "website", label: "Website" },
              { id: "book", label: "Book" },
              { id: "journal", label: "Journal Article" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSourceType(tab.id)}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
                sourceType === tab.id
                  ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50"
                  : "text-zinc-600 dark:text-zinc-400"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={resetForm}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear Form
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Author(s) (separate multiple with ;)
          </label>
          <input
            type="text"
            value={authors}
            onChange={(e) => setAuthors(e.target.value)}
            placeholder="e.g. John Smith; Jane Doe"
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Publication Date (YYYY-MM-DD or Year)
          </label>
          <input
            type="text"
            value={publicationDate}
            onChange={(e) => setPublicationDate(e.target.value)}
            placeholder="e.g. 2025-09-14 or 2025"
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Article, book, or webpage title"
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {sourceType === "book"
              ? "Publisher"
              : sourceType === "journal"
                ? "Journal Name"
                : "Website / Publisher Name"}
          </label>
          <input
            type="text"
            value={publisherOrSite}
            onChange={(e) => setPublisherOrSite(e.target.value)}
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            URL or DOI (optional)
          </label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        {sourceType === "journal" && (
          <div className="grid grid-cols-3 gap-2 sm:col-span-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Volume
              </label>
              <input
                type="text"
                value={volume}
                onChange={(e) => setVolume(e.target.value)}
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Issue
              </label>
              <input
                type="text"
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Pages
              </label>
              <input
                type="text"
                value={pages}
                onChange={(e) => setPages(e.target.value)}
                placeholder="45-62"
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>
        )}

        {defaultStyle === "mla" && sourceType === "website" && (
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Access Date (optional)
            </label>
            <input
              type="date"
              value={accessDate}
              onChange={(e) => setAccessDate(e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
        )}
      </div>

      {/* Formatted Output */}
      <div className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/60 p-5 dark:border-blue-900/60 dark:bg-blue-950/25">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
            {styleLabel} Reference Entry
          </span>
          <div className="flex items-center gap-2">
            <CopyButton text={result.reference} label="Copy Reference" />
            <button
              type="button"
              onClick={addToBibliography}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-zinc-950 px-3 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
            >
              <Plus className="h-3.5 w-3.5" />
              Save to List
            </button>
          </div>
        </div>

        <p className="rounded-lg bg-white p-3.5 text-sm leading-relaxed text-zinc-950 shadow-2xs dark:bg-zinc-950 dark:text-zinc-100">
          {result.reference}
        </p>

        <div className="grid gap-3 pt-1 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-lg border border-zinc-200/80 bg-white/80 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950/60">
            <div>
              <span className="text-zinc-500">Parenthetical: </span>
              <strong className="text-zinc-900 dark:text-zinc-100">
                {result.inTextParenthetical}
              </strong>
            </div>
            <CopyButton text={result.inTextParenthetical} label="Copy" />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-zinc-200/80 bg-white/80 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950/60">
            <div>
              <span className="text-zinc-500">Narrative: </span>
              <strong className="text-zinc-900 dark:text-zinc-100">
                {result.inTextNarrative}
              </strong>
            </div>
            <CopyButton text={result.inTextNarrative} label="Copy" />
          </div>
        </div>
      </div>

      {/* Saved Bibliography List */}
      {styleList.length > 0 && (
        <div className="space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Saved {defaultStyle.toUpperCase()} Bibliography ({styleList.length})
            </h3>
            <div className="flex items-center gap-2">
              <CopyButton
                text={styleList.map((i) => i.reference).join("\n\n")}
                label="Copy All Alphabetized"
              />
              <button
                type="button"
                onClick={() =>
                  setSavedList((prev) => prev.filter((x) => x.style !== defaultStyle))
                }
                className="text-xs font-medium text-rose-600 hover:underline"
              >
                Clear List
              </button>
            </div>
          </div>

          <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {styleList.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 py-2.5 text-sm text-zinc-800 dark:text-zinc-200"
              >
                <span className="leading-relaxed">{item.reference}</span>
                <button
                  type="button"
                  onClick={() =>
                    setSavedList((prev) => prev.filter((x) => x.id !== item.id))
                  }
                  className="rounded p-1 text-zinc-400 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

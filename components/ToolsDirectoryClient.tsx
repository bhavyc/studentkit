"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { ToolCard } from "@/components/ui/ToolCard";
import {
  CATEGORIES,
  TOOLS,
  searchTools,
  type CategorySlug,
} from "@/lib/tools-registry";

export function ToolsDirectoryClient() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | "all">("all");
  const [onlyPopular, setOnlyPopular] = useState(false);

  const filteredTools = useMemo(() => {
    let list = query.trim() ? searchTools(query) : TOOLS;
    if (selectedCategory !== "all") {
      list = list.filter((t) => t.category === selectedCategory);
    }
    if (onlyPopular) {
      list = list.filter((t) => t.popular);
    }
    return list;
  }, [query, selectedCategory, onlyPopular]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border-[1.5px] border-zinc-950 bg-white p-4 shadow-[4px_4px_0px_0px_#18181b] sm:p-5 dark:border-zinc-700 dark:bg-[#121218] dark:shadow-[4px_4px_0px_0px_#000000]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-700 dark:text-lime-300" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter tools by name, keyword, or category..."
              aria-label="Filter tools"
              className="h-11 w-full rounded-xl border-[1.5px] border-zinc-900 bg-[#faf8f5] pl-10 pr-10 text-sm font-medium text-zinc-950 placeholder:text-zinc-400 focus:border-blue-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-lime-300"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear filter"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOnlyPopular((p) => !p)}
            className={`h-11 rounded-xl border-[1.5px] px-4 font-mono text-xs font-bold uppercase tracking-wider transition-all ${
              onlyPopular
                ? "border-zinc-950 bg-[#c8f952] text-zinc-950 shadow-[2px_2px_0px_0px_#18181b]"
                : "border-zinc-900/30 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
            }`}
          >
            🔥 Hot Only
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full border px-3 py-1.5 font-mono text-xs font-bold transition-colors ${
              selectedCategory === "all"
                ? "border-zinc-950 bg-zinc-950 text-[#c8f952] dark:border-lime-300 dark:bg-lime-300 dark:text-zinc-950"
                : "border-zinc-900/20 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
            }`}
          >
            All ({TOOLS.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = TOOLS.filter((t) => t.category === cat.slug).length;
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`rounded-full border px-3 py-1.5 font-mono text-xs font-bold transition-colors ${
                  active
                    ? "border-zinc-950 bg-zinc-950 text-[#c8f952] dark:border-lime-300 dark:bg-lime-300 dark:text-zinc-950"
                    : "border-zinc-900/20 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span>
          Showing {filteredTools.length} of {TOOLS.length} tools
        </span>
        {(query || selectedCategory !== "all" || onlyPopular) && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
              setOnlyPopular(false);
            }}
            className="font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            Reset filters
          </button>
        )}
      </div>

      {filteredTools.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/50 px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900/30">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            No tools matched your filters.
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Try clearing your search or switching back to All categories.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      )}
    </div>
  );
}

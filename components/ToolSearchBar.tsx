"use client";

import { useMemo, useRef, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, Sparkles, X } from "lucide-react";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { getCategoryBySlug, searchTools } from "@/lib/tools-registry";

interface ToolSearchBarProps {
  placeholder?: string;
  autoFocus?: boolean;
  onSelect?: () => void;
  className?: string;
}

export function ToolSearchBar({
  placeholder = "Find a tool fast — try 'merge pdf', 'cgpa', 'pomodoro', 'apa'...",
  autoFocus = false,
  onSelect,
  className = "",
}: ToolSearchBarProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchTools(query).slice(0, 8);
  }, [query]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" && results.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp" && results.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter" && results.length > 0) {
      e.preventDefault();
      const target = results[activeIndex] ?? results[0];
      if (target) {
        setOpen(false);
        onSelect?.();
        router.push(`/tools/${target.slug}`);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-4 h-4 w-4 text-zinc-900 dark:text-lime-300" />
        <input
          type="search"
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Search StudentKit tools"
          className="h-13 w-full rounded-2xl border-2 border-zinc-950 bg-white pl-11 pr-24 text-sm font-medium text-zinc-950 shadow-[4px_4px_0px_0px_#18181b] transition-all placeholder:text-zinc-400 focus:-translate-x-0.5 focus:-translate-y-0.5 focus:shadow-[6px_6px_0px_0px_#2563eb] focus:outline-none dark:border-zinc-700 dark:bg-[#121218] dark:text-zinc-50 dark:shadow-[4px_4px_0px_0px_#000000] dark:placeholder:text-zinc-500 dark:focus:border-lime-300 dark:focus:shadow-[5px_5px_0px_0px_rgba(190,242,100,0.3)]"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setOpen(false);
            }}
            aria-label="Clear search"
            className="absolute right-3 inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <span className="pointer-events-none absolute right-3 hidden items-center gap-1 rounded-lg border border-zinc-900 bg-[#c8f952] px-2 py-1 font-mono text-[11px] font-bold text-zinc-950 sm:inline-flex dark:border-lime-400/40 dark:bg-lime-400/15 dark:text-lime-300">
            <Sparkles className="h-3 w-3" />
            ⌘K
          </span>
        )}
      </div>

      {open && query.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2.5 overflow-hidden rounded-2xl border-2 border-zinc-950 bg-white shadow-[6px_6px_0px_0px_#18181b] dark:border-zinc-700 dark:bg-[#121218] dark:shadow-black/60">
          {results.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
              Zero hits for &ldquo;{query}&rdquo;.{" "}
              <Link
                href="/tools"
                onClick={() => {
                  setOpen(false);
                  onSelect?.();
                }}
                className="font-semibold text-blue-600 hover:underline dark:text-lime-300"
              >
                Browse all tools →
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/80" role="listbox">
              {results.map((tool, idx) => {
                const cat = getCategoryBySlug(tool.category);
                const isActive = idx === activeIndex;
                return (
                  <li key={tool.slug}>
                    <Link
                      href={`/tools/${tool.slug}`}
                      onClick={() => {
                        setOpen(false);
                        onSelect?.();
                      }}
                      className={`flex items-center justify-between gap-3 px-4 py-3 transition-colors ${
                        isActive
                          ? "bg-[#c8f952]/30 dark:bg-lime-400/10"
                          : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                            cat?.accentColor ?? "border-zinc-200 bg-zinc-50"
                          }`}
                        >
                          <ToolIcon name={tool.iconName} className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate font-display text-sm font-bold text-zinc-950 dark:text-zinc-50">
                            {tool.title}
                          </div>
                          <div className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                            {cat?.name} · {tool.tagline}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 dark:text-lime-300" />
                    </Link>
                  </li>
                );
              })}
              <li className="bg-zinc-50 px-4 py-2.5 text-right dark:bg-zinc-950">
                <Link
                  href={`/tools?q=${encodeURIComponent(query)}`}
                  onClick={() => {
                    setOpen(false);
                    onSelect?.();
                  }}
                  className="font-mono text-xs font-bold text-blue-600 hover:underline dark:text-lime-300"
                >
                  VIEW ALL MATCHES →
                </Link>
              </li>
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

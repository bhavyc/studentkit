"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { History } from "lucide-react";
import { getRecentTools } from "@/lib/storage";
import { getToolBySlug, type ToolDefinition } from "@/lib/tools-registry";
import { ToolCard } from "@/components/ui/ToolCard";

export function RecentlyUsedSection() {
  const [recentTools, setRecentTools] = useState<ToolDefinition[]>([]);

  useEffect(() => {
    const load = () => {
      const slugs = getRecentTools();
      const tools = slugs
        .map((s) => getToolBySlug(s))
        .filter((t): t is ToolDefinition => Boolean(t))
        .slice(0, 4);
      setRecentTools(tools);
    };
    load();
    window.addEventListener("studentkit-storage-change", load);
    return () => window.removeEventListener("studentkit-storage-change", load);
  }, []);

  if (recentTools.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-900 bg-[#c8f952] text-zinc-950 dark:border-lime-400/50 dark:bg-lime-400/20 dark:text-lime-300">
            <History className="h-4 w-4" />
          </span>
          <h2 className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Jump Back In
          </h2>
        </div>
        <Link
          href="/tools"
          className="font-mono text-xs font-bold uppercase tracking-wider text-blue-600 hover:underline dark:text-lime-300"
        >
          All tools →
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {recentTools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} compact />
        ))}
      </div>
    </section>
  );
}

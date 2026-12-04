import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { getCategoryBySlug, type ToolDefinition } from "@/lib/tools-registry";

interface ToolCardProps {
  tool: ToolDefinition;
  compact?: boolean;
}

export function ToolCard({ tool, compact = false }: ToolCardProps) {
  const category = getCategoryBySlug(tool.category);

  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="tactile-card group relative flex flex-col justify-between rounded-2xl bg-white p-5 dark:bg-[#121218]"
    >
      <div>
        <div className="mb-3.5 flex items-start justify-between gap-3">
          <div
            className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border-[1.5px] border-zinc-900/20 transition-transform duration-150 group-hover:-rotate-3 group-hover:scale-105 dark:border-zinc-700 ${
              category?.accentColor ?? "bg-zinc-100 text-zinc-900"
            }`}
          >
            <ToolIcon name={tool.iconName} className="h-5 w-5" />
          </div>

          <div className="flex items-center gap-1.5">
            {tool.popular && !compact && (
              <span className="rounded-full border border-zinc-900 bg-[#c8f952] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-950 dark:border-lime-400/50 dark:bg-lime-400/20 dark:text-lime-300">
                Hot
              </span>
            )}
            {tool.recentlyAdded && !compact && (
              <span className="rounded-full border border-zinc-900 bg-violet-200 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-950 dark:border-violet-400/50 dark:bg-violet-500/20 dark:text-violet-300">
                Fresh
              </span>
            )}
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-500 transition-colors group-hover:border-zinc-900 group-hover:bg-zinc-950 group-hover:text-[#c8f952] dark:border-zinc-800 dark:bg-zinc-900 dark:group-hover:border-lime-300 dark:group-hover:bg-lime-300 dark:group-hover:text-zinc-950">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </div>

        <h3 className="font-display text-base font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          {tool.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-600 sm:text-[13px] dark:text-zinc-400">
          {compact ? tool.tagline : tool.description}
        </p>
      </div>

      {category && !compact && (
        <div className="mt-4 flex items-center justify-between border-t border-dashed border-zinc-200 pt-3 font-mono text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          <span className="uppercase tracking-wide">{category.shortName}</span>
          <span className="font-semibold text-zinc-950 transition-transform group-hover:translate-x-0.5 dark:text-lime-300">
            LAUNCH →
          </span>
        </div>
      )}
    </Link>
  );
}

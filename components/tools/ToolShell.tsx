"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { ToolCard } from "@/components/ui/ToolCard";
import { trackToolOpen } from "@/lib/analytics";
import { recordRecentTool } from "@/lib/storage";
import {
  getCategoryBySlug,
  getToolBySlug,
  getToolSeo,
  type ToolDefinition,
} from "@/lib/tools-registry";

interface ToolShellProps {
  tool: ToolDefinition;
  children: React.ReactNode;
}

export function ToolShell({ tool, children }: ToolShellProps) {
  const category = getCategoryBySlug(tool.category);
  const seo = getToolSeo(tool);
  const relatedTools = tool.relatedSlugs
    .map((s) => getToolBySlug(s))
    .filter((t): t is ToolDefinition => Boolean(t));

  useEffect(() => {
    recordRecentTool(tool.slug);
    trackToolOpen(tool.slug);
  }, [tool.slug]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex flex-wrap items-center gap-1.5 font-mono text-[11px] font-medium text-zinc-500 dark:text-zinc-400"
      >
        <Link href="/" className="hover:text-zinc-950 dark:hover:text-lime-300">
          HOME
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/tools" className="hover:text-zinc-950 dark:hover:text-lime-300">
          TOOLS
        </Link>
        {category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/categories/${category.slug}`}
              className="hover:text-zinc-950 dark:hover:text-lime-300"
            >
              {category.name.toUpperCase()}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-bold text-zinc-950 dark:text-lime-300">
          {tool.shortTitle.toUpperCase()}
        </span>
      </nav>

      {/* Tactile Tool Header */}
      <header className="mb-7 flex flex-col justify-between gap-4 rounded-2xl border-[1.5px] border-zinc-950 bg-white p-5 shadow-[4px_4px_0px_0px_#18181b] sm:flex-row sm:items-center sm:p-6 dark:border-zinc-700 dark:bg-[#121218] dark:shadow-[4px_4px_0px_0px_#000000]">
        <div className="flex items-start gap-4">
          <div
            className={`inline-flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border-[1.5px] border-zinc-900/20 ${
              category?.accentColor ?? "bg-zinc-100 text-zinc-900"
            }`}
          >
            <ToolIcon name={tool.iconName} className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
              {tool.title}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {tool.description}
            </p>
          </div>
        </div>

        <div className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-zinc-950 bg-[#c8f952] px-3 py-1 font-mono text-[11px] font-bold uppercase text-zinc-950 dark:border-lime-400/50 dark:bg-lime-400/15 dark:text-lime-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          On-Device Only
        </div>
      </header>

      {/* Interactive Tool Workspace */}
      <section aria-label={`${tool.title} Workspace`} className="mb-14">
        <div className="rounded-2xl border-[1.5px] border-zinc-950 bg-white p-4 shadow-[5px_5px_0px_0px_#18181b] sm:p-6 dark:border-zinc-700 dark:bg-[#121218] dark:shadow-[5px_5px_0px_0px_#000000]">
          {children}
        </div>
      </section>

      {/* Usage Instructions, Overview, Use Cases & FAQs */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-2xl border-[1.5px] border-zinc-950 bg-white p-6 shadow-[4px_4px_0px_0px_#18181b] dark:border-zinc-700 dark:bg-[#121218] dark:shadow-none">
            <h2 className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50">
              About {tool.shortTitle}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {seo.overview}
            </p>
            {seo.useCases.length > 0 && (
              <div className="mt-5 border-t border-dashed border-zinc-200 pt-4 dark:border-zinc-800">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-lime-300">
                  Common Use Cases
                </h3>
                <ul className="mt-2.5 space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
                  {seo.useCases.map((uc) => (
                    <li key={uc} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-lime-300" />
                      <span className="leading-relaxed">{uc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section className="rounded-2xl border-[1.5px] border-zinc-950 bg-[#f3fce2] p-6 shadow-[4px_4px_0px_0px_#18181b] dark:border-zinc-700 dark:bg-[#141714] dark:shadow-none">
            <h2 className="font-display text-base font-bold text-zinc-950 dark:text-lime-300">
              How to Use {tool.shortTitle}
            </h2>
            <ol className="mt-4 space-y-3">
              {tool.instructions.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-zinc-800 dark:text-zinc-300">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-zinc-900 bg-white font-mono text-[11px] font-bold text-zinc-950 dark:border-lime-400/40 dark:bg-zinc-900 dark:text-lime-300">
                    0{i + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section className="lg:col-span-7">
          <h2 className="mb-4 font-display text-base font-bold text-zinc-950 dark:text-zinc-50">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {seo.faqs.map((faq) => (
              <details
                key={faq.q}
                className="tactile-card group rounded-2xl bg-white p-4 dark:bg-[#121218]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-sm font-bold text-zinc-950 dark:text-zinc-50">
                  <span>{faq.q}</span>
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 font-mono text-xs transition-transform group-open:rotate-45 group-open:bg-[#c8f952] group-open:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900">
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </div>

      {/* Related Tools */}
      {relatedTools.length > 0 && (
        <section className="mt-14 border-t border-dashed border-zinc-300 pt-10 dark:border-zinc-800">
          <h2 className="mb-5 font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Pair It With
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedTools.map((rel) => (
              <ToolCard key={rel.slug} tool={rel} compact />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

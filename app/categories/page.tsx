import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { CATEGORIES, getToolsByCategory, TOOLS } from "@/lib/tools-registry";
import { absoluteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "7 Free Student & Productivity Tool Categories",
  description: `Browse ${TOOLS.length} free browser tools organized across 7 categories: PDF Tools, Study Tools, Assignment Generators, Calculators, Planners, and Citations.`,
  alternates: { canonical: "/categories/" },
  openGraph: {
    title: "7 Free Student & Productivity Tool Categories | StudentKit",
    description: `Browse ${TOOLS.length} free browser tools organized across 7 categories for PDFs, studying, assignments, calculators, and citations.`,
    url: absoluteUrl("/categories/"),
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "7 Free Student & Productivity Tool Categories | StudentKit",
    description: `Browse ${TOOLS.length} free browser tools organized across 7 categories for PDFs, studying, assignments, calculators, and citations.`,
  },
};

export default function CategoriesIndexPage() {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Categories", item: absoluteUrl("/categories/") },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="mb-10 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          Categories
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Pick a category to explore focused tools built for assignments, lectures,
          exams, and research papers.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {CATEGORIES.map((cat) => {
          const catTools = getToolsByCategory(cat.slug);
          return (
            <div
              key={cat.slug}
              className="tactile-card flex flex-col justify-between rounded-2xl bg-white p-6 dark:bg-[#121218]"
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${cat.accentColor}`}
                    >
                      <ToolIcon name={cat.iconName} className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                        {cat.name}
                      </h2>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        {catTools.length} free tools
                      </span>
                    </div>
                  </div>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    Open
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {cat.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {catTools.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.slug}`}
                      className="rounded-lg border border-zinc-200/80 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
                    >
                      {tool.shortTitle}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

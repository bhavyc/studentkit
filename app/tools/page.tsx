import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolsDirectoryClient } from "@/components/ToolsDirectoryClient";
import { TOOLS } from "@/lib/tools-registry";
import { absoluteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: `All ${TOOLS.length} Free Browser Tools for Students`,
  description: `Explore all ${TOOLS.length} free browser-based utilities for PDF editing, image compression, study notes, cover pages, calculators, and citations.`,
  alternates: { canonical: "/tools/" },
  openGraph: {
    title: `All ${TOOLS.length} Free Browser Tools for Students | StudentKit`,
    description: `Explore all ${TOOLS.length} free browser-based utilities for PDFs, images, studying, cover pages, calculators, and citations.`,
    url: absoluteUrl("/tools/"),
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `All ${TOOLS.length} Free Browser Tools for Students | StudentKit`,
    description: `Explore all ${TOOLS.length} free browser-based utilities for PDFs, images, studying, cover pages, calculators, and citations.`,
  },
};

export default function AllToolsPage() {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "All Tools", item: absoluteUrl("/tools/") },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          All StudentKit Tools
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Every tool runs privately inside your browser with zero accounts, zero uploads,
          and instant exports.
        </p>
      </div>

      <h2 className="sr-only">Browse and Filter All {TOOLS.length} Tools</h2>

      <Suspense
        fallback={
          <div className="rounded-xl border border-zinc-200 p-8 text-center text-sm text-zinc-500 dark:border-zinc-800">
            Loading tools directory...
          </div>
        }
      >
        <ToolsDirectoryClient />
      </Suspense>
    </div>
  );
}

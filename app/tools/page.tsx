import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolsDirectoryClient } from "@/components/ToolsDirectoryClient";
import { TOOLS } from "@/lib/tools-registry";

export const metadata: Metadata = {
  title: "All Tools",
  description: `Explore all ${TOOLS.length} free browser-based student utilities for PDFs, studying, assignment covers, CGPA/SGPA calculation, productivity, and citations.`,
  alternates: { canonical: "/tools/" },
  openGraph: {
    title: "All Tools | StudentKit",
    description: `Explore all ${TOOLS.length} free browser-based student utilities.`,
    url: "/tools/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "All Tools | StudentKit",
    description: `Explore all ${TOOLS.length} free browser-based student utilities.`,
  },
};

export default function AllToolsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          All StudentKit Tools
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Every tool runs privately inside your browser with zero accounts, zero uploads,
          and instant exports.
        </p>
      </div>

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

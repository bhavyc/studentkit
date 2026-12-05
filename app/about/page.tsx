import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, HardDrive, Lock, ShieldCheck } from "lucide-react";
import { ClearDataCard } from "@/components/ClearDataCard";
import { TOOLS } from "@/lib/tools-registry";
import { absoluteUrl } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "About StudentKit & Browser-Only Privacy Model",
  description:
    "Learn how StudentKit processes PDFs, notes, cover pages, grades, and schedules 100% locally in your browser with zero accounts or file uploads.",
  alternates: { canonical: "/about/" },
  openGraph: {
    title: "About StudentKit & Browser-Only Privacy Model | StudentKit",
    description:
      "Learn how StudentKit keeps your PDFs, notes, grades, and schedules 100% private inside your browser.",
    url: absoluteUrl("/about/"),
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "About StudentKit & Browser-Only Privacy Model | StudentKit",
    description:
      "Learn how StudentKit keeps your PDFs, notes, grades, and schedules 100% private inside your browser.",
  },
};

export default function AboutPage() {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "About & Privacy", item: absoluteUrl("/about/") },
    ],
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          Privacy-First Architecture
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
          About StudentKit
        </h1>
        <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          StudentKit is a free, all-in-one utility platform built for college and
          university students worldwide. Everything from PDF editing to cover-page
          generation, GPA calculators, study planners, and citations runs directly in
          your browser.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <Lock className="mb-3 h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            Zero File Uploads
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            PDFs, scans, and photos are processed locally using Web APIs, pdf-lib,
            PDF.js, and jsPDF.
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <HardDrive className="mb-3 h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            LocalStorage Only
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            Timetables, flashcards, quizzes, and planner tasks stay on your own
            device&apos;s browser storage.
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
          <CheckCircle2 className="mb-3 h-5 w-5 text-violet-600 dark:text-violet-400" />
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            No Accounts or Tracking
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            All {TOOLS.length} tools work immediately with no login, no email wall, and
            no paid tiers.
          </p>
        </div>
      </div>

      <div className="mt-10">
        <ClearDataCard />
      </div>

      <div className="mt-10 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-6 dark:border-zinc-800 dark:bg-zinc-900/40">
        <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
          Open-Source Client Stack
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          StudentKit runs as a pure static web app powered by Next.js App Router,
          TypeScript, Tailwind CSS, pdf-lib, PDF.js, jsPDF, JSZip, Marked, QRCode, and
          date-fns.
        </p>
        <div className="mt-4">
          <Link
            href="/tools"
            className="inline-flex items-center rounded-xl bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            Explore All {TOOLS.length} Tools →
          </Link>
        </div>
      </div>
    </div>
  );
}

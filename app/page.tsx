import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Flame,
  Lock,
  Sparkles,
  Zap,
} from "lucide-react";
import { ToolSearchBar } from "@/components/ToolSearchBar";
import { ToolCard } from "@/components/ui/ToolCard";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { RecentlyUsedSection } from "@/components/RecentlyUsedSection";
import {
  CATEGORIES,
  TOOLS,
  getPopularTools,
  getRecentlyAddedTools,
} from "@/lib/tools-registry";
import { SITE_CONFIG } from "@/lib/site-config";

const HOME_FAQS = [
  {
    q: "Is StudentKit really 100% free with no account required?",
    a: "Yes. All core tools are completely free to use with no sign-up, no login wall, and no paywalled limits.",
  },
  {
    q: "Are my PDFs, essays, or grades uploaded to a server?",
    a: "No. File operations, cover page generation, citation formatting, and calculators execute directly inside your browser. Your documents never leave your device.",
  },
  {
    q: "How does StudentKit save my flashcards, timetable, and study planner?",
    a: "Productivity and study data are stored locally in your browser's LocalStorage. You can clear all saved data anytime from the footer or About page.",
  },
  {
    q: "Can I use StudentKit on my phone or tablet?",
    a: "Yes. Every tool is built mobile-first and works smoothly across desktop, tablet, and smartphone screens in both light and dark modes.",
  },
  {
    q: "Which grading scales do the CGPA and GPA calculators support?",
    a: "You can switch between US 4.0, 10-point CGPA, or edit your own custom grade-to-point mapping and percentage formula.",
  },
];

const TICKER_ITEMS = [
  "MERGE & SPLIT PDF",
  "NO SIGNUP REQUIRED",
  "CGPA & ATTENDANCE MATH",
  "APA 7 & MLA 9 CITATIONS",
  "FLASHCARDS + QUIZZES",
  "COVER PAGE PDFS",
  "100% ON-DEVICE PRIVACY",
  "POMODORO FOCUS",
];

const BENTO_SURFACES = [
  "bg-rose-50/90 dark:bg-rose-950/25",
  "bg-blue-50/90 dark:bg-blue-950/25",
  "bg-amber-50/90 dark:bg-amber-950/25",
  "bg-emerald-50/90 dark:bg-emerald-950/25",
  "bg-violet-50/90 dark:bg-violet-950/25",
  "bg-cyan-50/90 dark:bg-cyan-950/25",
  "bg-[#f3fce2] dark:bg-lime-950/25",
];

export default function HomePage() {
  const popularTools = getPopularTools().slice(0, 8);
  const recentAdded = getRecentlyAddedTools();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description: SITE_CONFIG.description,
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    url: `${SITE_CONFIG.url}/`,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_CONFIG.url}/tools/?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.name,
    url: `${SITE_CONFIG.url}/`,
    logo: `${SITE_CONFIG.url}/og-image.jpg`,
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />

      {/* Gen-Z Bento Hero */}
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border-[1.5px] border-zinc-950 bg-[#c8f952] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-950 shadow-[2px_2px_0px_0px_#18181b] dark:border-lime-400/50 dark:bg-lime-400/15 dark:text-lime-300 dark:shadow-none">
              <Zap className="h-3.5 w-3.5" />
              <span>{TOOLS.length} Free Tools · Zero Login · Runs Local</span>
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl lg:text-[56px] lg:leading-[1.04] dark:text-zinc-50">
              Everything Students Need.{" "}
              <span className="relative inline-block">
                <span className="relative z-10 px-1">One Free Platform.</span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 left-0 right-0 z-0 h-3.5 -rotate-1 rounded bg-[#c8f952] sm:h-4 dark:bg-lime-400/35"
                />
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
              Free tools to study smarter, manage assignments, organize your semester
              and save time.
            </p>

            {/* Spotlight Search */}
            <div className="mt-7 max-w-2xl">
              <ToolSearchBar />
            </div>

            {/* Tactile CTAs */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/tools"
                className="inline-flex h-12 items-center gap-2 rounded-2xl border-2 border-zinc-950 bg-zinc-950 px-6 font-display text-sm font-bold text-[#c8f952] shadow-[4px_4px_0px_0px_#2563eb] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_#2563eb] dark:border-lime-300 dark:bg-lime-300 dark:text-zinc-950 dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)]"
              >
                Explore Tools
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex h-12 items-center gap-2 rounded-2xl border-2 border-zinc-950 bg-white px-5 font-display text-sm font-bold text-zinc-950 shadow-[4px_4px_0px_0px_#18181b] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-zinc-50 hover:shadow-[6px_6px_0px_0px_#18181b] dark:border-zinc-700 dark:bg-[#121218] dark:text-zinc-100 dark:shadow-[4px_4px_0px_0px_#000000]"
              >
                7 Tool Packs
              </Link>
            </div>

            {/* Quick Launch Chips */}
            <div className="mt-7 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                <Flame className="h-3.5 w-3.5 text-rose-500" />
                Hot:
              </span>
              {popularTools.slice(0, 5).map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/tools/${tool.slug}`}
                  className="rounded-xl border border-zinc-900/20 bg-white px-3 py-1 text-xs font-semibold text-zinc-800 transition-all hover:-translate-y-0.5 hover:border-zinc-950 hover:bg-[#c8f952] hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-lime-300 dark:hover:bg-lime-300/20 dark:hover:text-lime-200"
                >
                  {tool.shortTitle}
                </Link>
              ))}
            </div>
          </div>

          {/* Right Bento Spec Stack */}
          <div className="grid grid-cols-2 gap-3.5 lg:col-span-5">
            <div className="tactile-card col-span-2 rounded-2xl bg-zinc-950 p-5 text-white dark:bg-[#161620]">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#c8f952] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-zinc-950">
                  Browser Engine
                </span>
                <Sparkles className="h-4 w-4 text-[#c8f952]" />
              </div>
              <p className="mt-3 font-display text-2xl font-bold tracking-tight">
                Zero Server Uploads.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                PDFs, cover pages, flashcards, citations, and GPA math process right on
                your CPU.
              </p>
            </div>

            <div className="tactile-card rounded-2xl bg-[#c8f952] p-5 text-zinc-950 dark:bg-lime-300">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider opacity-75">
                Toolkit Size
              </div>
              <div className="mt-1 font-display text-4xl font-bold tracking-tight">
                {TOOLS.length}
              </div>
              <div className="mt-1 text-xs font-semibold">Working student tools</div>
            </div>

            <div className="tactile-card rounded-2xl bg-blue-600 p-5 text-white dark:bg-blue-600">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-blue-100">
                Sign-Up Gate
              </div>
              <div className="mt-1 font-display text-4xl font-bold tracking-tight">
                ₹0 / $0
              </div>
              <div className="mt-1 text-xs font-medium text-blue-100">
                No login. No watermark.
              </div>
            </div>

            <Link
              href="/tools/pomodoro-timer"
              className="tactile-card col-span-2 flex items-center justify-between rounded-2xl bg-white p-4 dark:bg-[#121218]"
            >
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                  Study Mode Ready
                </span>
                <p className="font-display text-sm font-bold text-zinc-950 dark:text-zinc-50">
                  Pomodoro · Flashcards · Timetable · Exam Countdown
                </p>
              </div>
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-zinc-900 bg-zinc-950 text-[#c8f952] dark:border-lime-300">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Kinetic Ticker Bar */}
      <div className="overflow-hidden border-y-2 border-zinc-950 bg-zinc-950 py-2.5 text-[#c8f952] dark:border-zinc-800 dark:bg-[#121218]">
        <div className="animate-marquee font-mono text-xs font-bold uppercase tracking-widest">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span key={idx} className="mx-5 inline-flex items-center gap-4">
              <span>{item}</span>
              <span className="text-zinc-500">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Recently Used */}
      <RecentlyUsedSection />

      {/* Bento Categories Grid */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-lime-300">
              01 / Tool Packs
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              Browse by Category
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Seven curated toolkits built for college coursework, exams, and research.
            </p>
          </div>
          <Link
            href="/categories"
            className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-950 underline decoration-2 underline-offset-4 hover:text-blue-600 dark:text-lime-300"
          >
            All 7 categories →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat, idx) => {
            const count = TOOLS.filter((t) => t.category === cat.slug).length;
            const spanClass = idx === 0 ? "lg:col-span-2" : "";
            const surface = BENTO_SURFACES[idx % BENTO_SURFACES.length];

            return (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className={`tactile-card group flex flex-col justify-between rounded-2xl p-5 ${surface} ${spanClass}`}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-900/20 bg-white transition-transform group-hover:-rotate-6 dark:border-zinc-700 dark:bg-zinc-900 ${cat.accentColor}`}
                    >
                      <ToolIcon name={cat.iconName} className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-zinc-900/20 bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
                      {count} TOOLS
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-zinc-50">
                    {cat.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {cat.description}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between font-mono text-xs font-bold uppercase tracking-wider text-zinc-950 dark:text-lime-300">
                  <span>Open {cat.shortName}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Most Popular Tools */}
      <section className="border-y-2 border-zinc-950/10 bg-white/70 dark:border-zinc-800 dark:bg-zinc-950/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                02 / Most Tapped
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                Most Popular Tools
              </h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                Student favorites for submission deadlines, calculations, and exam prep.
              </p>
            </div>
            <Link
              href="/tools"
              className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-950 underline decoration-2 underline-offset-4 hover:text-blue-600 dark:text-lime-300"
            >
              View all {TOOLS.length} tools →
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popularTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </div>
      </section>

      {/* Recently Added Tools */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
            03 / Fresh Drops
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Recently Added Tools
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            New utilities shipped to round out your semester workflow.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recentAdded.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      {/* Why StudentKit? */}
      <section className="border-y-2 border-zinc-950/10 bg-white/70 dark:border-zinc-800 dark:bg-zinc-950/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-lime-300">
              04 / Zero BS Philosophy
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              Why StudentKit?
            </h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Built for speed, academic honesty, and privacy—without pop-ups or paywalls.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: "01",
                icon: Lock,
                title: "100% Browser-Side",
                desc: "PDFs, photos, and notes are processed directly on your device—never uploaded to external servers.",
                badge: "bg-[#c8f952] text-zinc-950",
              },
              {
                num: "02",
                icon: Zap,
                title: "Zero Accounts",
                desc: "Open any tool and start immediately. No email verification, subscriptions, or watermarks.",
                badge: "bg-blue-600 text-white",
              },
              {
                num: "03",
                icon: Cpu,
                title: "Global Grading Scales",
                desc: "Configure 4.0 US, 10.0 CGPA, or custom grading formulas that match your university.",
                badge: "bg-violet-600 text-white",
              },
              {
                num: "04",
                icon: Sparkles,
                title: "Fast Everywhere",
                desc: "Keyboard-friendly on laptops with `⌘K` search, and thumb-friendly on phones & tablets.",
                badge: "bg-rose-500 text-white",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="tactile-card rounded-2xl bg-white p-5 dark:bg-[#121218]"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-900/20 ${item.badge}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs font-bold text-zinc-400">
                      {item.num}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-zinc-950 dark:text-zinc-50">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-lime-300">
            05 / Quick Answers
          </span>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {HOME_FAQS.map((faq) => (
            <details
              key={faq.q}
              className="tactile-card group rounded-2xl bg-white p-5 dark:bg-[#121218]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-sm font-bold text-zinc-950 dark:text-zinc-50">
                <span>{faq.q}</span>
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 font-mono text-sm transition-transform group-open:rotate-45 group-open:bg-[#c8f952] group-open:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

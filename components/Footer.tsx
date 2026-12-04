"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GraduationCap, ShieldCheck, Trash2 } from "lucide-react";
import { CATEGORIES, getPopularTools } from "@/lib/tools-registry";
import { clearAllStudentKitData, getStudentKitStorageCount } from "@/lib/storage";

export function Footer() {
  const popular = getPopularTools().slice(0, 6);
  const [storageInfo, setStorageInfo] = useState<{ keys: number; bytes: number }>({
    keys: 0,
    bytes: 0,
  });
  const [clearedMsg, setClearedMsg] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => setStorageInfo(getStudentKitStorageCount());
    refresh();
    window.addEventListener("studentkit-storage-change", refresh);
    return () => window.removeEventListener("studentkit-storage-change", refresh);
  }, []);

  const handleClearData = () => {
    const removed = clearAllStudentKitData(true);
    setStorageInfo(getStudentKitStorageCount());
    setClearedMsg(
      removed > 0
        ? `Cleared ${removed} saved item${removed === 1 ? "" : "s"} from this browser.`
        : "No saved tool data found to clear."
    );
    setTimeout(() => setClearedMsg(null), 4000);
  };

  return (
    <footer className="mt-16 border-t-2 border-zinc-950 bg-white dark:border-zinc-800 dark:bg-[#0c0c10]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3.5">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 -rotate-3 items-center justify-center rounded-xl border-[1.5px] border-zinc-950 bg-[#c8f952] text-zinc-950 shadow-[2px_2px_0px_0px_#18181b]">
                <GraduationCap className="h-5 w-5" />
              </span>
              <span className="font-display text-lg font-bold text-zinc-950 dark:text-zinc-50">
                StudentKit
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Everything Students Need. One Free Platform. Built to run 100% locally in
              your browser—zero accounts, zero paywalls, zero uploads.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900 bg-[#c8f952] px-3 py-1 font-mono text-[11px] font-bold uppercase text-zinc-950 dark:border-lime-400/50 dark:bg-lime-400/20 dark:text-lime-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              100% On-Device
            </div>
          </div>

          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Tool Packs
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="font-medium text-zinc-700 transition-colors hover:text-blue-600 dark:text-zinc-300 dark:hover:text-lime-300"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Most Tapped
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {popular.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    href={`/tools/${tool.slug}`}
                    className="font-medium text-zinc-700 transition-colors hover:text-blue-600 dark:text-zinc-300 dark:hover:text-lime-300"
                  >
                    {tool.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Local Vault
            </h3>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Decks, timetables, exam countdowns, and planner tasks stay exclusively in
              this browser.
            </p>
            <div className="rounded-2xl border-[1.5px] border-zinc-900 bg-[#faf8f5] p-3.5 shadow-[3px_3px_0px_0px_#18181b] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none">
              <div className="flex items-center justify-between font-mono text-xs text-zinc-600 dark:text-zinc-400">
                <span>Saved records</span>
                <span className="font-bold text-zinc-950 dark:text-lime-300">
                  {storageInfo.keys} ({Math.max(0, Math.round(storageInfo.bytes / 1024))} KB)
                </span>
              </div>
              <button
                type="button"
                onClick={handleClearData}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-900 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 transition-colors hover:bg-rose-50 hover:text-rose-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-rose-700 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Wipe Local Data
              </button>
              {clearedMsg && (
                <p className="mt-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {clearedMsg}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-dashed border-zinc-300 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center dark:border-zinc-800 dark:text-zinc-400">
          <p className="font-mono">
            © {new Date().getFullYear()} STUDENTKIT · ZERO TRACKING · ZERO PAYWALLS
          </p>
          <div className="flex flex-wrap items-center gap-5 font-semibold">
            <Link href="/tools" className="hover:text-zinc-950 dark:hover:text-lime-300">
              All Tools
            </Link>
            <Link href="/categories" className="hover:text-zinc-950 dark:hover:text-lime-300">
              Categories
            </Link>
            <Link href="/about" className="hover:text-zinc-950 dark:hover:text-lime-300">
              Privacy &amp; About
            </Link>
            <Link href="/admin" className="hover:text-zinc-950 dark:hover:text-lime-300">
              Admin Panel
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

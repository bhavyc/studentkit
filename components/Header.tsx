"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, GraduationCap, Menu, Search, Sparkles, X } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { ToolSearchBar } from "@/components/ToolSearchBar";
import { CATEGORIES, TOOLS } from "@/lib/tools-registry";

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  const closeAllMenus = () => {
    setMobileOpen(false);
    setCatOpen(false);
    setSearchModalOpen(false);
  };

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setSearchModalOpen(false);
        setCatOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navLinkClass = (href: string) => {
    const active = href === "/" ? pathname === "/" : pathname?.startsWith(href);
    return `rounded-xl px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-all ${
      active
        ? "border border-zinc-950 bg-[#c8f952] text-zinc-950 shadow-[2px_2px_0px_0px_#18181b] dark:border-lime-300/60 dark:bg-lime-300 dark:text-zinc-950 dark:shadow-none"
        : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-50"
    }`;
  };

  return (
    <>
      <div className="sticky top-0 z-40 px-3 pt-3 sm:px-6 lg:px-8">
        <header className="mx-auto max-w-7xl rounded-2xl border-[1.5px] border-zinc-950 bg-white/95 shadow-[4px_4px_0px_0px_#18181b] backdrop-blur-md dark:border-zinc-700 dark:bg-[#121218]/95 dark:shadow-[4px_4px_0px_0px_#000000]">
          <div className="flex h-15 items-center justify-between gap-4 px-4 sm:px-5">
            <div className="flex items-center gap-6">
              <Link href="/" onClick={closeAllMenus} className="group flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 -rotate-3 items-center justify-center rounded-xl border-[1.5px] border-zinc-950 bg-[#c8f952] text-zinc-950 shadow-[2px_2px_0px_0px_#18181b] transition-transform group-hover:rotate-3 dark:border-lime-300 dark:bg-lime-300">
                  <GraduationCap className="h-5 w-5" />
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                    StudentKit
                  </span>
                  <span className="hidden rounded-md border border-zinc-900/20 bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-zinc-700 lg:inline-block dark:border-zinc-700 dark:bg-zinc-800 dark:text-lime-300">
                    v2.0
                  </span>
                </div>
              </Link>

              <nav className="hidden items-center gap-1.5 md:flex" aria-label="Main navigation">
                <Link href="/" className={navLinkClass("/")}>
                  Home
                </Link>
                <Link href="/tools" className={navLinkClass("/tools")}>
                  All Tools
                </Link>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setCatOpen((prev) => !prev)}
                    className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-all ${
                      pathname?.startsWith("/categories")
                        ? "border border-zinc-950 bg-[#c8f952] text-zinc-950 shadow-[2px_2px_0px_0px_#18181b] dark:border-lime-300/60 dark:bg-lime-300 dark:text-zinc-950"
                        : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-50"
                    }`}
                  >
                    Categories
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>

                  {catOpen && (
                    <div
                      onClickCapture={closeAllMenus}
                      onMouseLeave={() => setCatOpen(false)}
                      className="absolute left-0 top-full z-50 mt-3 w-80 rounded-2xl border-2 border-zinc-950 bg-white p-2 shadow-[6px_6px_0px_0px_#18181b] dark:border-zinc-700 dark:bg-[#121218] dark:shadow-black/60"
                    >
                      {CATEGORIES.map((cat) => {
                        const count = TOOLS.filter((t) => t.category === cat.slug).length;
                        return (
                          <Link
                            key={cat.slug}
                            href={`/categories/${cat.slug}`}
                            className="flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
                          >
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${cat.accentColor}`}
                              >
                                <ToolIcon name={cat.iconName} className="h-4 w-4" />
                              </span>
                              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                                {cat.name}
                              </span>
                            </div>
                            <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                              {count}
                            </span>
                          </Link>
                        );
                      })}
                      <div className="mt-1.5 border-t border-dashed border-zinc-200 pt-1.5 dark:border-zinc-800">
                        <Link
                          href="/categories"
                          className="block rounded-xl bg-zinc-950 px-3 py-2 text-center font-mono text-xs font-bold text-[#c8f952] hover:bg-zinc-800 dark:bg-lime-300 dark:text-zinc-950"
                        >
                          EXPLORE ALL 7 PACKS →
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                <Link href="/about" className={navLinkClass("/about")}>
                  About
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSearchModalOpen(true)}
                className="hidden h-9 items-center gap-2.5 rounded-xl border-[1.5px] border-zinc-900 bg-[#faf8f5] px-3 text-xs font-medium text-zinc-700 transition-all hover:bg-[#c8f952]/40 sm:inline-flex dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-lime-300"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Jump to tool...</span>
                <kbd className="rounded-md border border-zinc-900/20 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-lime-300">
                  ⌘K
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => setSearchModalOpen(true)}
                aria-label="Search tools"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-[1.5px] border-zinc-900 bg-white text-zinc-900 sm:hidden dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                <Search className="h-4 w-4" />
              </button>

              <ThemeToggle />

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label="Toggle menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-[1.5px] border-zinc-900 bg-white text-zinc-900 md:hidden dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <div
              onClickCapture={closeAllMenus}
              className="border-t border-zinc-200 px-4 py-4 md:hidden dark:border-zinc-800"
            >
              <nav className="flex flex-col gap-1.5">
                <Link href="/" className={navLinkClass("/")}>
                  Home
                </Link>
                <Link href="/tools" className={navLinkClass("/tools")}>
                  All Tools ({TOOLS.length})
                </Link>
                <Link href="/categories" className={navLinkClass("/categories")}>
                  Categories
                </Link>
                <Link href="/about" className={navLinkClass("/about")}>
                  About &amp; Privacy
                </Link>
              </nav>
              <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-dashed border-zinc-200 pt-3 dark:border-zinc-800">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/categories/${cat.slug}`}
                    className="rounded-xl border border-zinc-200 px-2.5 py-2 text-xs font-semibold text-zinc-800 dark:border-zinc-800 dark:text-zinc-200"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </header>
      </div>

      {searchModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/60 px-4 pt-20 backdrop-blur-xs"
          onClick={() => setSearchModalOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border-2 border-zinc-950 bg-[#faf8f5] p-4 shadow-[8px_8px_0px_0px_#18181b] dark:border-zinc-700 dark:bg-[#121218] dark:shadow-black/70"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2.5 flex items-center justify-between px-1">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-lime-300">
                <Sparkles className="h-3.5 w-3.5" />
                Command Search · {TOOLS.length} Tools
              </span>
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ToolSearchBar autoFocus onSelect={() => setSearchModalOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}

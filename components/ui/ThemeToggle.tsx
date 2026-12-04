"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-[1.5px] border-zinc-900 bg-white text-zinc-900 shadow-[2px_2px_0px_0px_#18181b] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#c8f952] hover:shadow-[3px_3px_0px_0px_#18181b] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-none dark:hover:border-lime-300 dark:hover:bg-zinc-800 dark:hover:text-lime-300"
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

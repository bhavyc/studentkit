"use client";

import { useEffect, useState } from "react";
import { ShieldAlert, Trash2 } from "lucide-react";
import { clearAllStudentKitData, getStudentKitStorageCount } from "@/lib/storage";

export function ClearDataCard() {
  const [info, setInfo] = useState({ keys: 0, bytes: 0 });
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setInfo(getStudentKitStorageCount());
    sync();
    window.addEventListener("studentkit-storage-change", sync);
    return () => window.removeEventListener("studentkit-storage-change", sync);
  }, []);

  const handleClear = () => {
    const removed = clearAllStudentKitData(true);
    setInfo(getStudentKitStorageCount());
    setStatus(
      removed > 0
        ? `Cleared ${removed} saved StudentKit dataset${removed === 1 ? "" : "s"} from LocalStorage.`
        : "Your browser has no saved StudentKit tool data."
    );
  };

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            <ShieldAlert className="h-4 w-4 text-amber-500" />
            Manage Local Browser Data
          </div>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Currently storing {info.keys} item{info.keys === 1 ? "" : "s"} (
            {(info.bytes / 1024).toFixed(1)} KB) in LocalStorage on this device.
          </p>
        </div>

        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
        >
          <Trash2 className="h-4 w-4" />
          Clear All Saved Data
        </button>
      </div>
      {status && (
        <p className="mt-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          {status}
        </p>
      )}
    </div>
  );
}

"use client";

export const STORAGE_KEYS = {
  THEME: "studentkit:theme",
  RECENT_TOOLS: "studentkit:recent-tools",
  FLASHCARDS: "studentkit:flashcards",
  QUIZZES: "studentkit:quizzes",
  POMODORO: "studentkit:pomodoro",
  TIMETABLE: "studentkit:timetable",
  EXAMS: "studentkit:exams",
  STUDY_PLANNER: "studentkit:study-planner",
  CGPA: "studentkit:cgpa",
  SGPA: "studentkit:sgpa",
  CITATIONS: "studentkit:citations",
  NOTES: "studentkit:notes-formatter",
  MARKDOWN: "studentkit:markdown-pdf",
  ANALYTICS: "studentkit:analytics",
  ADMIN_SETTINGS: "studentkit:admin-settings",
  RESUME_BUILDER: "studentkit:resume-builder",
} as const;

export function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function readStorage<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): boolean {
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("studentkit-storage-change", { detail: { key } }));
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(key);
    window.dispatchEvent(new CustomEvent("studentkit-storage-change", { detail: { key } }));
  } catch {
    // ignore storage errors
  }
}

export function recordRecentTool(slug: string): void {
  if (!isBrowser()) return;
  const current = readStorage<string[]>(STORAGE_KEYS.RECENT_TOOLS, []);
  const next = [slug, ...current.filter((item) => item !== slug)].slice(0, 8);
  writeStorage(STORAGE_KEYS.RECENT_TOOLS, next);
}

export function getRecentTools(): string[] {
  return readStorage<string[]>(STORAGE_KEYS.RECENT_TOOLS, []);
}

export function getStudentKitStorageCount(): { keys: number; bytes: number } {
  if (!isBrowser()) return { keys: 0, bytes: 0 };
  let keys = 0;
  let bytes = 0;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith("studentkit:")) {
        keys += 1;
        const val = window.localStorage.getItem(key) ?? "";
        bytes += (key.length + val.length) * 2;
      }
    }
  } catch {
    return { keys: 0, bytes: 0 };
  }
  return { keys, bytes };
}

export interface StorageEntryInfo {
  key: string;
  bytes: number;
  itemCount: number | null;
  rawPreview: string;
}

export function listStudentKitStorageEntries(): StorageEntryInfo[] {
  if (!isBrowser()) return [];
  const entries: StorageEntryInfo[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith("studentkit:")) continue;
      const val = window.localStorage.getItem(key) ?? "";
      let itemCount: number | null = null;
      try {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed)) itemCount = parsed.length;
        else if (parsed && typeof parsed === "object") {
          if (Array.isArray(parsed.rows)) itemCount = parsed.rows.length;
          else if (Array.isArray(parsed.courses)) itemCount = parsed.courses.length;
          else itemCount = Object.keys(parsed).length;
        }
      } catch {
        itemCount = null;
      }
      entries.push({
        key,
        bytes: (key.length + val.length) * 2,
        itemCount,
        rawPreview: val.slice(0, 140),
      });
    }
  } catch {
    return [];
  }
  return entries.sort((a, b) => a.key.localeCompare(b.key));
}

export function clearAllStudentKitData(preserveTheme = true): number {
  if (!isBrowser()) return 0;
  const toRemove: string[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const key = window.localStorage.key(i);
    if (key && key.startsWith("studentkit:")) {
      if (preserveTheme && key === STORAGE_KEYS.THEME) continue;
      toRemove.push(key);
    }
  }
  for (const key of toRemove) {
    window.localStorage.removeItem(key);
  }
  window.dispatchEvent(new CustomEvent("studentkit-storage-change", { detail: { cleared: true } }));
  return toRemove.length;
}

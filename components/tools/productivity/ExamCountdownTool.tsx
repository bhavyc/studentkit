"use client";

import { useEffect, useState } from "react";
import { format, differenceInSeconds } from "date-fns";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { useLocalStorageState } from "@/hooks/useLocalStorageState";
import { STORAGE_KEYS } from "@/lib/storage";

interface ExamItem {
  id: string;
  title: string;
  dateTime: string; // YYYY-MM-DDTHH:mm
  location: string;
}

const DEFAULT_EXAMS: ExamItem[] = [
  { id: "e1", title: "Algorithms Midterm", dateTime: "2026-12-12T09:00", location: "Hall A" },
  { id: "e2", title: "Linear Algebra Final", dateTime: "2026-12-20T09:00", location: "Room 302" },
];

function getCountdownParts(targetIso: string, nowMs: number) {
  const target = new Date(targetIso);
  if (Number.isNaN(target.getTime())) return null;
  const diff = differenceInSeconds(target, new Date(nowMs));
  if (diff <= 0) {
    return { passed: true, days: 0, hours: 0, mins: 0, secs: 0 };
  }
  const days = Math.floor(diff / 86400);
  const hours = Math.floor((diff % 86400) / 3600);
  const mins = Math.floor((diff % 3600) / 60);
  const secs = diff % 60;
  return { passed: false, days, hours, mins, secs };
}

export function ExamCountdownTool() {
  const [exams, setExams] = useLocalStorageState<ExamItem[]>(
    STORAGE_KEYS.EXAMS,
    DEFAULT_EXAMS
  );
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [title, setTitle] = useState("");
  const [dateTime, setDateTime] = useState(() =>
    format(new Date(Date.now() + 7 * 86400000), "yyyy-MM-dd'T'09:00")
  );
  const [location, setLocation] = useState("");

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const addExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dateTime) return;
    setExams((prev) => [
      ...prev,
      {
        id: `ex-${Date.now()}`,
        title: title.trim(),
        dateTime,
        location: location.trim(),
      },
    ]);
    setTitle("");
    setLocation("");
  };

  const sorted = [...exams].sort((a, b) => a.dateTime.localeCompare(b.dateTime));

  return (
    <div className="space-y-6">
      <form
        onSubmit={addExam}
        className="grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-950/50"
      >
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Exam / Submission Name
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Calculus II Final Exam"
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Date &amp; Time
          </label>
          <input
            type="datetime-local"
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Room / Notes (optional)
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Main Hall"
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>

        <div className="flex items-center justify-between sm:col-span-4">
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Countdown
          </button>
          <button
            type="button"
            onClick={() => setExams(DEFAULT_EXAMS)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Sample
          </button>
        </div>
      </form>

      {sorted.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-300 py-10 text-center text-sm text-zinc-500 dark:border-zinc-800">
          No upcoming exams added yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {sorted.map((exam) => {
            const c = getCountdownParts(exam.dateTime, nowMs);
            const parsedDate = new Date(exam.dateTime);
            const readableDate = Number.isNaN(parsedDate.getTime())
              ? exam.dateTime
              : format(parsedDate, "EEE, MMM d, yyyy · h:mm a");

            return (
              <div
                key={exam.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950/60"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                      {exam.title}
                    </h3>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {readableDate}
                      {exam.location ? ` · ${exam.location}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExams((prev) => prev.filter((x) => x.id !== exam.id))}
                    aria-label="Delete exam"
                    className="rounded-lg p-1.5 text-zinc-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {c && !c.passed ? (
                  <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                    {[
                      { val: c.days, label: "Days" },
                      { val: c.hours, label: "Hours" },
                      { val: c.mins, label: "Min" },
                      { val: c.secs, label: "Sec" },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="rounded-xl border border-zinc-200 bg-zinc-50 py-2.5 dark:border-zinc-800 dark:bg-zinc-900"
                      >
                        <div className="font-mono text-xl font-bold text-zinc-950 dark:text-zinc-50">
                          {String(unit.val).padStart(2, "0")}
                        </div>
                        <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                          {unit.label}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                    Date reached / completed
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Check, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useLocalStorageState } from "@/hooks/useLocalStorageState";
import { STORAGE_KEYS } from "@/lib/storage";

interface StudyTask {
  id: string;
  title: string;
  subject: string;
  minutes: number;
  priority: "High" | "Medium" | "Low";
  timeSlot: string;
  done: boolean;
}

const DEFAULT_TASKS: StudyTask[] = [
  {
    id: "st1",
    title: "Review Lecture 6 Slides & Summary Notes",
    subject: "Computer Networks",
    minutes: 45,
    priority: "High",
    timeSlot: "16:00",
    done: false,
  },
  {
    id: "st2",
    title: "Solve 10 Practice Integrals",
    subject: "Calculus II",
    minutes: 30,
    priority: "Medium",
    timeSlot: "17:30",
    done: true,
  },
];

export function DailyStudyPlannerTool() {
  const [tasks, setTasks] = useLocalStorageState<StudyTask[]>(
    STORAGE_KEYS.STUDY_PLANNER,
    DEFAULT_TASKS
  );
  const [filter, setFilter] = useState<"all" | "pending" | "done">("all");

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [minutes, setMinutes] = useState(30);
  const [priority, setPriority] = useState<StudyTask["priority"]>("High");
  const [timeSlot, setTimeSlot] = useState("18:00");

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setTasks((prev) => [
      ...prev,
      {
        id: `st-${Date.now()}`,
        title: title.trim(),
        subject: subject.trim() || "General",
        minutes: Math.max(5, Number(minutes) || 25),
        priority,
        timeSlot,
        done: false,
      },
    ]);
    setTitle("");
    setSubject("");
  };

  const completedCount = tasks.filter((t) => t.done).length;
  const totalMins = tasks.reduce((a, t) => a + t.minutes, 0);
  const doneMins = tasks.filter((t) => t.done).reduce((a, t) => a + t.minutes, 0);
  const pct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const visible = tasks.filter((t) =>
    filter === "pending" ? !t.done : filter === "done" ? t.done : true
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div>
          <p className="text-xs font-medium text-zinc-500">
            {format(new Date(), "EEEE, MMMM d, yyyy")}
          </p>
          <p className="mt-0.5 text-lg font-bold text-zinc-950 dark:text-zinc-50">
            {completedCount} of {tasks.length} tasks done ({pct}%)
          </p>
        </div>
        <div className="text-right text-xs text-zinc-600 dark:text-zinc-400">
          <p>
            Focused: <strong className="text-zinc-950 dark:text-zinc-50">{doneMins} min</strong>{" "}
            / {totalMins} min planned
          </p>
          <div className="mt-1.5 h-2 w-44 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div className="h-full bg-emerald-600 transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <form
        onSubmit={addTask}
        className="grid gap-3 rounded-xl border border-zinc-200 p-4 sm:grid-cols-6 dark:border-zinc-800"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Study task (e.g. Draft Lab 4 conclusion)"
          className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950"
        />
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject tag"
          className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <input
          type="number"
          min={5}
          step={5}
          value={minutes}
          onChange={(e) => setMinutes(Number(e.target.value))}
          title="Estimated minutes"
          className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as StudyTask["priority"])}
          className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        >
          <option value="High">High Priority</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <input
          type="time"
          value={timeSlot}
          onChange={(e) => setTimeSlot(e.target.value)}
          className="h-9 rounded-lg border border-zinc-200 bg-white px-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-6">
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Study Task
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {(["all", "pending", "done"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize ${
                  filter === f
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "border border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                }`}
              >
                {f}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setTasks((p) => p.filter((t) => !t.done))}
              className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300"
            >
              Clear Done
            </button>
            <button
              type="button"
              onClick={() => setTasks(DEFAULT_TASKS)}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
        </div>
      </form>

      <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {visible.length === 0 ? (
          <li className="px-4 py-8 text-center text-sm text-zinc-500">
            No tasks in this view.
          </li>
        ) : (
          visible.map((task) => (
            <li
              key={task.id}
              className="flex items-center justify-between gap-3 px-4 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setTasks((prev) =>
                      prev.map((t) =>
                        t.id === task.id ? { ...t, done: !t.done } : t
                      )
                    )
                  }
                  aria-label="Toggle task complete"
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    task.done
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-950"
                  }`}
                >
                  {task.done && <Check className="h-3.5 w-3.5" />}
                </button>
                <div className="min-w-0">
                  <p
                    className={`truncate text-sm font-medium ${
                      task.done
                        ? "text-zinc-400 line-through"
                        : "text-zinc-950 dark:text-zinc-50"
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                    <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] dark:bg-zinc-800">
                      {task.subject}
                    </span>
                    <span>{task.minutes} min</span>
                    {task.timeSlot && <span>@ {task.timeSlot}</span>}
                    <span
                      className={
                        task.priority === "High"
                          ? "font-medium text-rose-600 dark:text-rose-400"
                          : task.priority === "Medium"
                            ? "font-medium text-amber-600 dark:text-amber-400"
                            : "text-zinc-400"
                      }
                    >
                      {task.priority}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setTasks((prev) => prev.filter((t) => t.id !== task.id))}
                className="rounded-lg p-1.5 text-zinc-400 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

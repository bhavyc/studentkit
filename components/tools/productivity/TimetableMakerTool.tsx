"use client";

import { useState } from "react";
import { Download, Plus, Printer, RotateCcw, Trash2 } from "lucide-react";
import { useLocalStorageState } from "@/hooks/useLocalStorageState";
import { STORAGE_KEYS } from "@/lib/storage";
import { downloadBlob } from "@/lib/pdf-utils";

type Weekday = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat";
const DAYS: Weekday[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const COLOR_TAGS = [
  { id: "blue", label: "Blue", cls: "border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200" },
  { id: "emerald", label: "Green", cls: "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200" },
  { id: "amber", label: "Amber", cls: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200" },
  { id: "violet", label: "Purple", cls: "border-violet-200 bg-violet-50 text-violet-900 dark:border-violet-900/60 dark:bg-violet-950/40 dark:text-violet-200" },
  { id: "rose", label: "Rose", cls: "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200" },
];

interface ClassSlot {
  id: string;
  day: Weekday;
  startTime: string;
  endTime: string;
  subject: string;
  room: string;
  color: string;
}

const DEFAULT_CLASSES: ClassSlot[] = [
  { id: "t1", day: "Mon", startTime: "09:00", endTime: "10:00", subject: "Data Structures", room: "LH-204", color: "blue" },
  { id: "t2", day: "Mon", startTime: "11:00", endTime: "12:30", subject: "Operating Systems", room: "CS-102", color: "violet" },
  { id: "t3", day: "Tue", startTime: "10:00", endTime: "11:30", subject: "Linear Algebra", room: "M-301", color: "emerald" },
  { id: "t4", day: "Wed", startTime: "09:00", endTime: "10:00", subject: "Data Structures", room: "LH-204", color: "blue" },
  { id: "t5", day: "Thu", startTime: "14:00", endTime: "16:00", subject: "Networks Lab", room: "Lab 3", color: "amber" },
  { id: "t6", day: "Fri", startTime: "10:00", endTime: "11:30", subject: "Technical Writing", room: "H-110", color: "rose" },
];

export function TimetableMakerTool() {
  const [slots, setSlots] = useLocalStorageState<ClassSlot[]>(
    STORAGE_KEYS.TIMETABLE,
    DEFAULT_CLASSES
  );

  const [day, setDay] = useState<Weekday>("Mon");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [subject, setSubject] = useState("");
  const [room, setRoom] = useState("");
  const [color, setColor] = useState("blue");

  const addSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    setSlots((prev) => [
      ...prev,
      {
        id: `slot-${Date.now()}`,
        day,
        startTime,
        endTime,
        subject: subject.trim(),
        room: room.trim(),
        color,
      },
    ]);
    setSubject("");
    setRoom("");
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={addSlot}
        className="grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 sm:grid-cols-6 dark:border-zinc-800 dark:bg-zinc-950/50"
      >
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Day
          </label>
          <select
            value={day}
            onChange={(e) => setDay(e.target.value as Weekday)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {DAYS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Start
          </label>
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            End
          </label>
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Course / Subject
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Organic Chemistry"
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Room &amp; Color
          </label>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="Room"
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
            />
            <select
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-9 rounded-lg border border-zinc-200 bg-white px-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
            >
              {COLOR_TAGS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-6">
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Class
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
            <button
              type="button"
              onClick={() =>
                downloadBlob(
                  new Blob([JSON.stringify(slots, null, 2)], { type: "application/json" }),
                  "weekly-timetable.json"
                )
              }
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
            <button
              type="button"
              onClick={() => setSlots(DEFAULT_CLASSES)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </form>

      <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
        {DAYS.map((d) => {
          const daySlots = slots
            .filter((s) => s.day === d)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
          return (
            <div
              key={d}
              className="flex flex-col rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-950/40"
            >
              <div className="mb-2.5 flex items-center justify-between border-b border-zinc-200 pb-2 dark:border-zinc-800">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
                  {d}
                </span>
                <span className="text-[11px] text-zinc-400">{daySlots.length}</span>
              </div>

              {daySlots.length === 0 ? (
                <p className="py-6 text-center text-xs text-zinc-400">No classes</p>
              ) : (
                <div className="space-y-2">
                  {daySlots.map((slot) => {
                    const colorCls =
                      COLOR_TAGS.find((c) => c.id === slot.color)?.cls ?? COLOR_TAGS[0].cls;
                    return (
                      <div
                        key={slot.id}
                        className={`group relative rounded-lg border p-2.5 text-xs ${colorCls}`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setSlots((prev) => prev.filter((x) => x.id !== slot.id))
                          }
                          aria-label="Remove class"
                          className="absolute right-1.5 top-1.5 rounded p-0.5 opacity-0 transition-opacity hover:bg-black/10 group-hover:opacity-100"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                        <p className="pr-4 font-semibold leading-snug">{slot.subject}</p>
                        <p className="mt-1 font-mono text-[11px] opacity-85">
                          {slot.startTime}–{slot.endTime}
                        </p>
                        {slot.room && (
                          <p className="mt-0.5 text-[11px] opacity-80">{slot.room}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

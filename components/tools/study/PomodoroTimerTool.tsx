"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useLocalStorageState } from "@/hooks/useLocalStorageState";
import { STORAGE_KEYS } from "@/lib/storage";

type SessionMode = "focus" | "short" | "long";

interface PomodoroPrefs {
  focusMins: number;
  shortMins: number;
  longMins: number;
  completedSessions: number;
  soundEnabled: boolean;
}

const DEFAULT_PREFS: PomodoroPrefs = {
  focusMins: 25,
  shortMins: 5,
  longMins: 15,
  completedSessions: 0,
  soundEnabled: true,
};

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // ignore audio restrictions
  }
}

export function PomodoroTimerTool() {
  const [prefs, setPrefs] = useLocalStorageState<PomodoroPrefs>(
    STORAGE_KEYS.POMODORO,
    DEFAULT_PREFS
  );
  const [mode, setMode] = useState<SessionMode>("focus");
  const [customSeconds, setCustomSeconds] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const [taskLabel, setTaskLabel] = useState("");
  const endTimeRef = useRef<number | null>(null);

  const durationForMode = (m: SessionMode, p = prefs) =>
    (m === "focus" ? p.focusMins : m === "short" ? p.shortMins : p.longMins) * 60;

  const secondsLeft = customSeconds ?? durationForMode(mode);

  useEffect(() => {
    if (!running) return;
    endTimeRef.current = Date.now() + secondsLeft * 1000;

    const timer = window.setInterval(() => {
      if (!endTimeRef.current) return;
      const remaining = Math.max(0, Math.round((endTimeRef.current - Date.now()) / 1000));
      setCustomSeconds(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
        setRunning(false);
        endTimeRef.current = null;
        if (prefs.soundEnabled) playBeep();
        if (mode === "focus") {
          setPrefs((prev) => ({
            ...prev,
            completedSessions: prev.completedSessions + 1,
          }));
        }
      }
    }, 250);

    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const switchMode = (next: SessionMode) => {
    setRunning(false);
    endTimeRef.current = null;
    setMode(next);
    setCustomSeconds(null);
  };

  const resetTimer = () => {
    setRunning(false);
    endTimeRef.current = null;
    setCustomSeconds(null);
  };

  const totalSecs = durationForMode(mode);
  const progressPct = totalSecs > 0 ? Math.round(((totalSecs - secondsLeft) / totalSecs) * 100) : 0;
  const minsStr = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secsStr = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-950">
          {[
            { id: "focus", label: `Focus (${prefs.focusMins}m)` },
            { id: "short", label: `Short Break (${prefs.shortMins}m)` },
            { id: "long", label: `Long Break (${prefs.longMins}m)` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchMode(tab.id as SessionMode)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                mode === tab.id
                  ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50"
                  : "text-zinc-600 dark:text-zinc-400"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
            Completed Focus Sessions: {prefs.completedSessions}
          </span>
          <button
            type="button"
            onClick={() => setPrefs((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
            aria-label="Toggle timer sound"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            {prefs.soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-md rounded-2xl border border-zinc-200 bg-zinc-50/60 p-8 text-center dark:border-zinc-800 dark:bg-zinc-950/60">
        <input
          type="text"
          value={taskLabel}
          onChange={(e) => setTaskLabel(e.target.value)}
          placeholder="What are you studying right now?"
          className="mb-5 h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-center text-xs text-zinc-800 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
        />

        <div className="font-mono text-6xl font-bold tracking-tight text-zinc-950 sm:text-7xl dark:text-zinc-50">
          {minsStr}:{secsStr}
        </div>

        <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-zinc-950 px-6 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Pause" : "Start"}
          </button>
          <button
            type="button"
            onClick={resetTimer}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border border-zinc-200 p-4 sm:grid-cols-3 dark:border-zinc-800">
        {[
          { label: "Focus (min)", key: "focusMins" as const, min: 5, max: 90 },
          { label: "Short Break (min)", key: "shortMins" as const, min: 1, max: 30 },
          { label: "Long Break (min)", key: "longMins" as const, min: 5, max: 60 },
        ].map((item) => (
          <div key={item.key}>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              {item.label}
            </label>
            <input
              type="number"
              min={item.min}
              max={item.max}
              value={prefs[item.key]}
              onChange={(e) => {
                const val = Math.max(item.min, Math.min(item.max, Number(e.target.value) || item.min));
                const next = { ...prefs, [item.key]: val };
                setPrefs(next);
                if (!running && ((mode === "focus" && item.key === "focusMins") || (mode === "short" && item.key === "shortMins") || (mode === "long" && item.key === "longMins"))) {
                  setCustomSeconds(null);
                }
              }}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

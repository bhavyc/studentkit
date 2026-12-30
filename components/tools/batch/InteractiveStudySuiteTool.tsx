"use client";

import { useEffect, useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import { Check, Download, Flag, Play, Plus, RotateCcw, Shuffle, Square, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import { useLocalStorageState } from "@/hooks/useLocalStorageState";
import { downloadBlob } from "@/lib/pdf-utils";

export function InteractiveStudySuiteTool({ slug }: { slug: string }) {
  switch (slug) {
    case "dice-coin-wheel-randomizer":
      return <RandomizerPanel />;
    case "random-number-range-generator":
      return <RandomNumberPanel />;
    case "countdown-stopwatch-timer":
      return <StopwatchPanel />;
    case "habit-streak-tracker":
      return <HabitTrackerPanel />;
    case "reading-log-book-tracker":
      return <ReadingLogPanel />;
    case "cornell-notes-generator":
      return <CornellNotesPanel />;
    case "lab-report-cover-generator":
      return <LabCoverPanel />;
    case "resume-action-verb-finder":
      return <ActionVerbPanel />;
    case "chicago-harvard-citation-generator":
      return <AcademicCitePanel mode="chicago-harvard" />;
    case "bibtex-ieee-citation-generator":
      return <AcademicCitePanel mode="bibtex-ieee" />;
    case "gpa-weighted-target-planner":
      return <GpaTargetPanel />;
    case "gpa-4-vs-10-scale-guide":
      return <GpaScaleConverterPanel />;
    case "typing-speed-test":
      return <TypingSpeedPanel />;
    case "brain-dump-scratchpad":
      return <ScratchpadPanel />;
    default:
      return null;
  }
}

function RandomizerPanel() {
  const [itemsRaw, setItemsRaw] = useState("Aarav\nMaya\nNoah\nPriya\nLiam\nSofia");
  const [picked, setPicked] = useState<string>("Click Pick Winner");
  const [coin, setCoin] = useState<"Heads" | "Tails">("Heads");
  const [diceVal, setDiceVal] = useState(6);
  const [diceSides, setDiceSides] = useState(6);

  const items = itemsRaw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <h3 className="text-sm font-bold">Name / Topic Picker ({items.length})</h3>
        <textarea rows={6} value={itemsRaw} onChange={(e) => setItemsRaw(e.target.value)} className="w-full rounded-xl border bg-zinc-50 p-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => setPicked(items[Math.floor(Math.random() * items.length)])}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Pick Winner
          </button>
          <span className="rounded-xl bg-blue-50 px-4 py-2 font-mono text-sm font-extrabold text-blue-900 dark:bg-blue-950 dark:text-blue-200">
            {picked}
          </span>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <h3 className="text-sm font-bold">Coin Toss &amp; Polyhedral Dice</h3>
        <div className="flex items-center justify-between rounded-xl border bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div><div className="text-xs text-zinc-500">Coin Result</div><div className="text-xl font-extrabold">{coin}</div></div>
          <button type="button" onClick={() => setCoin(Math.random() < 0.5 ? "Heads" : "Tails")} className="rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950">Flip Coin</button>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-xl border bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div><div className="text-xs text-zinc-500">Dice Roll (d{diceSides})</div><div className="font-mono text-2xl font-extrabold">{diceVal}</div></div>
          <div className="flex items-center gap-2">
            <select value={diceSides} onChange={(e) => setDiceSides(Number(e.target.value))} className="h-9 rounded-lg border px-2 text-xs dark:border-zinc-700 dark:bg-zinc-950">
              {[4, 6, 8, 10, 12, 20, 100].map((d) => <option key={d} value={d}>d{d}</option>)}
            </select>
            <button type="button" onClick={() => setDiceVal(Math.floor(Math.random() * diceSides) + 1)} className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white">Roll</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function RandomNumberPanel() {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [count, setCount] = useState(5);
  const [unique, setUnique] = useState(true);
  const [nums, setNums] = useState<number[]>([14, 27, 42, 68, 91]);

  function draw() {
    const lo = Math.min(min, max);
    const hi = Math.max(min, max);
    const span = hi - lo + 1;
    const target = Math.max(1, Math.min(100, count));
    if (unique && span >= target) {
      const set = new Set<number>();
      while (set.size < target) set.add(lo + Math.floor(Math.random() * span));
      setNums(Array.from(set));
    } else {
      setNums(Array.from({ length: target }, () => lo + Math.floor(Math.random() * span)));
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <label className="text-xs">Min <input type="number" value={min} onChange={(e) => setMin(Number(e.target.value))} className="ml-1 h-9 w-20 rounded-lg border px-2 font-mono dark:border-zinc-700 dark:bg-zinc-900" /></label>
        <label className="text-xs">Max <input type="number" value={max} onChange={(e) => setMax(Number(e.target.value))} className="ml-1 h-9 w-20 rounded-lg border px-2 font-mono dark:border-zinc-700 dark:bg-zinc-900" /></label>
        <label className="text-xs">Count <input type="number" min={1} max={100} value={count} onChange={(e) => setCount(Number(e.target.value))} className="ml-1 h-9 w-16 rounded-lg border px-2 font-mono dark:border-zinc-700 dark:bg-zinc-900" /></label>
        <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} className="accent-blue-600" /> Unique only</label>
        <button type="button" onClick={draw} className="rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950">Generate</button>
        <CopyButton text={nums.join(", ")} label="Copy" />
      </div>
      <div className="flex flex-wrap gap-2">
        {nums.map((n, i) => (
          <span key={i} className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 font-mono text-lg font-extrabold dark:border-zinc-800 dark:bg-zinc-900">
            {n}
          </span>
        ))}
      </div>
    </div>
  );
}

function StopwatchPanel() {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);

  useEffect(() => {
    if (!running) return;
    const start = performance.now() - elapsedMs;
    let rafId = 0;
    const tick = () => {
      setElapsedMs(performance.now() - start);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [running, elapsedMs]);

  const fmt = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const centi = Math.floor((ms % 1000) / 10);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(centi).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-5 text-center">
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="font-mono text-5xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
          {fmt(elapsedMs)}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => setRunning((r) => !r)} className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950">
            {running ? <><Square className="h-3.5 w-3.5" /> Pause</> : <><Play className="h-3.5 w-3.5" /> Start</>}
          </button>
          <button type="button" disabled={!running} onClick={() => setLaps((p) => [elapsedMs, ...p])} className="inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold disabled:opacity-40 dark:border-zinc-700">
            <Flag className="h-3.5 w-3.5" /> Lap
          </button>
          <button type="button" onClick={() => { setRunning(false); setElapsedMs(0); setLaps([]); }} className="inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold dark:border-zinc-700">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>
      {laps.length > 0 && (
        <div className="mx-auto max-w-md space-y-1.5 text-left">
          {laps.map((l, idx) => (
            <div key={idx} className="flex justify-between rounded-xl border bg-white px-4 py-2 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950">
              <span>Lap #{laps.length - idx}</span>
              <strong>{fmt(l)}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface HabitItem { id: string; name: string; doneDays: number[] }
function HabitTrackerPanel() {
  const [habits, setHabits] = useLocalStorageState<HabitItem[]>("studentkit:habits-v1", [
    { id: "h1", name: "Solve 2 DSA Problems", doneDays: [0, 1, 3] },
    { id: "h2", name: "Review Anki Flashcards", doneDays: [0, 2, 3, 4] },
  ]);
  const [newHabit, setNewHabit] = useState("");
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  function toggle(id: string, dayIdx: number) {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id
          ? { ...h, doneDays: h.doneDays.includes(dayIdx) ? h.doneDays.filter((d) => d !== dayIdx) : [...h.doneDays, dayIdx] }
          : h
      )
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input type="text" value={newHabit} onChange={(e) => setNewHabit(e.target.value)} placeholder="New study habit..." className="h-10 flex-1 rounded-xl border bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <button type="button" onClick={() => { if (!newHabit.trim()) return; setHabits((p) => [...p, { id: String(Date.now()), name: newHabit.trim(), doneDays: [] }]); setNewHabit(""); }} className="inline-flex items-center gap-1 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950">
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
      </div>
      <div className="space-y-2.5">
        {habits.map((h) => (
          <div key={h.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <div>
              <div className="text-sm font-bold">{h.name}</div>
              <div className="text-xs text-zinc-500">{h.doneDays.length}/7 days this week</div>
            </div>
            <div className="flex items-center gap-1.5">
              {DAYS.map((d, idx) => {
                const active = h.doneDays.includes(idx);
                return (
                  <button key={d} type="button" onClick={() => toggle(h.id, idx)} className={`flex h-9 w-9 flex-col items-center justify-center rounded-lg border text-[10px] font-bold ${active ? "border-emerald-600 bg-emerald-600 text-white" : "border-zinc-200 dark:border-zinc-700"}`}>
                    {active ? <Check className="h-3.5 w-3.5" /> : d}
                  </button>
                );
              })}
              <button type="button" onClick={() => setHabits((p) => p.filter((x) => x.id !== h.id))} className="ml-1 text-rose-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface BookEntry { id: string; title: string; read: number; total: number }
function ReadingLogPanel() {
  const [books, setBooks] = useLocalStorageState<BookEntry[]>("studentkit:reading-log-v1", [
    { id: "b1", title: "Designing Data-Intensive Applications", read: 185, total: 560 },
  ]);
  const [title, setTitle] = useState("");
  const [total, setTotal] = useState("250");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Book / Textbook title..." className="h-10 flex-1 rounded-xl border bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <input type="number" value={total} onChange={(e) => setTotal(e.target.value)} placeholder="Pages" className="h-10 w-24 rounded-xl border bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
        <button type="button" onClick={() => { if (!title.trim()) return; setBooks((p) => [...p, { id: String(Date.now()), title: title.trim(), read: 0, total: Math.max(1, Number(total) || 100) }]); setTitle(""); }} className="rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950">Add Book</button>
      </div>
      <div className="space-y-3">
        {books.map((b) => {
          const pct = Math.min(100, Math.round((b.read / Math.max(1, b.total)) * 100));
          return (
            <div key={b.id} className="space-y-2 rounded-2xl border bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex items-center justify-between">
                <strong className="text-sm">{b.title}</strong>
                <div className="flex items-center gap-2 text-xs">
                  <input type="number" min={0} max={b.total} value={b.read} onChange={(e) => setBooks((p) => p.map((x) => (x.id === b.id ? { ...x, read: Number(e.target.value) || 0 } : x)))} className="h-8 w-20 rounded-lg border px-2 font-mono dark:border-zinc-700 dark:bg-zinc-900" />
                  <span>/ {b.total} ({pct}%)</span>
                  <button type="button" onClick={() => setBooks((p) => p.filter((x) => x.id !== b.id))} className="text-rose-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div className="h-full bg-blue-600" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CornellNotesPanel() {
  const [topic, setTopic] = useState("CS-204: Virtual Memory & Paging");
  const [cues, setCues] = useState("Page Fault\nTLB Hit Rate\nThrashing\nPage Table");
  const [notes, setNotes] = useState("Virtual memory maps logical addresses to physical frames via page tables.\n\nA Translation Lookaside Buffer (TLB) caches recent translations in hardware to reduce memory lookup overhead.");
  const [summary, setSummary] = useState("Paging prevents external fragmentation; TLB caching keeps address translation fast.");

  function exportCornellPdf() {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text(topic, 15, 18);
    doc.setDrawColor(100);
    doc.line(15, 22, 195, 22);
    doc.line(68, 22, 68, 232);
    doc.line(15, 232, 195, 232);
    doc.setFontSize(10);
    doc.text("CUES / KEYWORDS", 15, 28);
    doc.text("LECTURE NOTES", 72, 28);
    doc.setFont("helvetica", "normal");
    doc.text(doc.splitTextToSize(cues, 48) as string[], 15, 35);
    doc.text(doc.splitTextToSize(notes, 118) as string[], 72, 35);
    doc.setFont("helvetica", "bold");
    doc.text("SUMMARY", 15, 240);
    doc.setFont("helvetica", "normal");
    doc.text(doc.splitTextToSize(summary, 180) as string[], 15, 247);
    downloadBlob(doc.output("blob"), "cornell-notes.pdf");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between gap-2">
        <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} className="h-10 flex-1 rounded-xl border bg-white px-3 text-sm font-bold dark:border-zinc-700 dark:bg-zinc-950" />
        <button type="button" onClick={exportCornellPdf} className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950">
          <Download className="h-3.5 w-3.5" /> Export Cornell PDF
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-12">
        <textarea rows={9} value={cues} onChange={(e) => setCues(e.target.value)} placeholder="Cue keywords & questions..." className="rounded-xl border bg-white p-3 text-xs sm:col-span-4 dark:border-zinc-800 dark:bg-zinc-950" />
        <textarea rows={9} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Main lecture notes..." className="rounded-xl border bg-white p-3 text-xs sm:col-span-8 dark:border-zinc-800 dark:bg-zinc-950" />
      </div>
      <textarea rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Bottom takeaway summary..." className="w-full rounded-xl border bg-white p-3 text-xs dark:border-zinc-800 dark:bg-zinc-950" />
    </div>
  );
}

function LabCoverPanel() {
  const [labCourse, setLabCourse] = useState("EC-205 Digital Electronics Lab");
  const [expNo, setExpNo] = useState("Experiment 04");
  const [expTitle, setExpTitle] = useState("Design & Verification of Full Adder Using NAND Gates");
  const [student, setStudent] = useState("Aarav Sharma (Roll No: 2024EC019)");
  const [instructor, setInstructor] = useState("Prof. R. Kulkarni");

  function exportPdf() {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(1.2);
    doc.rect(15, 15, 180, 267);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(labCourse.toUpperCase(), 105, 52, { align: "center" });
    doc.setFontSize(11);
    doc.setTextColor(37, 99, 235);
    doc.text(expNo, 105, 86, { align: "center" });
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(19);
    doc.text(doc.splitTextToSize(expTitle, 150) as string[], 105, 106, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(`Submitted By: ${student}`, 105, 195, { align: "center" });
    doc.text(`Faculty Guide: ${instructor}`, 105, 206, { align: "center" });
    downloadBlob(doc.output("blob"), "lab-report-cover.pdf");
  }

  return (
    <div className="space-y-4 rounded-2xl border bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="grid gap-3 sm:grid-cols-2">
        <input type="text" value={labCourse} onChange={(e) => setLabCourse(e.target.value)} placeholder="Lab Course" className="h-9 rounded-lg border px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
        <input type="text" value={expNo} onChange={(e) => setExpNo(e.target.value)} placeholder="Experiment Number" className="h-9 rounded-lg border px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
        <input type="text" value={expTitle} onChange={(e) => setExpTitle(e.target.value)} placeholder="Experiment Title" className="h-9 rounded-lg border px-3 text-xs sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-900" />
        <input type="text" value={student} onChange={(e) => setStudent(e.target.value)} placeholder="Student Name & Roll No" className="h-9 rounded-lg border px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
        <input type="text" value={instructor} onChange={(e) => setInstructor(e.target.value)} placeholder="Faculty Instructor" className="h-9 rounded-lg border px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
      </div>
      <button type="button" onClick={exportPdf} className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950">
        <Download className="h-4 w-4" /> Download Lab Report Cover PDF
      </button>
    </div>
  );
}

function ActionVerbPanel() {
  const GROUPS: Record<string, string[]> = {
    Engineering: ["Architected", "Automated", "Engineered", "Optimized", "Refactored", "Deployed", "Scaled", "Migrated"],
    Leadership: ["Spearheaded", "Mentored", "Coordinated", "Launched", "Directed", "Facilitated", "Championed"],
    Analysis: ["Analyzed", "Evaluated", "Quantified", "Forecasted", "Audited", "Benchmarked", "Diagnosed"],
    Impact: ["Accelerated", "Reduced", "Increased", "Streamlined", "Eliminated", "Delivered", "Boosted"],
  };
  const [cat, setCat] = useState<string>("Engineering");
  const [verb, setVerb] = useState("Engineered");
  const [task, setTask] = useState("a browser-side PDF processor using TypeScript");
  const [metric, setMetric] = useState("cutting file conversion wait times by 45%");
  const bullet = `${verb} ${task}, ${metric}.`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">
        {Object.keys(GROUPS).map((g) => (
          <button key={g} type="button" onClick={() => { setCat(g); setVerb(GROUPS[g][0]); }} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${cat === g ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950" : "border dark:border-zinc-700"}`}>
            {g}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {GROUPS[cat].map((v) => (
          <button key={v} type="button" onClick={() => setVerb(v)} className={`rounded-lg border px-3 py-1 text-xs font-medium ${verb === v ? "border-blue-600 bg-blue-50 text-blue-900 dark:bg-blue-950 dark:text-blue-200" : "dark:border-zinc-700"}`}>
            {v}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input type="text" value={task} onChange={(e) => setTask(e.target.value)} className="h-10 rounded-xl border bg-white px-3 text-xs dark:border-zinc-700 dark:bg-zinc-950" placeholder="What you built or led..." />
        <input type="text" value={metric} onChange={(e) => setMetric(e.target.value)} className="h-10 rounded-xl border bg-white px-3 text-xs dark:border-zinc-700 dark:bg-zinc-950" placeholder="Quantified outcome..." />
      </div>
      <div className="flex items-center justify-between gap-3 rounded-xl border bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <span className="text-sm font-medium">{bullet}</span>
        <CopyButton text={bullet} label="Copy Bullet" />
      </div>
    </div>
  );
}

function AcademicCitePanel({ mode }: { mode: "chicago-harvard" | "bibtex-ieee" }) {
  const [author, setAuthor] = useState("Martin Kleppmann");
  const [title, setTitle] = useState("Designing Data-Intensive Applications");
  const [year, setYear] = useState("2017");
  const [publisher, setPublisher] = useState("O'Reilly Media");
  const [url, setUrl] = useState("https://dataintensive.net/");

  const formatted = useMemo(() => {
    if (mode === "chicago-harvard") {
      return {
        primaryLabel: "Chicago Style (Notes & Bibliography)",
        primary: `${author}. ${year}. ${title}. ${publisher}. ${url}`.trim(),
        secondaryLabel: "Harvard Style",
        secondary: `${author} (${year}) ${title}. ${publisher}. Available at: ${url}`.trim(),
      };
    }
    const key = (author.split(" ").pop() || "ref").toLowerCase().replace(/[^a-z]/g, "") + year;
    return {
      primaryLabel: "BibTeX Entry (.bib)",
      primary: `@book{${key},\n  author    = {${author}},\n  title     = {${title}},\n  publisher = {${publisher}},\n  year      = {${year}},\n  url       = {${url}}\n}`,
      secondaryLabel: "IEEE Reference",
      secondary: `[1] ${author}, ${title}. ${publisher}, ${year}. [Online]. Available: ${url}`,
    };
  }, [mode, author, title, year, publisher, url]);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border bg-white p-4 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-950">
        <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Author(s)" className="h-9 rounded-lg border px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="h-9 rounded-lg border px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
        <input type="text" value={year} onChange={(e) => setYear(e.target.value)} placeholder="Year" className="h-9 rounded-lg border px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
        <input type="text" value={publisher} onChange={(e) => setPublisher(e.target.value)} placeholder="Publisher / Journal" className="h-9 rounded-lg border px-3 text-xs dark:border-zinc-700 dark:bg-zinc-900" />
        <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="URL / DOI" className="h-9 rounded-lg border px-3 text-xs sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-900" />
      </div>
      <div className="space-y-3">
        <div className="space-y-1.5 rounded-xl border bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex justify-between text-xs font-bold"><span>{formatted.primaryLabel}</span><CopyButton text={formatted.primary} label="Copy" /></div>
          <pre className="whitespace-pre-wrap font-mono text-xs">{formatted.primary}</pre>
        </div>
        <div className="space-y-1.5 rounded-xl border bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex justify-between text-xs font-bold"><span>{formatted.secondaryLabel}</span><CopyButton text={formatted.secondary} label="Copy" /></div>
          <pre className="whitespace-pre-wrap font-mono text-xs">{formatted.secondary}</pre>
        </div>
      </div>
    </div>
  );
}

function GpaTargetPanel() {
  const [curGpa, setCurGpa] = useState("7.8");
  const [doneCr, setDoneCr] = useState("80");
  const [remCr, setRemCr] = useState("40");
  const [targetGpa, setTargetGpa] = useState("8.5");

  const cg = Number(curGpa) || 0;
  const dc = Math.max(0, Number(doneCr) || 0);
  const rc = Math.max(1, Number(remCr) || 1);
  const tg = Number(targetGpa) || 0;
  const req = (tg * (dc + rc) - cg * dc) / rc;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border bg-white p-5 sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-950">
        <label className="text-xs">Current GPA<input type="number" step="0.01" value={curGpa} onChange={(e) => setCurGpa(e.target.value)} className="mt-1 h-10 w-full rounded-xl border px-3 font-mono font-bold dark:border-zinc-700 dark:bg-zinc-900" /></label>
        <label className="text-xs">Completed Credits<input type="number" value={doneCr} onChange={(e) => setDoneCr(e.target.value)} className="mt-1 h-10 w-full rounded-xl border px-3 font-mono font-bold dark:border-zinc-700 dark:bg-zinc-900" /></label>
        <label className="text-xs">Remaining Credits<input type="number" value={remCr} onChange={(e) => setRemCr(e.target.value)} className="mt-1 h-10 w-full rounded-xl border px-3 font-mono font-bold dark:border-zinc-700 dark:bg-zinc-900" /></label>
        <label className="text-xs">Target Cumulative GPA<input type="number" step="0.01" value={targetGpa} onChange={(e) => setTargetGpa(e.target.value)} className="mt-1 h-10 w-full rounded-xl border px-3 font-mono font-bold dark:border-zinc-700 dark:bg-zinc-900" /></label>
      </div>
      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900 dark:bg-blue-950/30">
        <div className="text-xs font-semibold text-blue-700 dark:text-blue-300">Required Average GPA Across Remaining {rc} Credits</div>
        <div className="mt-1 font-mono text-3xl font-extrabold">{req.toFixed(2)}</div>
      </div>
    </div>
  );
}

function GpaScaleConverterPanel() {
  const [pct, setPct] = useState("85");
  const p = Math.min(100, Math.max(0, Number(pct) || 0));
  const gpa4 = (p / 100) * 4;
  const gpa10 = p / 10;
  const ects = p >= 90 ? "A" : p >= 80 ? "B" : p >= 70 ? "C" : p >= 60 ? "D" : p >= 50 ? "E" : "F";
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <label className="text-xs font-semibold">Percentage Score (0–100%)</label>
        <input type="number" min={0} max={100} value={pct} onChange={(e) => setPct(e.target.value)} className="mt-1 h-11 w-full rounded-xl border bg-zinc-50 px-3 font-mono text-lg font-bold dark:border-zinc-700 dark:bg-zinc-900" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900"><div className="text-xs text-zinc-500">4.0 US Scale</div><div className="font-mono text-2xl font-extrabold">{gpa4.toFixed(2)}</div></div>
        <div className="rounded-xl border bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900"><div className="text-xs text-zinc-500">10.0 Scale</div><div className="font-mono text-2xl font-extrabold">{gpa10.toFixed(2)}</div></div>
        <div className="rounded-xl border bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900"><div className="text-xs text-zinc-500">Approx. ECTS Grade</div><div className="font-mono text-2xl font-extrabold">{ects}</div></div>
      </div>
    </div>
  );
}

function TypingSpeedPanel() {
  const PROMPTS = [
    "Fast browser utilities help students focus on ideas rather than wrestling with bloated software or slow cloud uploads.",
    "Clean TypeScript code combines explicit types, readable functions, and thorough automated checks before shipping to production.",
  ];
  const [promptIdx, setPromptIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [lastKeyAt, setLastKeyAt] = useState<number | null>(null);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);

  const target = PROMPTS[promptIdx];
  const correctChars = typed.split("").filter((ch, i) => ch === target[i]).length;
  const accuracy = typed.length > 0 ? Math.round((correctChars / typed.length) * 100) : 100;
  const endTs = finishedAt ?? lastKeyAt ?? startedAt ?? 0;
  const elapsedSec = startedAt ? Math.max(1, (endTs - startedAt) / 1000) : 0;
  const wpm = startedAt ? Math.round((correctChars / 5) / (elapsedSec / 60)) : 0;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border bg-zinc-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-900"><div className="text-2xl font-extrabold">{wpm}</div><div className="text-xs text-zinc-500">WPM</div></div>
        <div className="rounded-xl border bg-zinc-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-900"><div className="text-2xl font-extrabold">{accuracy}%</div><div className="text-xs text-zinc-500">Accuracy</div></div>
        <div className="rounded-xl border bg-zinc-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-900"><div className="text-2xl font-extrabold">{typed.length}/{target.length}</div><div className="text-xs text-zinc-500">Characters</div></div>
      </div>

      <div className="rounded-2xl border bg-white p-4 font-mono text-sm leading-relaxed dark:border-zinc-800 dark:bg-zinc-950">
        {target.split("").map((ch, idx) => {
          const typedCh = typed[idx];
          const cls =
            typedCh === undefined
              ? "text-zinc-400"
              : typedCh === ch
              ? "text-emerald-600 dark:text-emerald-400"
              : "bg-rose-200 text-rose-900 dark:bg-rose-950 dark:text-rose-200";
          return <span key={idx} className={cls}>{ch}</span>;
        })}
      </div>

      <textarea
        rows={3}
        value={typed}
        onChange={(e) => {
          const val = e.target.value;
          const now = Date.now();
          if (!startedAt && val.length > 0) setStartedAt(now);
          setLastKeyAt(now);
          if (val.length >= target.length && !finishedAt) setFinishedAt(now);
          setTyped(val);
        }}
        placeholder="Start typing the prompt above..."
        className="w-full rounded-xl border bg-white p-3.5 font-mono text-sm dark:border-zinc-800 dark:bg-zinc-950"
      />
      <div className="flex gap-2">
        <button type="button" onClick={() => { setTyped(""); setStartedAt(null); setLastKeyAt(null); setFinishedAt(null); }} className="rounded-lg border px-3 py-1.5 text-xs font-medium dark:border-zinc-700">Restart</button>
        <button type="button" onClick={() => { setPromptIdx((i) => (i + 1) % PROMPTS.length); setTyped(""); setStartedAt(null); setLastKeyAt(null); setFinishedAt(null); }} className="rounded-lg border px-3 py-1.5 text-xs font-medium dark:border-zinc-700">Switch Prompt</button>
      </div>
    </div>
  );
}

function ScratchpadPanel() {
  const [note, setNote] = useLocalStorageState<string>("studentkit:scratchpad-v1", "# Quick Scratchpad\n\nEverything typed here auto-saves to your browser's LocalStorage.\n");
  const words = note.trim() ? note.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-zinc-500">{words} words · {note.length} chars · Auto-saved locally</span>
        <div className="flex gap-2">
          <CopyButton text={note} label="Copy" />
          <button type="button" onClick={() => downloadBlob(new Blob([note], { type: "text/markdown;charset=utf-8" }), "scratchpad.md")} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium dark:border-zinc-700"><Download className="h-3.5 w-3.5" /> .md</button>
          <button type="button" onClick={() => setNote("")} className="rounded-lg border px-3 py-1.5 text-xs font-medium dark:border-zinc-700">Clear</button>
        </div>
      </div>
      <textarea rows={14} value={note} onChange={(e) => setNote(e.target.value)} className="w-full rounded-xl border bg-white p-4 font-mono text-sm leading-relaxed dark:border-zinc-800 dark:bg-zinc-950" />
    </div>
  );
}

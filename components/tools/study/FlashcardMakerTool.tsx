"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
} from "lucide-react";
import { useLocalStorageState } from "@/hooks/useLocalStorageState";
import { STORAGE_KEYS } from "@/lib/storage";
import { downloadBlob } from "@/lib/pdf-utils";

interface Flashcard {
  id: string;
  front: string;
  back: string;
  mastered: boolean;
}

const DEFAULT_CARDS: Flashcard[] = [
  {
    id: "fc-1",
    front: "What is the time complexity of binary search on a sorted array?",
    back: "O(log n) because the search interval halves after each comparison.",
    mastered: false,
  },
  {
    id: "fc-2",
    front: "What does HTTP 404 indicate?",
    back: "Not Found — the server cannot find the requested resource.",
    mastered: false,
  },
  {
    id: "fc-3",
    front: "Define Active Recall in studying.",
    back: "A learning technique where you actively retrieve information from memory instead of passively re-reading notes.",
    mastered: false,
  },
];

export function FlashcardMakerTool() {
  const [cards, setCards] = useLocalStorageState<Flashcard[]>(
    STORAGE_KEYS.FLASHCARDS,
    DEFAULT_CARDS
  );
  const [mode, setMode] = useState<"study" | "edit">("study");
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [frontInput, setFrontInput] = useState("");
  const [backInput, setBackInput] = useState("");
  const [bulkInput, setBulkInput] = useState("");

  const safeIndex = cards.length === 0 ? 0 : Math.min(index, cards.length - 1);
  const current = cards[safeIndex];
  const masteredCount = cards.filter((c) => c.mastered).length;

  const addCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!frontInput.trim() || !backInput.trim()) return;
    setCards((prev) => [
      ...prev,
      {
        id: `fc-${Date.now()}`,
        front: frontInput.trim(),
        back: backInput.trim(),
        mastered: false,
      },
    ]);
    setFrontInput("");
    setBackInput("");
  };

  const handleBulkImport = () => {
    const lines = bulkInput
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const added: Flashcard[] = [];
    for (const line of lines) {
      const parts = line.split("|");
      if (parts.length >= 2) {
        const f = parts[0].trim();
        const b = parts.slice(1).join("|").trim();
        if (f && b) {
          added.push({
            id: `fc-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            front: f,
            back: b,
            mastered: false,
          });
        }
      }
    }
    if (added.length > 0) {
      setCards((prev) => [...prev, ...added]);
      setBulkInput("");
    }
  };

  const shuffleDeck = () => {
    setFlipped(false);
    setIndex(0);
    setCards((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
  };

  const toggleMastered = (id: string) => {
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, mastered: !c.mastered } : c))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-950">
          <button
            type="button"
            onClick={() => setMode("study")}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
              mode === "study"
                ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50"
                : "text-zinc-600 dark:text-zinc-400"
            }`}
          >
            Study Mode ({cards.length})
          </button>
          <button
            type="button"
            onClick={() => setMode("edit")}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
              mode === "edit"
                ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50"
                : "text-zinc-600 dark:text-zinc-400"
            }`}
          >
            Edit &amp; Add Cards
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Mastered: {masteredCount} / {cards.length}
          </span>
          <button
            type="button"
            onClick={shuffleDeck}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Shuffle
          </button>
          <button
            type="button"
            onClick={() =>
              downloadBlob(
                new Blob([JSON.stringify(cards, null, 2)], { type: "application/json" }),
                "flashcards-deck.json"
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => {
              setCards(DEFAULT_CARDS);
              setIndex(0);
              setFlipped(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {mode === "study" ? (
        cards.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 p-12 text-center text-sm text-zinc-500 dark:border-zinc-800">
            No flashcards yet. Switch to &ldquo;Edit &amp; Add Cards&rdquo; to create your deck.
          </div>
        ) : (
          <div className="space-y-4">
            <div
              onClick={() => setFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className="flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50/70 p-8 text-center transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-zinc-700"
            >
              <span className="mb-3 rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                {flipped ? "Answer" : "Question"} · Card {safeIndex + 1} of {cards.length}
              </span>
              <p className="max-w-xl text-lg font-semibold leading-relaxed text-zinc-950 sm:text-xl dark:text-zinc-50">
                {flipped ? current.back : current.front}
              </p>
              <span className="mt-5 text-xs text-zinc-400">
                Click card or press Space to flip
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false);
                    setIndex((i) => (i - 1 + cards.length) % cards.length);
                  }}
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-zinc-200 bg-white px-4 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false);
                    setIndex((i) => (i + 1) % cards.length);
                  }}
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-zinc-200 bg-white px-4 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleMastered(current.id)}
                className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors ${
                  current.mastered
                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                    : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {current.mastered ? "Mastered" : "Mark as Mastered"}
              </button>
            </div>
          </div>
        )
      ) : (
        <div className="space-y-6">
          <form
            onSubmit={addCard}
            className="grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-950/50"
          >
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Front (Question / Term)
              </label>
              <input
                type="text"
                value={frontInput}
                onChange={(e) => setFrontInput(e.target.value)}
                placeholder="e.g. What is Mitosis?"
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Back (Answer / Definition)
              </label>
              <input
                type="text"
                value={backInput}
                onChange={(e) => setBackInput(e.target.value)}
                placeholder="e.g. Cell division producing two identical daughter cells"
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Flashcard
              </button>
            </div>
          </form>

          <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Bulk Import (one card per line: Question | Answer)
            </label>
            <textarea
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
              rows={3}
              placeholder={"TCP vs UDP | TCP is connection-oriented; UDP is connectionless\nCPU | Central Processing Unit"}
              className="w-full rounded-xl border border-zinc-200 bg-white p-3 text-xs dark:border-zinc-700 dark:bg-zinc-950"
            />
            <button
              type="button"
              onClick={handleBulkImport}
              className="mt-2 inline-flex h-8 items-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              Import Lines
            </button>
          </div>

          <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {cards.map((card, i) => (
              <li
                key={card.id}
                className="flex items-start justify-between gap-4 px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-zinc-950 dark:text-zinc-50">
                    {i + 1}. {card.front}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                    {card.back}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCards((prev) => prev.filter((c) => c.id !== card.id))}
                  aria-label="Delete flashcard"
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { CheckCircle2, Download, Play, Plus, RotateCcw, Trash2, XCircle } from "lucide-react";
import { useLocalStorageState } from "@/hooks/useLocalStorageState";
import { STORAGE_KEYS } from "@/lib/storage";
import { downloadBlob } from "@/lib/pdf-utils";

interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation?: string;
}

const DEFAULT_QUESTIONS: QuizQuestion[] = [
  {
    id: "q-1",
    question: "Which data structure operates on a Last-In, First-Out (LIFO) principle?",
    options: ["Queue", "Stack", "Linked List", "Binary Tree"],
    correctIndex: 1,
    explanation: "A Stack pushes and pops items from the top (LIFO).",
  },
  {
    id: "q-2",
    question: "In APA 7th edition, how is an in-text citation formatted for a single author?",
    options: ["(Smith 45)", "(Smith, 2023)", "[Smith:2023]", "(J. Smith)"],
    correctIndex: 1,
    explanation: "APA 7th uses Author-Date format: (Last Name, Year).",
  },
];

export function QuizMakerTool() {
  const [questions, setQuestions] = useLocalStorageState<QuizQuestion[]>(
    STORAGE_KEYS.QUIZZES,
    DEFAULT_QUESTIONS
  );
  const [mode, setMode] = useState<"build" | "take">("build");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const [prompt, setPrompt] = useState("");
  const [opts, setOpts] = useState<[string, string, string, string]>(["", "", "", ""]);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState("");

  const addQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || opts.some((o) => !o.trim())) return;
    setQuestions((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}`,
        question: prompt.trim(),
        options: [opts[0].trim(), opts[1].trim(), opts[2].trim(), opts[3].trim()],
        correctIndex,
        explanation: explanation.trim() || undefined,
      },
    ]);
    setPrompt("");
    setOpts(["", "", "", ""]);
    setCorrectIndex(0);
    setExplanation("");
  };

  const score = questions.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-950">
          <button
            type="button"
            onClick={() => setMode("build")}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
              mode === "build"
                ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50"
                : "text-zinc-600 dark:text-zinc-400"
            }`}
          >
            Build Quiz ({questions.length} Qs)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("take");
              setAnswers({});
              setSubmitted(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold ${
              mode === "take"
                ? "bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50"
                : "text-zinc-600 dark:text-zinc-400"
            }`}
          >
            <Play className="h-3.5 w-3.5" />
            Take Practice Quiz
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              downloadBlob(
                new Blob([JSON.stringify(questions, null, 2)], { type: "application/json" }),
                "practice-quiz.json"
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
              setQuestions(DEFAULT_QUESTIONS);
              setAnswers({});
              setSubmitted(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {mode === "build" ? (
        <div className="space-y-6">
          <form
            onSubmit={addQuestion}
            className="space-y-4 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50"
          >
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Question Prompt
              </label>
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Enter your multiple-choice question..."
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {opts.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correct-option"
                    checked={correctIndex === idx}
                    onChange={() => setCorrectIndex(idx)}
                    aria-label={`Mark option ${idx + 1} as correct`}
                    className="accent-emerald-600"
                  />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...opts] as [string, string, string, string];
                      next[idx] = e.target.value;
                      setOpts(next);
                    }}
                    placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                    className="h-9 flex-1 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Explanation (optional)
              </label>
              <input
                type="text"
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Why is this the correct answer?"
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>

            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Question
            </button>
          </form>

          <ul className="space-y-3">
            {questions.map((q, idx) => (
              <li
                key={q.id}
                className="flex items-start justify-between gap-4 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                    {idx + 1}. {q.question}
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {q.options.map((o, oi) => (
                      <span
                        key={oi}
                        className={`rounded-md px-2 py-0.5 ${
                          oi === q.correctIndex
                            ? "bg-emerald-50 font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                            : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                        }`}
                      >
                        {String.fromCharCode(65 + oi)}. {o}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setQuestions((prev) => prev.filter((x) => x.id !== q.id))}
                  className="rounded-lg p-1.5 text-zinc-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : questions.length === 0 ? (
        <p className="text-sm text-zinc-500">Add at least 1 question to take the quiz.</p>
      ) : (
        <div className="space-y-5">
          {submitted && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/30">
              <p className="text-base font-bold text-blue-950 dark:text-blue-100">
                Score: {score} / {questions.length} (
                {Math.round((score / questions.length) * 100)}%)
              </p>
            </div>
          )}

          {questions.map((q, idx) => {
            const chosen = answers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <p className="mb-3 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  {idx + 1}. {q.question}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oi) => {
                    const isSelected = chosen === oi;
                    const isCorrect = q.correctIndex === oi;
                    let cls =
                      "border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/60";
                    if (submitted) {
                      if (isCorrect) {
                        cls =
                          "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200";
                      } else if (isSelected && !isCorrect) {
                        cls =
                          "border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200";
                      }
                    } else if (isSelected) {
                      cls =
                        "border-blue-600 bg-blue-50 text-blue-900 dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-100";
                    }
                    return (
                      <button
                        key={oi}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${cls}`}
                      >
                        <span>
                          {String.fromCharCode(65 + oi)}. {opt}
                        </span>
                        {submitted && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        )}
                        {submitted && isSelected && !isCorrect && (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {submitted && q.explanation && (
                  <p className="mt-2.5 text-xs text-zinc-600 dark:text-zinc-400">
                    Explanation: {q.explanation}
                  </p>
                )}
              </div>
            );
          })}

          <div className="flex gap-3">
            {!submitted ? (
              <button
                type="button"
                onClick={() => setSubmitted(true)}
                className="inline-flex h-10 items-center rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
              >
                Submit Answers
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setSubmitted(false);
                }}
                className="inline-flex h-10 items-center rounded-xl border border-zinc-200 px-5 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700"
              >
                Retake Quiz
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

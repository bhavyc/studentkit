"use client";

import { useMemo, useState } from "react";
import {
  determinant,
  invertMatrix,
  multiplyMatrices,
  solveQuadratic,
  transposeMatrix,
  type Matrix,
} from "@/lib/math-finance-utils";

type TabMode = "quadratic" | "matrix";

function createGrid(size: 2 | 3, seed: number[][]): Matrix {
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => seed[r]?.[c] ?? (r === c ? 1 : 0))
  );
}

export function EquationMatrixSolverTool() {
  const [tab, setTab] = useState<TabMode>("matrix");

  // Quadratic
  const [qa, setQa] = useState("1");
  const [qb, setQb] = useState("-5");
  const [qc, setQc] = useState("6");

  // Matrix
  const [size, setSize] = useState<2 | 3>(2);
  const [matA, setMatA] = useState<Matrix>(() => [
    [4, 7],
    [2, 6],
  ]);
  const [matB, setMatB] = useState<Matrix>(() => [
    [1, 3],
    [5, 2],
  ]);
  const [op, setOp] = useState<"mul" | "add" | "sub" | "invA" | "transA">("mul");

  const quadResult = useMemo(
    () => solveQuadratic(Number(qa), Number(qb), Number(qc)),
    [qa, qb, qc]
  );

  const detA = useMemo(() => determinant(matA), [matA]);
  const detB = useMemo(() => determinant(matB), [matB]);

  const matrixOutput = useMemo(() => {
    if (op === "add") {
      return matA.map((row, r) => row.map((v, c) => Number((v + matB[r][c]).toFixed(4))));
    }
    if (op === "sub") {
      return matA.map((row, r) => row.map((v, c) => Number((v - matB[r][c]).toFixed(4))));
    }
    if (op === "mul") {
      return multiplyMatrices(matA, matB);
    }
    if (op === "transA") {
      return transposeMatrix(matA);
    }
    return invertMatrix(matA);
  }, [matA, matB, op]);

  function handleSizeChange(nextSize: 2 | 3) {
    setSize(nextSize);
    setMatA((prev) => createGrid(nextSize, prev));
    setMatB((prev) => createGrid(nextSize, prev));
  }

  function updateCell(
    which: "A" | "B",
    r: number,
    c: number,
    val: string
  ) {
    const num = Number(val);
    const safe = Number.isFinite(num) ? num : 0;
    const setter = which === "A" ? setMatA : setMatB;
    setter((prev) =>
      prev.map((row, ri) =>
        ri === r ? row.map((cell, ci) => (ci === c ? safe : cell)) : row
      )
    );
  }

  return (
    <div className="space-y-6">
      <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900">
        {(
          [
            { id: "matrix", label: "Matrix Calculator (2×2 / 3×3)" },
            { id: "quadratic", label: "Quadratic Equation Solver" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === t.id
                ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50"
                : "text-zinc-600 dark:text-zinc-400"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "matrix" ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="inline-flex gap-1.5">
              {([2, 3] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => handleSizeChange(sz)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                    size === sz
                      ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                      : "border-zinc-200 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {sz}×{sz} Matrix
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "mul", label: "A × B" },
                  { id: "add", label: "A + B" },
                  { id: "sub", label: "A − B" },
                  { id: "invA", label: "Inverse(A)" },
                  { id: "transA", label: "Transpose(A)" },
                ] as const
              ).map((action) => (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => setOp(action.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    op === action.id
                      ? "bg-blue-600 text-white"
                      : "border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                  }`}
                >
                  {action.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {(
              [
                { label: `Matrix A (det = ${Number(detA.toFixed(4))})`, which: "A" as const, data: matA },
                { label: `Matrix B (det = ${Number(detB.toFixed(4))})`, which: "B" as const, data: matB },
              ]
            ).map((m) => (
              <div
                key={m.which}
                className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                  {m.label}
                </div>
                <div className="space-y-2">
                  {m.data.map((row, r) => (
                    <div
                      key={r}
                      className="grid gap-2"
                      style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
                    >
                      {row.map((cell, c) => (
                        <input
                          key={`${r}-${c}`}
                          type="number"
                          step="any"
                          value={cell}
                          onChange={(e) => updateCell(m.which, r, c, e.target.value)}
                          className="h-10 rounded-lg border border-zinc-200 bg-zinc-50 px-2 text-center font-mono text-sm font-bold dark:border-zinc-700 dark:bg-zinc-900"
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Matrix Output */}
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5 dark:border-zinc-800 dark:bg-zinc-950/60">
            <div className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-500">
              Computed Result Matrix
            </div>
            {matrixOutput === null ? (
              <div className="text-sm font-medium text-rose-600 dark:text-rose-400">
                Matrix A is singular (determinant = 0) and does not have an inverse.
              </div>
            ) : (
              <div
                className="grid max-w-md gap-2"
                style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
              >
                {matrixOutput.flatMap((row, r) =>
                  row.map((val, c) => (
                    <div
                      key={`out-${r}-${c}`}
                      className="rounded-xl border border-zinc-200 bg-white py-3 text-center font-mono text-sm font-bold text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
                    >
                      {val}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div>
            <h2 className="text-base font-bold text-zinc-950 dark:text-zinc-50">
              Quadratic Formula Solver: ax² + bx + c = 0
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Calculates exact discriminant (Δ = b² − 4ac), vertex, and real or complex roots.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "a (x² coeff)", value: qa, set: setQa },
              { label: "b (x coeff)", value: qb, set: setQb },
              { label: "c (constant)", value: qc, set: setQc },
            ].map((coef) => (
              <div key={coef.label}>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  {coef.label}
                </label>
                <input
                  type="number"
                  step="any"
                  value={coef.value}
                  onChange={(e) => coef.set(e.target.value)}
                  className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-sm font-bold dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>
            ))}
          </div>

          {!quadResult.valid ? (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
              {quadResult.error}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/50">
                <div className="text-xs text-zinc-500">Roots (x₁, x₂)</div>
                <div className="mt-1 font-mono text-base font-bold text-zinc-950 dark:text-zinc-50">
                  {quadResult.rootsText.join(" , ")}
                </div>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/50">
                <div className="text-xs text-zinc-500">Discriminant (Δ)</div>
                <div className="mt-1 font-mono text-base font-bold text-zinc-950 dark:text-zinc-50">
                  {Number(quadResult.discriminant.toFixed(4))} ({quadResult.kind})
                </div>
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/50">
                <div className="text-xs text-zinc-500">Parabola Vertex</div>
                <div className="mt-1 font-mono text-base font-bold text-zinc-950 dark:text-zinc-50">
                  ({Number(quadResult.vertexX.toFixed(3))}, {Number(quadResult.vertexY.toFixed(3))})
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

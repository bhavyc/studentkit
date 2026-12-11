export type DiffOpType = "equal" | "insert" | "delete";

export interface DiffSegment {
  type: DiffOpType;
  value: string;
}

export interface LineDiffRow {
  type: "equal" | "replace" | "insert" | "delete";
  oldLineNumber: number | null;
  newLineNumber: number | null;
  oldText: string | null;
  newText: string | null;
  oldSegments?: DiffSegment[];
  newSegments?: DiffSegment[];
}

export interface DiffOptions {
  ignoreCase?: boolean;
  ignoreWhitespace?: boolean;
}

export interface DiffSummary {
  rows: LineDiffRow[];
  addedLines: number;
  removedLines: number;
  modifiedRows: number;
  unchangedLines: number;
  addedWords: number;
  removedWords: number;
  similarityPercent: number;
  isIdentical: boolean;
}

function normalizeLine(line: string, options: DiffOptions): string {
  let result = line.replace(/\r$/, "");
  if (options.ignoreWhitespace) {
    result = result.trim().replace(/\s+/g, " ");
  }
  if (options.ignoreCase) {
    result = result.toLowerCase();
  }
  return result;
}

interface RawOp {
  type: DiffOpType;
  oldIndex: number | null;
  newIndex: number | null;
}

/**
 * Computes line-level diff operations using prefix/suffix trimming and Myers O(ND) algorithm,
 * with a linear greedy fallback if the edit distance grows very large.
 */
function diffSequences(oldNorm: string[], newNorm: string[]): RawOp[] {
  const n = oldNorm.length;
  const m = newNorm.length;

  let prefix = 0;
  while (prefix < n && prefix < m && oldNorm[prefix] === newNorm[prefix]) {
    prefix++;
  }

  let suffix = 0;
  while (
    suffix < n - prefix &&
    suffix < m - prefix &&
    oldNorm[n - 1 - suffix] === newNorm[m - 1 - suffix]
  ) {
    suffix++;
  }

  const ops: RawOp[] = [];
  for (let i = 0; i < prefix; i++) {
    ops.push({ type: "equal", oldIndex: i, newIndex: i });
  }

  const midOldLen = n - prefix - suffix;
  const midNewLen = m - prefix - suffix;

  if (midOldLen === 0 && midNewLen === 0) {
    // Everything matched
  } else if (midOldLen === 0) {
    for (let j = 0; j < midNewLen; j++) {
      ops.push({ type: "insert", oldIndex: null, newIndex: prefix + j });
    }
  } else if (midNewLen === 0) {
    for (let i = 0; i < midOldLen; i++) {
      ops.push({ type: "delete", oldIndex: prefix + i, newIndex: null });
    }
  } else {
    const midOps = myersDiff(
      oldNorm.slice(prefix, n - suffix),
      newNorm.slice(prefix, m - suffix)
    );
    for (const op of midOps) {
      ops.push({
        type: op.type,
        oldIndex: op.oldIndex !== null ? prefix + op.oldIndex : null,
        newIndex: op.newIndex !== null ? prefix + op.newIndex : null,
      });
    }
  }

  for (let s = 0; s < suffix; s++) {
    ops.push({
      type: "equal",
      oldIndex: n - suffix + s,
      newIndex: m - suffix + s,
    });
  }

  return ops;
}

function myersDiff(a: string[], b: string[]): RawOp[] {
  const n = a.length;
  const m = b.length;
  const maxD = Math.min(n + m, 2500);
  const offset = maxD;
  const trace: Int32Array[] = [];
  const v = new Int32Array(2 * maxD + 1);
  v.fill(-1);
  v[offset + 1] = 0;

  let foundD = -1;

  outer: for (let d = 0; d <= maxD; d++) {
    trace.push(new Int32Array(v));
    for (let k = -d; k <= d; k += 2) {
      const kIdx = offset + k;
      let x: number;
      if (k === -d || (k !== d && v[kIdx - 1] < v[kIdx + 1])) {
        x = v[kIdx + 1];
      } else {
        x = v[kIdx - 1] + 1;
      }
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x++;
        y++;
      }
      v[kIdx] = x;
      if (x >= n && y >= m) {
        foundD = d;
        break outer;
      }
    }
  }

  if (foundD === -1) {
    // Fallback for extremely large diffs (>2500 edit distance) so browser stays responsive
    return greedyFallbackDiff(a, b);
  }

  const revOps: RawOp[] = [];
  let x = n;
  let y = m;

  for (let d = foundD; d > 0; d--) {
    const prevV = trace[d];
    const k = x - y;
    const kIdx = offset + k;

    let prevK: number;
    if (k === -d || (k !== d && prevV[kIdx - 1] < prevV[kIdx + 1])) {
      prevK = k + 1;
    } else {
      prevK = k - 1;
    }

    const prevX = prevV[offset + prevK];
    const prevY = prevX - prevK;

    while (x > prevX && y > prevY) {
      x--;
      y--;
      revOps.push({ type: "equal", oldIndex: x, newIndex: y });
    }

    if (x === prevX) {
      y--;
      revOps.push({ type: "insert", oldIndex: null, newIndex: y });
    } else {
      x--;
      revOps.push({ type: "delete", oldIndex: x, newIndex: null });
    }
  }

  while (x > 0 && y > 0) {
    x--;
    y--;
    revOps.push({ type: "equal", oldIndex: x, newIndex: y });
  }

  revOps.reverse();
  return revOps;
}

function greedyFallbackDiff(a: string[], b: string[]): RawOp[] {
  const bPositions = new Map<string, number[]>();
  for (let j = 0; j < b.length; j++) {
    const list = bPositions.get(b[j]);
    if (list) {
      list.push(j);
    } else {
      bPositions.set(b[j], [j]);
    }
  }

  const ops: RawOp[] = [];
  let jCursor = 0;

  for (let i = 0; i < a.length; i++) {
    const matches = bPositions.get(a[i]);
    const matchJ = matches?.find((idx) => idx >= jCursor && idx - jCursor <= 60);
    if (matchJ !== undefined) {
      while (jCursor < matchJ) {
        ops.push({ type: "insert", oldIndex: null, newIndex: jCursor });
        jCursor++;
      }
      ops.push({ type: "equal", oldIndex: i, newIndex: jCursor });
      jCursor++;
    } else {
      ops.push({ type: "delete", oldIndex: i, newIndex: null });
    }
  }

  while (jCursor < b.length) {
    ops.push({ type: "insert", oldIndex: null, newIndex: jCursor });
    jCursor++;
  }

  return ops;
}

function tokenizeInline(text: string): string[] {
  return text.match(/\S+|\s+/g) ?? [];
}

/**
 * Computes word-and-whitespace inline diff segments between two single-line or short strings.
 */
export function computeInlineDiff(
  oldText: string,
  newText: string,
  options: DiffOptions = {}
): { oldSegments: DiffSegment[]; newSegments: DiffSegment[] } {
  const oldTokens = tokenizeInline(oldText);
  const newTokens = tokenizeInline(newText);

  const normToken = (token: string): string => {
    let val = token;
    if (options.ignoreWhitespace && /^\s+$/.test(val)) {
      val = " ";
    }
    if (options.ignoreCase) {
      val = val.toLowerCase();
    }
    return val;
  };

  const oldNorm = oldTokens.map(normToken);
  const newNorm = newTokens.map(normToken);
  const ops = diffSequences(oldNorm, newNorm);

  const oldSegments: DiffSegment[] = [];
  const newSegments: DiffSegment[] = [];

  const pushSeg = (arr: DiffSegment[], type: DiffOpType, value: string) => {
    const last = arr[arr.length - 1];
    if (last && last.type === type) {
      last.value += value;
    } else {
      arr.push({ type, value });
    }
  };

  for (const op of ops) {
    if (op.type === "equal" && op.oldIndex !== null && op.newIndex !== null) {
      pushSeg(oldSegments, "equal", oldTokens[op.oldIndex]);
      pushSeg(newSegments, "equal", newTokens[op.newIndex]);
    } else if (op.type === "delete" && op.oldIndex !== null) {
      pushSeg(oldSegments, "delete", oldTokens[op.oldIndex]);
    } else if (op.type === "insert" && op.newIndex !== null) {
      pushSeg(newSegments, "insert", newTokens[op.newIndex]);
    }
  }

  return { oldSegments, newSegments };
}

/**
 * Computes a complete aligned line diff + inline word diff summary between two texts.
 */
export function computeTextDiff(
  original: string,
  modified: string,
  options: DiffOptions = {}
): DiffSummary {
  const normalizedOriginalInput = original.replace(/\r\n/g, "\n");
  const normalizedModifiedInput = modified.replace(/\r\n/g, "\n");

  const oldLines =
    normalizedOriginalInput === "" ? [] : normalizedOriginalInput.split("\n");
  const newLines =
    normalizedModifiedInput === "" ? [] : normalizedModifiedInput.split("\n");

  const oldNorm = oldLines.map((line) => normalizeLine(line, options));
  const newNorm = newLines.map((line) => normalizeLine(line, options));

  const rawOps = diffSequences(oldNorm, newNorm);

  const rows: LineDiffRow[] = [];
  let addedLines = 0;
  let removedLines = 0;
  let modifiedRows = 0;
  let unchangedLines = 0;
  let addedWords = 0;
  let removedWords = 0;

  let idx = 0;
  while (idx < rawOps.length) {
    const current = rawOps[idx];
    if (current.type === "equal") {
      unchangedLines++;
      rows.push({
        type: "equal",
        oldLineNumber: (current.oldIndex ?? 0) + 1,
        newLineNumber: (current.newIndex ?? 0) + 1,
        oldText: oldLines[current.oldIndex ?? 0],
        newText: newLines[current.newIndex ?? 0],
      });
      idx++;
      continue;
    }

    // Group contiguous deletes followed by contiguous inserts so modified lines pair up cleanly
    const deletes: number[] = [];
    const inserts: number[] = [];

    while (idx < rawOps.length && rawOps[idx].type === "delete") {
      if (rawOps[idx].oldIndex !== null) deletes.push(rawOps[idx].oldIndex!);
      idx++;
    }
    while (idx < rawOps.length && rawOps[idx].type === "insert") {
      if (rawOps[idx].newIndex !== null) inserts.push(rawOps[idx].newIndex!);
      idx++;
    }

    const pairCount = Math.max(deletes.length, inserts.length);
    for (let p = 0; p < pairCount; p++) {
      const oldIdx = p < deletes.length ? deletes[p] : null;
      const newIdx = p < inserts.length ? inserts[p] : null;

      if (oldIdx !== null && newIdx !== null) {
        const oldText = oldLines[oldIdx];
        const newText = newLines[newIdx];
        const inline = computeInlineDiff(oldText, newText, options);

        removedLines++;
        addedLines++;
        modifiedRows++;

        for (const seg of inline.oldSegments) {
          if (seg.type === "delete") {
            const words = seg.value.trim().split(/\s+/).filter(Boolean);
            removedWords += words.length;
          }
        }
        for (const seg of inline.newSegments) {
          if (seg.type === "insert") {
            const words = seg.value.trim().split(/\s+/).filter(Boolean);
            addedWords += words.length;
          }
        }

        rows.push({
          type: "replace",
          oldLineNumber: oldIdx + 1,
          newLineNumber: newIdx + 1,
          oldText,
          newText,
          oldSegments: inline.oldSegments,
          newSegments: inline.newSegments,
        });
      } else if (oldIdx !== null) {
        const oldText = oldLines[oldIdx];
        removedLines++;
        removedWords += oldText.trim() ? oldText.trim().split(/\s+/).length : 0;
        rows.push({
          type: "delete",
          oldLineNumber: oldIdx + 1,
          newLineNumber: null,
          oldText,
          newText: null,
        });
      } else if (newIdx !== null) {
        const newText = newLines[newIdx];
        addedLines++;
        addedWords += newText.trim() ? newText.trim().split(/\s+/).length : 0;
        rows.push({
          type: "insert",
          oldLineNumber: null,
          newLineNumber: newIdx + 1,
          oldText: null,
          newText,
        });
      }
    }
  }

  const totalComparable = oldLines.length + newLines.length;
  const similarityPercent =
    totalComparable === 0
      ? 100
      : Math.round(((2 * unchangedLines) / totalComparable) * 100);

  const isIdentical = addedLines === 0 && removedLines === 0;

  return {
    rows,
    addedLines,
    removedLines,
    modifiedRows,
    unchangedLines,
    addedWords,
    removedWords,
    similarityPercent,
    isIdentical,
  };
}

/**
 * Formats line diff rows into a standard unified diff / patch string.
 */
export function buildUnifiedPatch(
  rows: LineDiffRow[],
  originalLabel = "original.txt",
  modifiedLabel = "modified.txt"
): string {
  const hasChanges = rows.some((r) => r.type !== "equal");
  if (!hasChanges) {
    return `--- ${originalLabel}\n+++ ${modifiedLabel}\n# No differences found.\n`;
  }

  const lines: string[] = [`--- ${originalLabel}`, `+++ ${modifiedLabel}`];
  const oldCount = rows.filter((r) => r.oldText !== null).length;
  const newCount = rows.filter((r) => r.newText !== null).length;
  lines.push(`@@ -1,${oldCount} +1,${newCount} @@`);

  for (const row of rows) {
    if (row.type === "equal") {
      lines.push(` ${row.oldText ?? ""}`);
    } else if (row.type === "delete") {
      lines.push(`-${row.oldText ?? ""}`);
    } else if (row.type === "insert") {
      lines.push(`+${row.newText ?? ""}`);
    } else if (row.type === "replace") {
      lines.push(`-${row.oldText ?? ""}`);
      lines.push(`+${row.newText ?? ""}`);
    }
  }

  return lines.join("\n") + "\n";
}

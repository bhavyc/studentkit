export interface StatsSummary {
  count: number;
  sum: number;
  mean: number;
  median: number;
  modes: number[];
  min: number;
  max: number;
  range: number;
  popVariance: number;
  sampleVariance: number;
  popStdDev: number;
  sampleStdDev: number;
  q1: number;
  q3: number;
  iqr: number;
  sorted: number[];
  bins: Array<{ label: string; count: number }>;
}

export function parseNumberList(raw: string): number[] {
  return raw
    .split(/[\s,;|\n\t]+/)
    .map((token) => token.trim())
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n));
}

function medianOfSorted(arr: number[]): number {
  if (arr.length === 0) return 0;
  const mid = Math.floor(arr.length / 2);
  if (arr.length % 2 === 1) return arr[mid];
  return (arr[mid - 1] + arr[mid]) / 2;
}

export function computeStatistics(nums: number[]): StatsSummary | null {
  if (nums.length === 0) return null;
  const sorted = [...nums].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = sum / count;
  const median = medianOfSorted(sorted);
  const min = sorted[0];
  const max = sorted[count - 1];
  const range = max - min;

  const freq = new Map<number, number>();
  let maxFreq = 0;
  for (const n of sorted) {
    const f = (freq.get(n) ?? 0) + 1;
    freq.set(n, f);
    if (f > maxFreq) maxFreq = f;
  }
  const modes =
    maxFreq > 1
      ? Array.from(freq.entries())
          .filter(([, f]) => f === maxFreq)
          .map(([v]) => v)
      : [];

  const sqDiffSum = sorted.reduce((acc, v) => acc + (v - mean) * (v - mean), 0);
  const popVariance = sqDiffSum / count;
  const sampleVariance = count > 1 ? sqDiffSum / (count - 1) : 0;
  const popStdDev = Math.sqrt(popVariance);
  const sampleStdDev = Math.sqrt(sampleVariance);

  const mid = Math.floor(count / 2);
  const lowerHalf = sorted.slice(0, mid);
  const upperHalf = count % 2 === 0 ? sorted.slice(mid) : sorted.slice(mid + 1);
  const q1 = count >= 2 ? medianOfSorted(lowerHalf) : sorted[0];
  const q3 = count >= 2 ? medianOfSorted(upperHalf) : sorted[0];
  const iqr = q3 - q1;

  // Build 6 histogram bins cleanly
  const binCount = Math.min(6, Math.max(1, count));
  const bins: Array<{ label: string; count: number }> = [];
  if (range === 0) {
    bins.push({ label: String(min), count });
  } else {
    const step = range / binCount;
    for (let b = 0; b < binCount; b++) {
      const lo = min + b * step;
      const hi = b === binCount - 1 ? max : min + (b + 1) * step;
      const c = sorted.filter((v) =>
        b === binCount - 1 ? v >= lo && v <= hi : v >= lo && v < hi
      ).length;
      bins.push({
        label: `${Number(lo.toFixed(1))}–${Number(hi.toFixed(1))}`,
        count: c,
      });
    }
  }

  return {
    count,
    sum,
    mean,
    median,
    modes,
    min,
    max,
    range,
    popVariance,
    sampleVariance,
    popStdDev,
    sampleStdDev,
    q1,
    q3,
    iqr,
    sorted,
    bins,
  };
}

export interface QuadraticSolution {
  valid: boolean;
  error: string | null;
  discriminant: number;
  kind: "two-real" | "one-real" | "complex";
  rootsText: string[];
  vertexX: number;
  vertexY: number;
}

export function solveQuadratic(a: number, b: number, c: number): QuadraticSolution {
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c) || a === 0) {
    return {
      valid: false,
      error: "Coefficient a must be a non-zero number for a quadratic equation.",
      discriminant: 0,
      kind: "one-real",
      rootsText: [],
      vertexX: 0,
      vertexY: 0,
    };
  }

  const d = b * b - 4 * a * c;
  const vertexX = -b / (2 * a);
  const vertexY = a * vertexX * vertexX + b * vertexX + c;

  if (d > 1e-10) {
    const sqrtD = Math.sqrt(d);
    const r1 = (-b + sqrtD) / (2 * a);
    const r2 = (-b - sqrtD) / (2 * a);
    return {
      valid: true,
      error: null,
      discriminant: d,
      kind: "two-real",
      rootsText: [Number(r1.toFixed(6)).toString(), Number(r2.toFixed(6)).toString()],
      vertexX,
      vertexY,
    };
  }

  if (Math.abs(d) <= 1e-10) {
    const r = -b / (2 * a);
    return {
      valid: true,
      error: null,
      discriminant: 0,
      kind: "one-real",
      rootsText: [Number(r.toFixed(6)).toString()],
      vertexX,
      vertexY,
    };
  }

  const realPart = Number((-b / (2 * a)).toFixed(4));
  const imagPart = Number((Math.sqrt(-d) / Math.abs(2 * a)).toFixed(4));
  return {
    valid: true,
    error: null,
    discriminant: d,
    kind: "complex",
    rootsText: [`${realPart} + ${imagPart}i`, `${realPart} - ${imagPart}i`],
    vertexX,
    vertexY,
  };
}

export type Matrix = number[][];

export function determinant(m: Matrix): number {
  const n = m.length;
  if (n === 1) return m[0][0];
  if (n === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
  if (n === 3) {
    return (
      m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
      m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
      m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    );
  }
  return 0;
}

export function transposeMatrix(m: Matrix): Matrix {
  return m[0].map((_, c) => m.map((row) => row[c]));
}

export function multiplyMatrices(a: Matrix, b: Matrix): Matrix {
  const rows = a.length;
  const cols = b[0].length;
  const inner = b.length;
  return Array.from({ length: rows }, (_, i) =>
    Array.from({ length: cols }, (_, j) => {
      let sum = 0;
      for (let k = 0; k < inner; k++) sum += a[i][k] * b[k][j];
      return Number(sum.toFixed(6));
    })
  );
}

export function invertMatrix(m: Matrix): Matrix | null {
  const n = m.length;
  const det = determinant(m);
  if (Math.abs(det) < 1e-10) return null;

  if (n === 2) {
    return [
      [Number((m[1][1] / det).toFixed(4)), Number((-m[0][1] / det).toFixed(4))],
      [Number((-m[1][0] / det).toFixed(4)), Number((m[0][0] / det).toFixed(4))],
    ];
  }

  if (n === 3) {
    const cofactors: Matrix = Array.from({ length: 3 }, (_, r) =>
      Array.from({ length: 3 }, (_, c) => {
        const sub = m
          .filter((_, ri) => ri !== r)
          .map((row) => row.filter((_, ci) => ci !== c));
        const minor = sub[0][0] * sub[1][1] - sub[0][1] * sub[1][0];
        const sign = (r + c) % 2 === 0 ? 1 : -1;
        return (sign * minor) / det;
      })
    );
    return transposeMatrix(cofactors).map((row) =>
      row.map((v) => Number(v.toFixed(4)))
    );
  }

  return null;
}

export interface EmiYearRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
}

export interface EmiSummary {
  monthlyEmi: number;
  totalPayment: number;
  totalInterest: number;
  schedule: EmiYearRow[];
}

export function calculateLoanEmi(
  principal: number,
  annualRatePct: number,
  months: number
): EmiSummary {
  if (principal <= 0 || months <= 0) {
    return { monthlyEmi: 0, totalPayment: 0, totalInterest: 0, schedule: [] };
  }

  const r = Math.max(0, annualRatePct) / 12 / 100;
  const monthlyEmi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);

  let balance = principal;
  const schedule: EmiYearRow[] = [];
  let yearPrincipal = 0;
  let yearInterest = 0;

  for (let m = 1; m <= months; m++) {
    const interest = balance * r;
    const principalComp = Math.min(balance, monthlyEmi - interest);
    balance = Math.max(0, balance - principalComp);
    yearInterest += interest;
    yearPrincipal += principalComp;

    if (m % 12 === 0 || m === months) {
      schedule.push({
        year: Math.ceil(m / 12),
        principalPaid: yearPrincipal,
        interestPaid: yearInterest,
        endingBalance: balance,
      });
      yearPrincipal = 0;
      yearInterest = 0;
    }
  }

  const totalPayment = monthlyEmi * months;
  const totalInterest = Math.max(0, totalPayment - principal);
  return { monthlyEmi, totalPayment, totalInterest, schedule };
}

export interface CompoundYearRow {
  year: number;
  invested: number;
  interestEarned: number;
  balance: number;
}

export interface CompoundSummary {
  finalAmount: number;
  totalInvested: number;
  totalGain: number;
  schedule: CompoundYearRow[];
}

export function calculateCompoundGrowth(
  initialPrincipal: number,
  monthlyContribution: number,
  annualRatePct: number,
  years: number,
  compoundsPerYear = 12
): CompoundSummary {
  const safePrincipal = Math.max(0, initialPrincipal);
  const safeMonthly = Math.max(0, monthlyContribution);
  const safeYears = Math.max(1, Math.min(50, Math.round(years)));
  const rAnnual = Math.max(0, annualRatePct) / 100;

  // Simulate month-by-month with effective monthly rate matching compounding frequency
  const monthlyEffective =
    rAnnual === 0
      ? 0
      : Math.pow(1 + rAnnual / compoundsPerYear, compoundsPerYear / 12) - 1;

  let balance = safePrincipal;
  let invested = safePrincipal;
  const schedule: CompoundYearRow[] = [];

  for (let y = 1; y <= safeYears; y++) {
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + monthlyEffective) + safeMonthly;
      invested += safeMonthly;
    }
    schedule.push({
      year: y,
      invested,
      interestEarned: Math.max(0, balance - invested),
      balance,
    });
  }

  return {
    finalAmount: balance,
    totalInvested: invested,
    totalGain: Math.max(0, balance - invested),
    schedule,
  };
}

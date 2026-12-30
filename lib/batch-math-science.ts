export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  const x = Math.abs(Math.round(a));
  const y = Math.abs(Math.round(b));
  if (x === 0 || y === 0) return 0;
  return (x / gcd(x, y)) * y;
}

export function simplifyFraction(num: number, den: number): { num: number; den: number } {
  if (den === 0) return { num: 0, den: 1 };
  const sign = den < 0 ? -1 : 1;
  const g = gcd(num, den);
  return { num: (num / g) * sign, den: Math.abs(den / g) };
}

export function primeFactorize(n: number): number[] {
  const target = Math.floor(Math.abs(n));
  if (target < 2 || target > 1e12) return [];
  const factors: number[] = [];
  let rem = target;
  while (rem % 2 === 0) {
    factors.push(2);
    rem /= 2;
  }
  for (let d = 3; d * d <= rem; d += 2) {
    while (rem % d === 0) {
      factors.push(d);
      rem /= d;
    }
  }
  if (rem > 1) factors.push(rem);
  return factors;
}

export function factorialBig(n: number): bigint {
  const k = Math.max(0, Math.min(170, Math.floor(n)));
  let acc = BigInt(1);
  for (let i = 2; i <= k; i++) acc *= BigInt(i);
  return acc;
}

export function nPrBig(n: number, r: number): bigint {
  if (r < 0 || r > n || n < 0 || n > 170) return BigInt(0);
  let acc = BigInt(1);
  for (let i = n; i > n - r; i--) acc *= BigInt(i);
  return acc;
}

export function nCrBig(n: number, r: number): bigint {
  if (r < 0 || r > n || n < 0 || n > 170) return BigInt(0);
  const k = Math.min(r, n - r);
  let acc = BigInt(1);
  for (let i = 1; i <= k; i++) {
    acc = (acc * BigInt(n - k + i)) / BigInt(i);
  }
  return acc;
}

export function toScientificNotation(raw: string): {
  valid: boolean;
  mantissa: number;
  exponent: number;
  formatted: string;
  eNotation: string;
  sigFigs: number;
} {
  const trimmed = raw.trim();
  const num = Number(trimmed);
  if (!trimmed || !Number.isFinite(num)) {
    return { valid: false, mantissa: 0, exponent: 0, formatted: "", eNotation: "", sigFigs: 0 };
  }
  if (num === 0) {
    return { valid: true, mantissa: 0, exponent: 0, formatted: "0 × 10^0", eNotation: "0e+0", sigFigs: 1 };
  }
  const exp = Math.floor(Math.log10(Math.abs(num)));
  const mant = Number((num / Math.pow(10, exp)).toPrecision(10));
  const cleanMant = trimmed.replace(/^-/, "").split(/[eE]/)[0].replace(".", "").replace(/^0+/, "");
  const sigFigs = cleanMant.length || 1;
  return {
    valid: true,
    mantissa: mant,
    exponent: exp,
    formatted: `${mant} × 10^${exp}`,
    eNotation: `${mant}e${exp >= 0 ? "+" : ""}${exp}`,
    sigFigs,
  };
}

export function calculateAgeDetails(birthStr: string, refStr: string): {
  valid: boolean;
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalHours: number;
  weekdayBorn: string;
  daysToNextBirthday: number;
} | null {
  const birth = new Date(`${birthStr}T00:00:00`);
  const ref = new Date(`${refStr}T00:00:00`);
  if (Number.isNaN(birth.getTime()) || Number.isNaN(ref.getTime()) || birth > ref) {
    return null;
  }

  let years = ref.getFullYear() - birth.getFullYear();
  let months = ref.getMonth() - birth.getMonth();
  let days = ref.getDate() - birth.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthDays = new Date(ref.getFullYear(), ref.getMonth(), 0).getDate();
    days += prevMonthDays;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.round((ref.getTime() - birth.getTime()) / 86400000);
  const weekdayBorn = birth.toLocaleDateString("en-US", { weekday: "long" });

  let nextBday = new Date(ref.getFullYear(), birth.getMonth(), birth.getDate());
  if (nextBday < ref) {
    nextBday = new Date(ref.getFullYear() + 1, birth.getMonth(), birth.getDate());
  }
  const daysToNextBirthday = Math.round((nextBday.getTime() - ref.getTime()) / 86400000);

  return {
    valid: true,
    years,
    months,
    days,
    totalDays,
    totalHours: totalDays * 24,
    weekdayBorn,
    daysToNextBirthday,
  };
}

export function calculateDateDiff(startStr: string, endStr: string): {
  totalDays: number;
  weeks: number;
  remDays: number;
  businessDays: number;
  weekendDays: number;
} | null {
  const d1 = new Date(`${startStr}T00:00:00`);
  const d2 = new Date(`${endStr}T00:00:00`);
  if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return null;

  const start = d1 <= d2 ? d1 : d2;
  const end = d1 <= d2 ? d2 : d1;
  const totalDays = Math.round((end.getTime() - start.getTime()) / 86400000);

  let businessDays = 0;
  let weekendDays = 0;
  const cur = new Date(start.getTime());
  // Cap weekday loop cleanly at 250 years
  const limit = Math.min(totalDays, 92000);
  for (let i = 0; i <= limit; i++) {
    const day = cur.getDay();
    if (day === 0 || day === 6) weekendDays++;
    else businessDays++;
    cur.setDate(cur.getDate() + 1);
  }

  return {
    totalDays,
    weeks: Math.floor(totalDays / 7),
    remDays: totalDays % 7,
    businessDays,
    weekendDays,
  };
}

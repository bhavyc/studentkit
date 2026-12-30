"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import {
  calculateAgeDetails,
  calculateDateDiff,
  gcd,
  lcm,
  nCrBig,
  nPrBig,
  factorialBig,
  primeFactorize,
  simplifyFraction,
  toScientificNotation,
} from "@/lib/batch-math-science";

const f2 = (n: number) => (Number.isFinite(n) ? Number(n.toFixed(4)).toString() : "—");

function NumField({
  label,
  value,
  onChange,
  step = "any",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  step?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
        {label}
      </label>
      <input
        type="number"
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-sm font-bold dark:border-zinc-700 dark:bg-zinc-900"
      />
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
      <div className="min-w-0">
        <div className="text-[11px] font-medium text-zinc-500">{label}</div>
        <div className="mt-0.5 truncate font-mono text-base font-bold text-zinc-950 dark:text-zinc-50">
          {value}
        </div>
      </div>
      <CopyButton text={value} label="Copy" />
    </div>
  );
}

export function MathPhysicsCalculatorTool({ slug }: { slug: string }) {
  switch (slug) {
    case "scientific-notation-converter":
      return <ScientificNotationPanel />;
    case "fraction-calculator":
      return <FractionPanel />;
    case "ratio-proportion-calculator":
      return <RatioPanel />;
    case "prime-factorization-lcm-gcd":
      return <PrimeLcmGcdPanel />;
    case "circle-sphere-calculator":
      return <CircleSpherePanel />;
    case "triangle-pythagoras-calculator":
      return <PythagorasPanel />;
    case "cylinder-cone-volume-calculator":
      return <Volume3DPanel />;
    case "slope-distance-midpoint-calculator":
      return <CoordGeoPanel />;
    case "ohms-law-circuit-calculator":
      return <OhmsLawPanel />;
    case "kinematics-motion-calculator":
      return <KinematicsPanel />;
    case "molarity-dilution-calculator":
      return <MolarityPanel />;
    case "permutation-combination-calculator":
      return <PermCombPanel />;
    case "probability-odds-calculator":
      return <ProbabilityPanel />;
    case "bmi-bmr-health-calculator":
      return <BmiBmrPanel />;
    case "discount-sale-price-calculator":
      return <DiscountPanel />;
    case "gst-vat-tax-calculator":
      return <GstTaxPanel />;
    case "tip-bill-splitter":
      return <TipSplitterPanel />;
    case "profit-margin-markup-calculator":
      return <MarginMarkupPanel />;
    case "simple-interest-calculator":
      return <SimpleInterestPanel />;
    case "age-birthday-calculator":
      return <AgePanel />;
    case "date-difference-calculator":
      return <DateDiffPanel />;
    case "reading-time-wpm-calculator":
      return <ReadingWpmPanel />;
    case "grade-needed-final-exam":
      return <FinalGradePanel />;
    case "weighted-average-calculator":
      return <WeightedAvgPanel />;
    default:
      return null;
  }
}

function ScientificNotationPanel() {
  const [raw, setRaw] = useState("299792458");
  const res = useMemo(() => toScientificNotation(raw), [raw]);
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <label className="mb-1.5 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
          Standard Number or E-Notation (e.g. 0.00045 or 6.022e23)
        </label>
        <input
          type="text"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-base font-bold dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>
      {res.valid ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <MetricCard label="Scientific Notation" value={res.formatted} />
          <MetricCard label="Engineering / E-Notation" value={res.eNotation} />
          <MetricCard label="Standard Decimal" value={Number(raw).toLocaleString("fullwide", { useGrouping: false, maximumFractionDigits: 12 })} />
          <MetricCard label="Estimated Sig Figs" value={String(res.sigFigs)} />
        </div>
      ) : (
        <div className="text-xs text-rose-600">Enter a valid finite decimal or e-notation number.</div>
      )}
    </div>
  );
}

function FractionPanel() {
  const [n1, setN1] = useState("3");
  const [d1, setD1] = useState("4");
  const [op, setOp] = useState<"+" | "-" | "*" | "/">("+");
  const [n2, setN2] = useState("2");
  const [d2, setD2] = useState("5");

  const res = useMemo(() => {
    const a = Number(n1) || 0;
    const b = Number(d1) || 1;
    const c = Number(n2) || 0;
    const d = Number(d2) || 1;
    if (b === 0 || d === 0 || (op === "/" && c === 0)) return null;
    let num = 0;
    let den = 1;
    if (op === "+") {
      num = a * d + c * b;
      den = b * d;
    } else if (op === "-") {
      num = a * d - c * b;
      den = b * d;
    } else if (op === "*") {
      num = a * c;
      den = b * d;
    } else {
      num = a * d;
      den = b * c;
    }
    const simp = simplifyFraction(num, den);
    const dec = simp.num / simp.den;
    const whole = Math.trunc(dec);
    const rem = Math.abs(simp.num % simp.den);
    return { simp, dec, mixed: rem === 0 ? `${whole}` : whole !== 0 ? `${whole} ${rem}/${simp.den}` : `${simp.num}/${simp.den}` };
  }, [n1, d1, op, n2, d2]);

  return (
    <div className="space-y-5">
      <div className="grid items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-5 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="space-y-1.5">
          <NumField label="Num 1" value={n1} onChange={setN1} step="1" />
          <NumField label="Den 1" value={d1} onChange={setD1} step="1" />
        </div>
        <select
          value={op}
          onChange={(e) => setOp(e.target.value as "+" | "-" | "*" | "/")}
          className="h-11 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-center font-mono text-base font-bold dark:border-zinc-700 dark:bg-zinc-900"
        >
          <option value="+">+</option>
          <option value="-">−</option>
          <option value="*">×</option>
          <option value="/">÷</option>
        </select>
        <div className="space-y-1.5">
          <NumField label="Num 2" value={n2} onChange={setN2} step="1" />
          <NumField label="Den 2" value={d2} onChange={setD2} step="1" />
        </div>
        <div className="sm:col-span-2 grid gap-2.5">
          {res ? (
            <>
              <MetricCard label="Simplified Fraction" value={`${res.simp.num} / ${res.simp.den}`} />
              <MetricCard label="Mixed Number & Decimal" value={`${res.mixed} (${f2(res.dec)})`} />
            </>
          ) : (
            <div className="text-xs text-rose-600">Denominator cannot be zero.</div>
          )}
        </div>
      </div>
    </div>
  );
}

function RatioPanel() {
  const [a, setA] = useState("16");
  const [b, setB] = useState("9");
  const [c, setC] = useState("1920");
  const simp = useMemo(() => simplifyFraction(Number(a) || 0, Number(b) || 1), [a, b]);
  const d = useMemo(() => {
    const na = Number(a);
    const nb = Number(b);
    const nc = Number(c);
    if (!na) return null;
    return (nb * nc) / na;
  }, [a, b, c]);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label="Ratio A" value={a} onChange={setA} />
        <NumField label="Ratio B" value={b} onChange={setB} />
        <NumField label="Target C (solve A:B = C:D)" value={c} onChange={setC} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <MetricCard label="Simplified Ratio" value={`${simp.num} : ${simp.den}`} />
        <MetricCard label="Solved D" value={d !== null ? f2(d) : "—"} />
      </div>
    </div>
  );
}

function PrimeLcmGcdPanel() {
  const [singleN, setSingleN] = useState("360");
  const [listRaw, setListRaw] = useState("24, 36, 60");
  const factors = useMemo(() => primeFactorize(Number(singleN)), [singleN]);
  const listResult = useMemo(() => {
    const nums = listRaw
      .split(/[\s,;]+/)
      .map(Number)
      .filter((n) => Number.isInteger(n) && n > 0);
    if (nums.length < 2) return null;
    const g = nums.reduce((acc, v) => gcd(acc, v));
    const l = nums.reduce((acc, v) => lcm(acc, v));
    return { g, l };
  }, [listRaw]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label="Prime Factorization Input (2 – 10^12)" value={singleN} onChange={setSingleN} step="1" />
        <MetricCard
          label={factors.length === 1 ? "Prime Number!" : "Prime Factors"}
          value={factors.length > 0 ? factors.join(" × ") : "Enter integer >= 2"}
        />
      </div>
      <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
          Numbers for GCD &amp; LCM (comma separated)
        </label>
        <input
          type="text"
          value={listRaw}
          onChange={(e) => setListRaw(e.target.value)}
          className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 font-mono text-sm font-bold dark:border-zinc-700 dark:bg-zinc-900"
        />
        {listResult && (
          <div className="grid grid-cols-2 gap-3">
            <MetricCard label="GCD (HCF)" value={String(listResult.g)} />
            <MetricCard label="LCM" value={String(listResult.l)} />
          </div>
        )}
      </div>
    </div>
  );
}

function CircleSpherePanel() {
  const [radius, setRadius] = useState("7");
  const r = Math.max(0, Number(radius) || 0);
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label="Radius (r)" value={radius} onChange={setRadius} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <MetricCard label="Diameter (2r)" value={f2(2 * r)} />
        <MetricCard label="Circumference (2πr)" value={f2(2 * Math.PI * r)} />
        <MetricCard label="Circle Area (πr²)" value={f2(Math.PI * r * r)} />
        <MetricCard label="Sphere Surface Area (4πr²)" value={f2(4 * Math.PI * r * r)} />
        <MetricCard label="Sphere Volume (4/3 πr³)" value={f2((4 / 3) * Math.PI * r ** 3)} />
      </div>
    </div>
  );
}

function PythagorasPanel() {
  const [a, setA] = useState("3");
  const [b, setB] = useState("4");
  const va = Math.max(0, Number(a) || 0);
  const vb = Math.max(0, Number(b) || 0);
  const c = Math.hypot(va, vb);
  const angleA = c > 0 ? (Math.atan2(va, vb) * 180) / Math.PI : 0;
  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label="Leg a (Opposite)" value={a} onChange={setA} />
        <NumField label="Leg b (Adjacent)" value={b} onChange={setB} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Hypotenuse (c)" value={f2(c)} />
        <MetricCard label="Area (½ab)" value={f2(0.5 * va * vb)} />
        <MetricCard label="Perimeter (a+b+c)" value={f2(va + vb + c)} />
        <MetricCard label="Angles (α / β)" value={`${f2(angleA)}° / ${f2(90 - angleA)}°`} />
      </div>
    </div>
  );
}

function Volume3DPanel() {
  const [shape, setShape] = useState<"cylinder" | "cone" | "cuboid">("cylinder");
  const [r, setR] = useState("5");
  const [h, setH] = useState("10");
  const [w, setW] = useState("4");
  const vr = Math.max(0, Number(r) || 0);
  const vh = Math.max(0, Number(h) || 0);
  const vw = Math.max(0, Number(w) || 0);

  const calc = useMemo(() => {
    if (shape === "cylinder") {
      return {
        vol: Math.PI * vr * vr * vh,
        sa: 2 * Math.PI * vr * (vr + vh),
      };
    }
    if (shape === "cone") {
      const slant = Math.hypot(vr, vh);
      return {
        vol: (1 / 3) * Math.PI * vr * vr * vh,
        sa: Math.PI * vr * (vr + slant),
      };
    }
    return {
      vol: vr * vw * vh,
      sa: 2 * (vr * vw + vw * vh + vh * vr),
    };
  }, [shape, vr, vh, vw]);

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900">
        {(["cylinder", "cone", "cuboid"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setShape(s)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize ${
              shape === s ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50" : "text-zinc-600"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label={shape === "cuboid" ? "Length (l)" : "Radius (r)"} value={r} onChange={setR} />
        <NumField label="Height (h)" value={h} onChange={setH} />
        {shape === "cuboid" && <NumField label="Width (w)" value={w} onChange={setW} />}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <MetricCard label="Volume" value={f2(calc.vol)} />
        <MetricCard label="Total Surface Area" value={f2(calc.sa)} />
      </div>
    </div>
  );
}

function CoordGeoPanel() {
  const [x1, setX1] = useState("1");
  const [y1, setY1] = useState("2");
  const [x2, setX2] = useState("5");
  const [y2, setY2] = useState("10");

  const dx = (Number(x2) || 0) - (Number(x1) || 0);
  const dy = (Number(y2) || 0) - (Number(y1) || 0);
  const dist = Math.hypot(dx, dy);
  const slope = dx === 0 ? null : dy / dx;
  const mx = ((Number(x1) || 0) + (Number(x2) || 0)) / 2;
  const my = ((Number(y1) || 0) + (Number(y2) || 0)) / 2;
  const intercept = slope !== null ? (Number(y1) || 0) - slope * (Number(x1) || 0) : null;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label="x₁" value={x1} onChange={setX1} />
        <NumField label="y₁" value={y1} onChange={setY1} />
        <NumField label="x₂" value={x2} onChange={setX2} />
        <NumField label="y₂" value={y2} onChange={setY2} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Euclidean Distance" value={f2(dist)} />
        <MetricCard label="Midpoint (M)" value={`(${f2(mx)}, ${f2(my)})`} />
        <MetricCard label="Slope (m)" value={slope !== null ? f2(slope) : "Undefined"} />
        <MetricCard
          label="Line Equation"
          value={slope !== null && intercept !== null ? `y = ${f2(slope)}x + ${f2(intercept)}` : `x = ${x1}`}
        />
      </div>
    </div>
  );
}

function OhmsLawPanel() {
  const [pair, setPair] = useState<"vr" | "vi" | "ir">("vr");
  const [val1, setVal1] = useState("12");
  const [val2, setVal2] = useState("100");
  const a = Number(val1) || 0;
  const b = Number(val2) || 0;

  const out = useMemo(() => {
    if (pair === "vr") {
      const i = b > 0 ? a / b : 0;
      return { v: a, i, r: b, p: a * i };
    }
    if (pair === "vi") {
      const r = b > 0 ? a / b : 0;
      return { v: a, i: b, r, p: a * b };
    }
    return { v: a * b, i: a, r: b, p: a * a * b };
  }, [pair, a, b]);

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900">
        {(
          [
            { id: "vr", label: "Know Voltage & Resistance" },
            { id: "vi", label: "Know Voltage & Current" },
            { id: "ir", label: "Know Current & Resistance" },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setPair(m.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              pair === m.id ? "bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50" : "text-zinc-600"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label={pair === "ir" ? "Current I (Amps)" : "Voltage V (Volts)"} value={val1} onChange={setVal1} />
        <NumField label={pair === "vi" ? "Current I (Amps)" : "Resistance R (Ohms)"} value={val2} onChange={setVal2} />
      </div>
      <div className="grid gap-3 sm:grid-cols-4">
        <MetricCard label="Voltage (V)" value={`${f2(out.v)} V`} />
        <MetricCard label="Current (I)" value={`${f2(out.i)} A`} />
        <MetricCard label="Resistance (R)" value={`${f2(out.r)} Ω`} />
        <MetricCard label="Power (P)" value={`${f2(out.p)} W`} />
      </div>
    </div>
  );
}

function KinematicsPanel() {
  const [u, setU] = useState("0");
  const [a, setA] = useState("9.8");
  const [t, setT] = useState("3");
  const [mass, setMass] = useState("2");
  const vu = Number(u) || 0;
  const va = Number(a) || 0;
  const vt = Math.max(0, Number(t) || 0);
  const vm = Math.max(0, Number(mass) || 0);
  const v = vu + va * vt;
  const s = vu * vt + 0.5 * va * vt * vt;
  const ke = 0.5 * vm * v * v;
  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label="Initial Velocity u (m/s)" value={u} onChange={setU} />
        <NumField label="Acceleration a (m/s²)" value={a} onChange={setA} />
        <NumField label="Time t (s)" value={t} onChange={setT} />
        <NumField label="Mass m (kg, for KE)" value={mass} onChange={setMass} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Final Velocity (v = u + at)" value={`${f2(v)} m/s`} />
        <MetricCard label="Displacement (s = ut + ½at²)" value={`${f2(s)} m`} />
        <MetricCard label="Kinetic Energy (½mv²)" value={`${f2(ke)} J`} />
      </div>
    </div>
  );
}

function MolarityPanel() {
  const [m1, setM1] = useState("2.0");
  const [v2, setV2] = useState("500");
  const [m2, setM2] = useState("0.25");
  const [molarMass, setMolarMass] = useState("58.44");
  const nMoles = (Number(m2) || 0) * ((Number(v2) || 0) / 1000);
  const massGrams = nMoles * (Number(molarMass) || 0);
  const v1Needed = (Number(m1) || 0) > 0 ? ((Number(m2) || 0) * (Number(v2) || 0)) / (Number(m1) || 1) : 0;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label="Stock Conc. M₁ (mol/L)" value={m1} onChange={setM1} />
        <NumField label="Target Conc. M₂ (mol/L)" value={m2} onChange={setM2} />
        <NumField label="Final Volume V₂ (mL)" value={v2} onChange={setV2} />
        <NumField label="Molar Mass (g/mol)" value={molarMass} onChange={setMolarMass} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Stock Volume Needed (V₁)" value={`${f2(v1Needed)} mL`} />
        <MetricCard label="Solute Moles (n)" value={`${f2(nMoles)} mol`} />
        <MetricCard label="Solute Mass Needed" value={`${f2(massGrams)} g`} />
      </div>
    </div>
  );
}

function PermCombPanel() {
  const [n, setN] = useState("10");
  const [r, setR] = useState("3");
  const vn = Math.max(0, Math.min(170, Math.floor(Number(n) || 0)));
  const vr = Math.max(0, Math.min(vn, Math.floor(Number(r) || 0)));

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label="Total Items (n, max 170)" value={n} onChange={setN} step="1" />
        <NumField label="Chosen Items (r)" value={r} onChange={setR} step="1" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label={`Combinations (${vn}C${vr})`} value={nCrBig(vn, vr).toString()} />
        <MetricCard label={`Permutations (${vn}P${vr})`} value={nPrBig(vn, vr).toString()} />
        <MetricCard label={`Factorial (${vn}!)`} value={factorialBig(vn).toString().slice(0, 24) + (vn > 23 ? "..." : "")} />
      </div>
    </div>
  );
}

function ProbabilityPanel() {
  const [pa, setPa] = useState("0.4");
  const [pb, setPb] = useState("0.5");
  const a = Math.min(1, Math.max(0, Number(pa) || 0));
  const b = Math.min(1, Math.max(0, Number(pb) || 0));
  const both = a * b;
  const either = a + b - both;
  const onlyOne = a * (1 - b) + b * (1 - a);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label="Probability P(A) (0 – 1)" value={pa} onChange={setPa} step="0.01" />
        <NumField label="Probability P(B) (0 – 1)" value={pb} onChange={setPb} step="0.01" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Neither P(A' ∩ B')" value={f2((1 - a) * (1 - b))} />
        <MetricCard label="Both P(A ∩ B)" value={f2(both)} />
        <MetricCard label="At Least One P(A ∪ B)" value={f2(either)} />
        <MetricCard label="Exactly One" value={f2(onlyOne)} />
      </div>
    </div>
  );
}

function BmiBmrPanel() {
  const [weightKg, setWeightKg] = useState("70");
  const [heightCm, setHeightCm] = useState("175");
  const [age, setAge] = useState("21");
  const [sex, setSex] = useState<"male" | "female">("male");
  const [act, setAct] = useState("1.55");

  const w = Math.max(1, Number(weightKg) || 70);
  const h = Math.max(50, Number(heightCm) || 170);
  const a = Math.max(10, Number(age) || 20);
  const bmi = w / ((h / 100) * (h / 100));
  const bmr = 10 * w + 6.25 * h - 5 * a + (sex === "male" ? 5 : -161);
  const tdee = bmr * (Number(act) || 1.2);
  const bmiCat =
    bmi < 18.5 ? "Underweight" : bmi < 25 ? "Healthy Weight" : bmi < 30 ? "Overweight" : "Obesity";

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-5 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label="Weight (kg)" value={weightKg} onChange={setWeightKg} />
        <NumField label="Height (cm)" value={heightCm} onChange={setHeightCm} />
        <NumField label="Age (yrs)" value={age} onChange={setAge} step="1" />
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">Sex</label>
          <select value={sex} onChange={(e) => setSex(e.target.value as "male" | "female")} className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900">
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">Activity</label>
          <select value={act} onChange={(e) => setAct(e.target.value)} className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-2 text-xs dark:border-zinc-700 dark:bg-zinc-900">
            <option value="1.2">Sedentary (1.2×)</option>
            <option value="1.375">Light (1.375×)</option>
            <option value="1.55">Moderate (1.55×)</option>
            <option value="1.725">Active (1.725×)</option>
          </select>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="BMI & Category" value={`${f2(bmi)} (${bmiCat})`} />
        <MetricCard label="Basal Metabolic Rate (BMR)" value={`${Math.round(bmr)} kcal/day`} />
        <MetricCard label="Daily Maintenance (TDEE)" value={`${Math.round(tdee)} kcal/day`} />
      </div>
    </div>
  );
}

function DiscountPanel() {
  const [price, setPrice] = useState("1999");
  const [d1, setD1] = useState("20");
  const [d2, setD2] = useState("10");
  const [tax, setTax] = useState("0");

  const p = Math.max(0, Number(price) || 0);
  const afterD1 = p * (1 - (Number(d1) || 0) / 100);
  const afterD2 = afterD1 * (1 - (Number(d2) || 0) / 100);
  const finalPrice = afterD2 * (1 + (Number(tax) || 0) / 100);
  const saved = p - afterD2;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label="Original Price" value={price} onChange={setPrice} />
        <NumField label="Discount 1 (%)" value={d1} onChange={setD1} />
        <NumField label="Extra Coupon (%)" value={d2} onChange={setD2} />
        <NumField label="Sales Tax (%)" value={tax} onChange={setTax} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Final Payable Price" value={f2(finalPrice)} />
        <MetricCard label="Total Saved" value={f2(saved)} />
        <MetricCard label="Effective Discount %" value={p > 0 ? `${f2((saved / p) * 100)}%` : "0%"} />
      </div>
    </div>
  );
}

function GstTaxPanel() {
  const [amount, setAmount] = useState("1000");
  const [rate, setRate] = useState("18");
  const [mode, setMode] = useState<"exclusive" | "inclusive">("exclusive");
  const amt = Math.max(0, Number(amount) || 0);
  const r = Math.max(0, Number(rate) || 0) / 100;
  const base = mode === "exclusive" ? amt : amt / (1 + r);
  const tax = mode === "exclusive" ? amt * r : amt - base;
  const total = base + tax;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label="Amount" value={amount} onChange={setAmount} />
        <NumField label="GST / VAT Rate (%)" value={rate} onChange={setRate} />
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">Tax Mode</label>
          <select value={mode} onChange={(e) => setMode(e.target.value as "exclusive" | "inclusive")} className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900">
            <option value="exclusive">Add Tax (Exclusive)</option>
            <option value="inclusive">Extract Tax (Inclusive)</option>
          </select>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-4">
        <MetricCard label="Pre-Tax Net Amount" value={f2(base)} />
        <MetricCard label="Total Tax" value={f2(tax)} />
        <MetricCard label="CGST + SGST Split" value={`${f2(tax / 2)} + ${f2(tax / 2)}`} />
        <MetricCard label="Grand Total" value={f2(total)} />
      </div>
    </div>
  );
}

function TipSplitterPanel() {
  const [bill, setBill] = useState("120");
  const [tipPct, setTipPct] = useState("15");
  const [people, setPeople] = useState("4");
  const vb = Math.max(0, Number(bill) || 0);
  const vt = vb * ((Number(tipPct) || 0) / 100);
  const tot = vb + vt;
  const n = Math.max(1, Math.floor(Number(people) || 1));

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label="Bill Subtotal" value={bill} onChange={setBill} />
        <NumField label="Tip (%)" value={tipPct} onChange={setTipPct} />
        <NumField label="People Splitting" value={people} onChange={setPeople} step="1" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Per Person Total" value={f2(tot / n)} />
        <MetricCard label="Total Tip" value={f2(vt)} />
        <MetricCard label="Grand Total" value={f2(tot)} />
      </div>
    </div>
  );
}

function MarginMarkupPanel() {
  const [cost, setCost] = useState("60");
  const [revenue, setRevenue] = useState("100");
  const vc = Math.max(0, Number(cost) || 0);
  const vr = Math.max(0, Number(revenue) || 0);
  const profit = vr - vc;
  const margin = vr > 0 ? (profit / vr) * 100 : 0;
  const markup = vc > 0 ? (profit / vc) * 100 : 0;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label="Cost Price" value={cost} onChange={setCost} />
        <NumField label="Selling Price / Revenue" value={revenue} onChange={setRevenue} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Gross Profit" value={f2(profit)} />
        <MetricCard label="Gross Margin (%)" value={`${f2(margin)}%`} />
        <MetricCard label="Markup (%)" value={`${f2(markup)}%`} />
      </div>
    </div>
  );
}

function SimpleInterestPanel() {
  const [p, setP] = useState("50000");
  const [r, setR] = useState("7.5");
  const [t, setT] = useState("3");
  const vp = Math.max(0, Number(p) || 0);
  const vr = Math.max(0, Number(r) || 0);
  const vt = Math.max(0, Number(t) || 0);
  const si = (vp * vr * vt) / 100;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label="Principal (P)" value={p} onChange={setP} />
        <NumField label="Annual Rate (% R)" value={r} onChange={setR} />
        <NumField label="Time (Years T)" value={t} onChange={setT} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Simple Interest (P×R×T/100)" value={f2(si)} />
        <MetricCard label="Total Amount (P + I)" value={f2(vp + si)} />
        <MetricCard label="Monthly Interest" value={vt > 0 ? f2(si / (vt * 12)) : "0"} />
      </div>
    </div>
  );
}

function AgePanel() {
  const [dob, setDob] = useState("2005-05-14");
  const [refDate, setRefDate] = useState("2026-12-30");
  const age = useMemo(() => calculateAgeDetails(dob, refDate), [dob, refDate]);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-950">
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">Date of Birth</label>
          <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">Target / As-Of Date</label>
          <input type="date" value={refDate} onChange={(e) => setRefDate(e.target.value)} className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900" />
        </div>
      </div>
      {age ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Exact Age" value={`${age.years}y ${age.months}m ${age.days}d`} />
          <MetricCard label="Total Days Lived" value={age.totalDays.toLocaleString()} />
          <MetricCard label="Born On Weekday" value={age.weekdayBorn} />
          <MetricCard label="Next Birthday In" value={`${age.daysToNextBirthday} days`} />
        </div>
      ) : (
        <div className="text-xs text-rose-600">Birth date must be earlier than target date.</div>
      )}
    </div>
  );
}

function DateDiffPanel() {
  const [start, setStart] = useState("2026-09-01");
  const [end, setEnd] = useState("2026-12-30");
  const diff = useMemo(() => calculateDateDiff(start, end), [start, end]);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-950">
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">Start Date</label>
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">End Date</label>
          <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900" />
        </div>
      </div>
      {diff && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Calendar Days" value={String(diff.totalDays)} />
          <MetricCard label="Weeks + Days" value={`${diff.weeks}w ${diff.remDays}d`} />
          <MetricCard label="Weekdays (Mon–Fri)" value={String(diff.businessDays)} />
          <MetricCard label="Weekend Days" value={String(diff.weekendDays)} />
        </div>
      )}
    </div>
  );
}

function ReadingWpmPanel() {
  const [text, setText] = useState("Paste your presentation script, speech, or essay draft here to measure speaking and reading duration accurately at custom WPM speeds.");
  const [readWpm, setReadWpm] = useState("220");
  const [speakWpm, setSpeakWpm] = useState("135");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const fmtMins = (wpm: number) => {
    const mins = words / Math.max(40, wpm);
    const m = Math.floor(mins);
    const s = Math.round((mins - m) * 60);
    return `${m}m ${s}s`;
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumField label="Reading Speed (WPM)" value={readWpm} onChange={setReadWpm} step="5" />
        <NumField label="Speaking Speed (WPM)" value={speakWpm} onChange={setSpeakWpm} step="5" />
      </div>
      <textarea
        rows={6}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full rounded-xl border border-zinc-200 bg-white p-3.5 text-sm dark:border-zinc-800 dark:bg-zinc-950"
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Word Count" value={String(words)} />
        <MetricCard label="Silent Reading Time" value={fmtMins(Number(readWpm) || 220)} />
        <MetricCard label="Presentation Speaking Time" value={fmtMins(Number(speakWpm) || 135)} />
      </div>
    </div>
  );
}

function FinalGradePanel() {
  const [curGrade, setCurGrade] = useState("84");
  const [finalWeight, setFinalWeight] = useState("30");
  const [target, setTarget] = useState("90");

  const c = Number(curGrade) || 0;
  const w = Math.max(1, Math.min(99, Number(finalWeight) || 30)) / 100;
  const t = Number(target) || 0;
  const needed = (t - c * (1 - w)) / w;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-950">
        <NumField label="Current Grade (%)" value={curGrade} onChange={setCurGrade} />
        <NumField label="Final Exam Weight (%)" value={finalWeight} onChange={setFinalWeight} />
        <NumField label="Desired Overall Grade (%)" value={target} onChange={setTarget} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <MetricCard label="Score Needed on Final Exam" value={`${f2(needed)}%`} />
        <MetricCard
          label="Feasibility"
          value={needed <= 0 ? "Already secured!" : needed <= 100 ? "Achievable on final" : "Exceeds 100% (needs extra credit)"}
        />
      </div>
    </div>
  );
}

function WeightedAvgPanel() {
  const [rows, setRows] = useState([
    { id: "1", name: "Assignments", score: "92", weight: "25" },
    { id: "2", name: "Midterm", score: "81", weight: "35" },
    { id: "3", name: "Final Project", score: "88", weight: "40" },
  ]);

  const totals = useMemo(() => {
    let wSum = 0;
    let swSum = 0;
    for (const r of rows) {
      const s = Number(r.score) || 0;
      const w = Math.max(0, Number(r.weight) || 0);
      wSum += w;
      swSum += s * w;
    }
    return { totalWeight: wSum, weightedAvg: wSum > 0 ? swSum / wSum : 0 };
  }, [rows]);

  return (
    <div className="space-y-5">
      <div className="space-y-2.5 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        {rows.map((r) => (
          <div key={r.id} className="grid items-center gap-2 sm:grid-cols-12">
            <input
              type="text"
              value={r.name}
              onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, name: e.target.value } : x)))}
              placeholder="Component"
              className="h-9 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-xs sm:col-span-5 dark:border-zinc-700 dark:bg-zinc-900"
            />
            <input
              type="number"
              value={r.score}
              onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, score: e.target.value } : x)))}
              placeholder="Score"
              className="h-9 rounded-lg border border-zinc-200 bg-zinc-50 px-3 font-mono text-xs sm:col-span-3 dark:border-zinc-700 dark:bg-zinc-900"
            />
            <input
              type="number"
              value={r.weight}
              onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, weight: e.target.value } : x)))}
              placeholder="Weight %"
              className="h-9 rounded-lg border border-zinc-200 bg-zinc-50 px-3 font-mono text-xs sm:col-span-3 dark:border-zinc-700 dark:bg-zinc-900"
            />
            <button
              type="button"
              onClick={() => setRows((prev) => prev.filter((x) => x.id !== r.id))}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200 text-rose-600 sm:col-span-1 dark:border-zinc-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setRows((prev) => [...prev, { id: String(Date.now()), name: "Quiz", score: "90", weight: "10" }])}
          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Row
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <MetricCard label="Weighted Average Score" value={`${f2(totals.weightedAvg)}%`} />
        <MetricCard label="Total Weight Sum" value={`${f2(totals.totalWeight)}%`} />
      </div>
    </div>
  );
}

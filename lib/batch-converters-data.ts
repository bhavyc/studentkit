export interface UnitOption {
  id: string;
  label: string;
  symbol: string;
  toBase: (val: number) => number;
  fromBase: (base: number) => number;
}

export interface ConverterDomainConfig {
  slug: string;
  title: string;
  defaultValue: string;
  defaultFrom: string;
  defaultTo: string;
  units: UnitOption[];
  quickPresets: Array<{ label: string; value: string; from: string; to: string }>;
}

const linear = (id: string, label: string, symbol: string, factor: number): UnitOption => ({
  id,
  label,
  symbol,
  toBase: (v) => v * factor,
  fromBase: (b) => b / factor,
});

export const UNIT_CONVERTER_CONFIGS: Record<string, ConverterDomainConfig> = {
  "length-distance-converter": {
    slug: "length-distance-converter",
    title: "Length & Distance",
    defaultValue: "100",
    defaultFrom: "cm",
    defaultTo: "in",
    units: [
      linear("um", "Micrometer (µm)", "µm", 1e-6),
      linear("mm", "Millimeter (mm)", "mm", 0.001),
      linear("cm", "Centimeter (cm)", "cm", 0.01),
      linear("m", "Meter (m)", "m", 1),
      linear("km", "Kilometer (km)", "km", 1000),
      linear("in", "Inch (in)", "in", 0.0254),
      linear("ft", "Foot (ft)", "ft", 0.3048),
      linear("yd", "Yard (yd)", "yd", 0.9144),
      linear("mi", "Mile (mi)", "mi", 1609.344),
      linear("nmi", "Nautical Mile (nmi)", "nmi", 1852),
    ],
    quickPresets: [
      { label: "5 ft 10 in -> cm (70 in)", value: "70", from: "in", to: "cm" },
      { label: "5 km -> miles", value: "5", from: "km", to: "mi" },
      { label: "100 m -> ft", value: "100", from: "m", to: "ft" },
    ],
  },
  "weight-mass-converter": {
    slug: "weight-mass-converter",
    title: "Weight & Mass",
    defaultValue: "70",
    defaultFrom: "kg",
    defaultTo: "lb",
    units: [
      linear("mg", "Milligram (mg)", "mg", 1e-6),
      linear("g", "Gram (g)", "g", 0.001),
      linear("kg", "Kilogram (kg)", "kg", 1),
      linear("t", "Metric Tonne (t)", "t", 1000),
      linear("oz", "Ounce (oz)", "oz", 0.028349523125),
      linear("lb", "Pound (lb)", "lb", 0.45359237),
      linear("st", "Stone (st)", "st", 6.35029318),
      linear("ct", "Carat (ct)", "ct", 0.0002),
    ],
    quickPresets: [
      { label: "70 kg -> lb", value: "70", from: "kg", to: "lb" },
      { label: "500 g -> oz", value: "500", from: "g", to: "oz" },
      { label: "1 lb -> g", value: "1", from: "lb", to: "g" },
    ],
  },
  "temperature-converter": {
    slug: "temperature-converter",
    title: "Temperature",
    defaultValue: "37",
    defaultFrom: "c",
    defaultTo: "f",
    units: [
      { id: "c", label: "Celsius (°C)", symbol: "°C", toBase: (v) => v, fromBase: (b) => b },
      {
        id: "f",
        label: "Fahrenheit (°F)",
        symbol: "°F",
        toBase: (v) => ((v - 32) * 5) / 9,
        fromBase: (b) => (b * 9) / 5 + 32,
      },
      {
        id: "k",
        label: "Kelvin (K)",
        symbol: "K",
        toBase: (v) => v - 273.15,
        fromBase: (b) => b + 273.15,
      },
      {
        id: "r",
        label: "Rankine (°R)",
        symbol: "°R",
        toBase: (v) => ((v - 491.67) * 5) / 9,
        fromBase: (b) => ((b + 273.15) * 9) / 5,
      },
    ],
    quickPresets: [
      { label: "Body Temp (37°C -> °F)", value: "37", from: "c", to: "f" },
      { label: "Boiling Water (100°C -> K)", value: "100", from: "c", to: "k" },
      { label: "Room Temp (72°F -> °C)", value: "72", from: "f", to: "c" },
    ],
  },
  "speed-velocity-converter": {
    slug: "speed-velocity-converter",
    title: "Speed & Velocity",
    defaultValue: "100",
    defaultFrom: "kmh",
    defaultTo: "mph",
    units: [
      linear("ms", "Meters/sec (m/s)", "m/s", 1),
      linear("kmh", "Kilometers/hr (km/h)", "km/h", 1 / 3.6),
      linear("mph", "Miles/hr (mph)", "mph", 0.44704),
      linear("kn", "Knots (kn)", "kn", 0.514444),
      linear("fts", "Feet/sec (ft/s)", "ft/s", 0.3048),
      linear("mach", "Mach (Sea Level)", "Mach", 340.29),
    ],
    quickPresets: [
      { label: "100 km/h -> mph", value: "100", from: "kmh", to: "mph" },
      { label: "10 m/s -> km/h", value: "10", from: "ms", to: "kmh" },
      { label: "Mach 1 -> km/h", value: "1", from: "mach", to: "kmh" },
    ],
  },
  "area-land-converter": {
    slug: "area-land-converter",
    title: "Area & Land Measurement",
    defaultValue: "1",
    defaultFrom: "acre",
    defaultTo: "sqft",
    units: [
      linear("mm2", "Sq Millimeter (mm²)", "mm²", 1e-6),
      linear("cm2", "Sq Centimeter (cm²)", "cm²", 1e-4),
      linear("m2", "Sq Meter (m²)", "m²", 1),
      linear("km2", "Sq Kilometer (km²)", "km²", 1e6),
      linear("ha", "Hectare (ha)", "ha", 10000),
      linear("acre", "Acre (ac)", "ac", 4046.8564224),
      linear("sqft", "Sq Foot (ft²)", "ft²", 0.09290304),
      linear("sqyd", "Sq Yard (yd²)", "yd²", 0.83612736),
      linear("sqmi", "Sq Mile (mi²)", "mi²", 2589988.110336),
    ],
    quickPresets: [
      { label: "1 Acre -> Sq Ft", value: "1", from: "acre", to: "sqft" },
      { label: "1 Hectare -> Acres", value: "1", from: "ha", to: "acre" },
      { label: "1200 Sq Ft -> m²", value: "1200", from: "sqft", to: "m2" },
    ],
  },
  "volume-capacity-converter": {
    slug: "volume-capacity-converter",
    title: "Volume & Liquid Capacity",
    defaultValue: "1",
    defaultFrom: "l",
    defaultTo: "floz",
    units: [
      linear("ml", "Milliliter (mL)", "mL", 0.001),
      linear("l", "Liter (L)", "L", 1),
      linear("m3", "Cubic Meter (m³)", "m³", 1000),
      linear("tsp", "Teaspoon US (tsp)", "tsp", 0.00492892),
      linear("tbsp", "Tablespoon US (tbsp)", "tbsp", 0.0147868),
      linear("floz", "Fluid Ounce US (fl oz)", "fl oz", 0.0295735),
      linear("cup", "Cup US", "cup", 0.236588),
      linear("pt", "Pint US (pt)", "pt", 0.473176),
      linear("qt", "Quart US (qt)", "qt", 0.946353),
      linear("gal", "Gallon US (gal)", "gal", 3.78541),
    ],
    quickPresets: [
      { label: "1 Gallon -> Liters", value: "1", from: "gal", to: "l" },
      { label: "2 Cups -> mL", value: "2", from: "cup", to: "ml" },
      { label: "1 m³ -> Liters", value: "1", from: "m3", to: "l" },
    ],
  },
  "data-storage-converter": {
    slug: "data-storage-converter",
    title: "Digital Data & Storage",
    defaultValue: "1",
    defaultFrom: "gb",
    defaultTo: "mb",
    units: [
      linear("bit", "Bit (b)", "b", 0.125),
      linear("byte", "Byte (B)", "B", 1),
      linear("kb", "Kilobyte (KB, 10³)", "KB", 1e3),
      linear("mb", "Megabyte (MB, 10⁶)", "MB", 1e6),
      linear("gb", "Gigabyte (GB, 10⁹)", "GB", 1e9),
      linear("tb", "Terabyte (TB, 10¹²)", "TB", 1e12),
      linear("kib", "Kibibyte (KiB, 2¹⁰)", "KiB", 1024),
      linear("mib", "Mebibyte (MiB, 2²⁰)", "MiB", 1024 ** 2),
      linear("gib", "Gibibyte (GiB, 2³⁰)", "GiB", 1024 ** 3),
    ],
    quickPresets: [
      { label: "1 GB -> MB", value: "1", from: "gb", to: "mb" },
      { label: "512 GiB -> GB", value: "512", from: "gib", to: "gb" },
      { label: "100 MB -> MiB", value: "100", from: "mb", to: "mib" },
    ],
  },
  "time-duration-converter": {
    slug: "time-duration-converter",
    title: "Time & Duration",
    defaultValue: "24",
    defaultFrom: "hr",
    defaultTo: "min",
    units: [
      linear("ns", "Nanosecond (ns)", "ns", 1e-9),
      linear("us", "Microsecond (µs)", "µs", 1e-6),
      linear("ms", "Millisecond (ms)", "ms", 0.001),
      linear("s", "Second (s)", "s", 1),
      linear("min", "Minute (min)", "min", 60),
      linear("hr", "Hour (hr)", "hr", 3600),
      linear("day", "Day (24 hr)", "day", 86400),
      linear("wk", "Week (7 d)", "wk", 604800),
      linear("yr", "Year (365.25 d)", "yr", 31557600),
    ],
    quickPresets: [
      { label: "1 Day -> Seconds", value: "1", from: "day", to: "s" },
      { label: "1 Year -> Hours", value: "1", from: "yr", to: "hr" },
      { label: "90 Min -> Hours", value: "90", from: "min", to: "hr" },
    ],
  },
  "pressure-converter": {
    slug: "pressure-converter",
    title: "Pressure & Barometric",
    defaultValue: "1",
    defaultFrom: "atm",
    defaultTo: "kpa",
    units: [
      linear("pa", "Pascal (Pa)", "Pa", 1),
      linear("kpa", "Kilopascal (kPa)", "kPa", 1000),
      linear("mpa", "Megapascal (MPa)", "MPa", 1e6),
      linear("bar", "Bar", "bar", 1e5),
      linear("atm", "Atmosphere (atm)", "atm", 101325),
      linear("psi", "PSI (lb/in²)", "psi", 6894.757),
      linear("torr", "mmHg / Torr", "Torr", 133.322368),
    ],
    quickPresets: [
      { label: "1 atm -> kPa", value: "1", from: "atm", to: "kpa" },
      { label: "32 PSI -> bar", value: "32", from: "psi", to: "bar" },
      { label: "760 mmHg -> atm", value: "760", from: "torr", to: "atm" },
    ],
  },
  "energy-power-converter": {
    slug: "energy-power-converter",
    title: "Energy & Work",
    defaultValue: "1",
    defaultFrom: "kwh",
    defaultTo: "kj",
    units: [
      linear("j", "Joule (J)", "J", 1),
      linear("kj", "Kilojoule (kJ)", "kJ", 1000),
      linear("cal", "Calorie (cal)", "cal", 4.184),
      linear("kcal", "Kilocalorie (kcal)", "kcal", 4184),
      linear("wh", "Watt-hour (Wh)", "Wh", 3600),
      linear("kwh", "Kilowatt-hour (kWh)", "kWh", 3.6e6),
      linear("btu", "BTU (IT)", "BTU", 1055.056),
      linear("ev", "Electronvolt (eV)", "eV", 1.602176634e-19),
    ],
    quickPresets: [
      { label: "1 kWh -> kJ", value: "1", from: "kwh", to: "kj" },
      { label: "2000 kcal -> kJ", value: "2000", from: "kcal", to: "kj" },
      { label: "1 cal -> Joules", value: "1", from: "cal", to: "j" },
    ],
  },
  "angle-radian-converter": {
    slug: "angle-radian-converter",
    title: "Angle & Trigonometry",
    defaultValue: "180",
    defaultFrom: "deg",
    defaultTo: "rad",
    units: [
      linear("deg", "Degree (°)", "°", 1),
      linear("rad", "Radian (rad)", "rad", 180 / Math.PI),
      linear("grad", "Gradian (gon)", "gon", 0.9),
      linear("arcmin", "Arcminute (′)", "′", 1 / 60),
      linear("arcsec", "Arcsecond (″)", "″", 1 / 3600),
      linear("turn", "Full Turn (rev)", "rev", 360),
    ],
    quickPresets: [
      { label: "180° -> Radians", value: "180", from: "deg", to: "rad" },
      { label: "45° -> Radians", value: "45", from: "deg", to: "rad" },
      { label: "1 rad -> Degrees", value: "1", from: "rad", to: "deg" },
    ],
  },
  "frequency-wavelength-converter": {
    slug: "frequency-wavelength-converter",
    title: "Frequency & RPM",
    defaultValue: "60",
    defaultFrom: "hz",
    defaultTo: "rpm",
    units: [
      linear("hz", "Hertz (Hz)", "Hz", 1),
      linear("khz", "Kilohertz (kHz)", "kHz", 1e3),
      linear("mhz", "Megahertz (MHz)", "MHz", 1e6),
      linear("ghz", "Gigahertz (GHz)", "GHz", 1e9),
      linear("rpm", "RPM (rev/min)", "RPM", 1 / 60),
      linear("rads", "Radians/sec (rad/s)", "rad/s", 1 / (2 * Math.PI)),
    ],
    quickPresets: [
      { label: "60 Hz -> RPM", value: "60", from: "hz", to: "rpm" },
      { label: "2.4 GHz -> MHz", value: "2.4", from: "ghz", to: "mhz" },
      { label: "3000 RPM -> Hz", value: "3000", from: "rpm", to: "hz" },
    ],
  },
  "fuel-economy-converter": {
    slug: "fuel-economy-converter",
    title: "Fuel Economy",
    defaultValue: "15",
    defaultFrom: "kml",
    defaultTo: "l100",
    units: [
      { id: "kml", label: "km per Liter (km/L)", symbol: "km/L", toBase: (v) => v, fromBase: (b) => b },
      {
        id: "l100",
        label: "Liters / 100 km",
        symbol: "L/100km",
        toBase: (v) => (v > 0 ? 100 / v : 0),
        fromBase: (b) => (b > 0 ? 100 / b : 0),
      },
      linear("mpgus", "MPG (US)", "mpg (US)", 0.425144),
      linear("mpguk", "MPG (UK)", "mpg (UK)", 0.354006),
    ],
    quickPresets: [
      { label: "15 km/L -> L/100km", value: "15", from: "kml", to: "l100" },
      { label: "35 MPG (US) -> km/L", value: "35", from: "mpgus", to: "kml" },
      { label: "6 L/100km -> MPG", value: "6", from: "l100", to: "mpgus" },
    ],
  },
};

export function toRomanNumeral(num: number): {
  ok: boolean;
  roman: string;
  steps: string[];
  error: string | null;
} {
  const n = Math.floor(num);
  if (!Number.isFinite(num) || n < 1 || n > 3999) {
    return {
      ok: false,
      roman: "",
      steps: [],
      error: "Enter an integer between 1 and 3999.",
    };
  }
  const table: Array<[number, string]> = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let rem = n;
  let roman = "";
  const steps: string[] = [];
  for (const [val, sym] of table) {
    let count = 0;
    while (rem >= val) {
      rem -= val;
      roman += sym;
      count++;
    }
    if (count > 0) {
      steps.push(`${sym.repeat(count)} = ${val * count}`);
    }
  }
  return { ok: true, roman, steps, error: null };
}

export function fromRomanNumeral(raw: string): {
  ok: boolean;
  value: number | null;
  error: string | null;
} {
  const s = raw.trim().toUpperCase();
  if (!s) return { ok: false, value: null, error: "Enter a Roman numeral (e.g. MMXXVI)." };
  if (!/^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(s)) {
    return { ok: false, value: null, error: `"${s}" is not a valid canonical Roman numeral (1–3999).` };
  }
  const map: Record<string, number> = {
    I: 1,
    V: 5,
    X: 10,
    L: 50,
    C: 100,
    D: 500,
    M: 1000,
  };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const curr = map[s[i]];
    const next = map[s[i + 1]] ?? 0;
    total += curr < next ? -curr : curr;
  }
  return { ok: true, value: total, error: null };
}

export function formatSignificant(n: number): string {
  if (!Number.isFinite(n)) return "—";
  if (n === 0) return "0";
  if (Math.abs(n) >= 1e9 || (Math.abs(n) > 0 && Math.abs(n) < 1e-5)) {
    return n.toExponential(6);
  }
  return Number(n.toPrecision(8)).toString();
}

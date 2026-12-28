export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  digits: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

export interface PassphraseOptions {
  wordCount: number;
  separator: string;
  capitalize: boolean;
  appendNumber: boolean;
}

export interface StrengthAnalysis {
  entropyBits: number;
  rating: "Very Weak" | "Weak" | "Fair" | "Strong" | "Very Strong";
  crackEstimate: string;
  checks: {
    hasUpper: boolean;
    hasLower: boolean;
    hasDigit: boolean;
    hasSymbol: boolean;
    lengthOk: boolean;
  };
}

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{};:,.?/";
const AMBIGUOUS = new Set(["0", "O", "o", "1", "l", "I", "|"]);

// Clean curated memorable wordlist (128 crisp English words for fast offline passphrases)
const PASSPHRASE_WORDS = [
  "amber", "anchor", "apple", "apron", "arctic", "arrow", "atlas", "autumn",
  "badge", "bamboo", "beacon", "berry", "bison", "blade", "blaze", "bloom",
  "boulder", "breeze", "bridge", "brook", "bronze", "cabin", "cactus", "camera",
  "canyon", "carbon", "castle", "cedar", "chalk", "cherry", "citrus", "cliff",
  "cloud", "clover", "cobalt", "coffee", "comet", "copper", "coral", "cotton",
  "crane", "creek", "crest", "crystal", "daisy", "delta", "desert", "dolphin",
  "dragon", "drift", "eagle", "ember", "emerald", "engine", "falcon", "feather",
  "fennel", "fjord", "flame", "forest", "fossil", "galaxy", "garden", "garnet",
  "glacier", "granite", "guitar", "harbor", "harvest", "hazel", "horizon", "island",
  "ivory", "jacket", "jasper", "juniper", "kernel", "kettle", "kingdom", "lagoon",
  "lantern", "laurel", "lemon", "leopard", "library", "lilac", "linden", "lotus",
  "magnet", "mango", "maple", "marble", "meadow", "meteor", "mineral", "mirror",
  "monarch", "mosaic", "nebula", "nectar", "needle", "nickel", "nimbus", "north",
  "oakwood", "oasis", "ocean", "olive", "onyx", "orchid", "origin", "otter",
  "paddle", "panda", "paper", "pebble", "pelican", "pepper", "phoenix", "pixel",
  "planet", "pocket", "polar", "prism", "quartz", "quiver", "rabbit", "radius",
];

function secureRandomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  const maxUint32 = 0xffffffff;
  const limit = maxUint32 - (maxUint32 % maxExclusive);
  const buf = new Uint32Array(1);
  while (true) {
    crypto.getRandomValues(buf);
    if (buf[0] < limit) {
      return buf[0] % maxExclusive;
    }
  }
}

export function generateSecurePassword(options: PasswordOptions): string {
  const filterAmbiguous = (chars: string) =>
    options.excludeAmbiguous
      ? chars
          .split("")
          .filter((c) => !AMBIGUOUS.has(c))
          .join("")
      : chars;

  const sets: string[] = [];
  if (options.uppercase) sets.push(filterAmbiguous(UPPER));
  if (options.lowercase) sets.push(filterAmbiguous(LOWER));
  if (options.digits) sets.push(filterAmbiguous(DIGITS));
  if (options.symbols) sets.push(filterAmbiguous(SYMBOLS));

  const activeSets = sets.filter((s) => s.length > 0);
  if (activeSets.length === 0) {
    activeSets.push(LOWER);
  }

  const combinedPool = activeSets.join("");
  const targetLen = Math.max(4, Math.min(128, Math.round(options.length)));

  // Guarantee at least one character from each enabled set, then fill and Fisher-Yates shuffle
  const chars: string[] = [];
  for (let i = 0; i < activeSets.length && chars.length < targetLen; i++) {
    const s = activeSets[i];
    chars.push(s[secureRandomInt(s.length)]);
  }
  while (chars.length < targetLen) {
    chars.push(combinedPool[secureRandomInt(combinedPool.length)]);
  }

  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  return chars.join("");
}

export function generatePassphrase(options: PassphraseOptions): string {
  const count = Math.max(3, Math.min(12, Math.round(options.wordCount)));
  const picked: string[] = [];
  for (let i = 0; i < count; i++) {
    let word = PASSPHRASE_WORDS[secureRandomInt(PASSPHRASE_WORDS.length)];
    if (options.capitalize) {
      word = word.charAt(0).toUpperCase() + word.slice(1);
    }
    picked.push(word);
  }

  if (options.appendNumber && picked.length > 0) {
    const num = secureRandomInt(90) + 10;
    picked[picked.length - 1] = `${picked[picked.length - 1]}${num}`;
  }

  return picked.join(options.separator);
}

export function analyzePasswordStrength(password: string): StrengthAnalysis {
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const lengthOk = password.length >= 12;

  let pool = 0;
  if (hasUpper) pool += 26;
  if (hasLower) pool += 26;
  if (hasDigit) pool += 10;
  if (hasSymbol) pool += 32;
  if (pool === 0 && password.length > 0) pool = 26;

  const entropyBits =
    password.length === 0 ? 0 : Math.round(password.length * Math.log2(pool));

  let rating: StrengthAnalysis["rating"] = "Very Weak";
  if (entropyBits >= 85) rating = "Very Strong";
  else if (entropyBits >= 65) rating = "Strong";
  else if (entropyBits >= 45) rating = "Fair";
  else if (entropyBits >= 28) rating = "Weak";

  // Estimate offline fast-hash (1e10 guesses/sec) median brute-force time
  let crackEstimate = "Instant";
  if (entropyBits > 0) {
    const log10Guesses = entropyBits * Math.log10(2) - 10;
    if (log10Guesses < 0) crackEstimate = "< 1 second";
    else if (log10Guesses < 2) crackEstimate = `${Math.round(Math.pow(10, log10Guesses))} seconds`;
    else if (log10Guesses < 3.5) crackEstimate = `${Math.round(Math.pow(10, log10Guesses) / 60)} minutes`;
    else if (log10Guesses < 5) crackEstimate = `${Math.round(Math.pow(10, log10Guesses) / 3600)} hours`;
    else if (log10Guesses < 7.5) crackEstimate = `${Math.round(Math.pow(10, log10Guesses) / 86400)} days`;
    else if (log10Guesses < 10.5) crackEstimate = `${Math.round(Math.pow(10, log10Guesses) / 31536000)} years`;
    else crackEstimate = "Centuries+";
  }

  return {
    entropyBits,
    rating,
    crackEstimate,
    checks: { hasUpper, hasLower, hasDigit, hasSymbol, lengthOk },
  };
}

export function generateUuidV4(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

export function generateUlid(nowMs = Date.now()): string {
  let time = nowMs;
  let timeChars = "";
  for (let i = 0; i < 10; i++) {
    timeChars = CROCKFORD[time % 32] + timeChars;
    time = Math.floor(time / 32);
  }
  const randBytes = new Uint8Array(16);
  crypto.getRandomValues(randBytes);
  let randChars = "";
  for (let i = 0; i < 16; i++) {
    randChars += CROCKFORD[randBytes[i] % 32];
  }
  return timeChars + randChars;
}

const NANO_ALPHABET =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-";

export function generateNanoId(size = 21): string {
  let out = "";
  for (let i = 0; i < size; i++) {
    out += NANO_ALPHABET[secureRandomInt(NANO_ALPHABET.length)];
  }
  return out;
}

export async function digestBytesHex(
  data: BufferSource,
  algorithm: "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512"
): Promise<string> {
  const hashBuffer = await crypto.subtle.digest(algorithm, data);
  return Array.from(new Uint8Array(hashBuffer), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");
}

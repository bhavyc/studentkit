export interface RegexMatchItem {
  matchNumber: number;
  index: number;
  end: number;
  fullMatch: string;
  groups: string[];
  namedGroups: Record<string, string> | null;
}

export interface HighlightSegment {
  text: string;
  matched: boolean;
  matchNumber: number | null;
}

export interface RegexEvalResult {
  valid: boolean;
  error: string | null;
  matches: RegexMatchItem[];
  segments: HighlightSegment[];
  uniqueValues: string[];
  truncated: boolean;
  replacedText: string;
}

export interface RegexPreset {
  id: string;
  label: string;
  pattern: string;
  flags: string;
  replacement: string;
  sampleText: string;
}

export const REGEX_PRESETS: RegexPreset[] = [
  {
    id: "email",
    label: "Email Addresses",
    pattern: "(?<user>[a-zA-Z0-9._%+-]+)@(?<domain>[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})",
    flags: "g",
    replacement: "$<user>@[redacted]",
    sampleText: `Contact campus support at helpdesk@university.edu or admissions@nit.ac.in.
Invalid samples: user@, @domain.com, plain-text.
Dev team: alex.kim99@studentkit.dev, maya_lin@example.org`,
  },
  {
    id: "url",
    label: "URLs & Links",
    pattern: "https?:\\/\\/(?:www\\.)?([a-zA-Z0-9-]+(?:\\.[a-zA-Z0-9-]+)+)(\\/[^\\s]*)?",
    flags: "gi",
    replacement: "[$1](https://$1$2)",
    sampleText: `Check out https://studentkit.toolskits.workers.dev/tools/regex-tester/ for browser tools.
Docs mirror: http://docs.example.com/guide?ref=study
Plain domain example.com without protocol won't match here.`,
  },
  {
    id: "date",
    label: "Dates (YYYY-MM-DD)",
    pattern: "(?<year>20\\d{2}|19\\d{2})-(?<month>0[1-9]|1[0-2])-(?<day>0[1-9]|[12]\\d|3[01])",
    flags: "g",
    replacement: "$<day>/$<month>/$<year>",
    sampleText: `Midterm exam: 2026-10-14
Project submission: 2026-11-30
Invalid calendar date: 2026-15-42
Final demo: 2026-12-16`,
  },
  {
    id: "hex",
    label: "Hex Colors",
    pattern: "#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\\b",
    flags: "g",
    replacement: "color(#$1)",
    sampleText: `Primary: #2563eb, Surface: #f8fafc, Dark text: #0f172a
Short hex: #fff, #000
Invalid: #12345, #gggggg`,
  },
  {
    id: "ipv4",
    label: "IPv4 Addresses",
    pattern: "\\b(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\b",
    flags: "g",
    replacement: "[IP]",
    sampleText: `Localhost: 127.0.0.1
Gateway: 192.168.1.1, DNS: 1.1.1.1, Public: 8.8.8.8
Invalid octet: 256.10.0.1, 192.168.999.2`,
  },
  {
    id: "markdown-links",
    label: "Markdown Links",
    pattern: "\\[([^\\]]+)\\]\\((https?:\\/\\/[^)]+)\\)",
    flags: "g",
    replacement: "$1 -> $2",
    sampleText: `Read the [StudentKit Guide](https://studentkit.toolskits.workers.dev/about/) and explore [All Tools](https://studentkit.toolskits.workers.dev/tools/).`,
  },
];

export const REGEX_CHEAT_SHEET: Array<{ token: string; desc: string }> = [
  { token: "\\d+", desc: "One or more digits (0-9)" },
  { token: "\\w+", desc: "Word characters (a-z, A-Z, 0-9, _)" },
  { token: "\\s+", desc: "Whitespace (spaces, tabs, newlines)" },
  { token: "\\b", desc: "Word boundary" },
  { token: "^", desc: "Start of string / line (with m flag)" },
  { token: "$", desc: "End of string / line (with m flag)" },
  { token: "(...)", desc: "Capturing group" },
  { token: "(?<name>...)", desc: "Named capturing group" },
  { token: "(?:...)", desc: "Non-capturing group" },
  { token: "(?=...)", desc: "Positive lookahead" },
  { token: "{2,4}", desc: "Between 2 and 4 repetitions" },
  { token: "[a-zA-Z]+", desc: "Character class letters" },
];

const MAX_MATCHES = 1000;
const ALLOWED_FLAGS = ["g", "i", "m", "s", "u"] as const;

export function normalizeFlags(rawFlags: string): string {
  const unique = new Set<string>();
  for (const ch of rawFlags) {
    if ((ALLOWED_FLAGS as readonly string[]).includes(ch)) {
      unique.add(ch);
    }
  }
  return ALLOWED_FLAGS.filter((f) => unique.has(f)).join("");
}

/**
 * Evaluates a regex pattern and flags safely against test text, producing matches,
 * highlight segments, unique matched strings, and replacement output.
 */
export function evaluateRegex(
  pattern: string,
  rawFlags: string,
  testText: string,
  replacement = ""
): RegexEvalResult {
  const flags = normalizeFlags(rawFlags);

  if (!pattern) {
    return {
      valid: true,
      error: null,
      matches: [],
      segments: testText ? [{ text: testText, matched: false, matchNumber: null }] : [],
      uniqueValues: [],
      truncated: false,
      replacedText: testText,
    };
  }

  let regex: RegExp;
  try {
    regex = new RegExp(pattern, flags);
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : "Invalid regular expression.",
      matches: [],
      segments: testText ? [{ text: testText, matched: false, matchNumber: null }] : [],
      uniqueValues: [],
      truncated: false,
      replacedText: testText,
    };
  }

  const matches: RegexMatchItem[] = [];
  let truncated = false;

  if (flags.includes("g")) {
    let execResult: RegExpExecArray | null;
    while ((execResult = regex.exec(testText)) !== null) {
      const fullMatch = execResult[0];
      const start = execResult.index;
      const end = start + fullMatch.length;
      matches.push({
        matchNumber: matches.length + 1,
        index: start,
        end,
        fullMatch,
        groups: execResult.slice(1).map((g) => g ?? ""),
        namedGroups: execResult.groups ? { ...execResult.groups } : null,
      });

      if (matches.length >= MAX_MATCHES) {
        truncated = true;
        break;
      }

      // Guard against infinite loops on zero-width matches (e.g., /^/gm or /a*/g)
      if (fullMatch.length === 0) {
        if (regex.lastIndex >= testText.length) break;
        regex.lastIndex += 1;
      }
    }
  } else {
    const single = regex.exec(testText);
    if (single) {
      matches.push({
        matchNumber: 1,
        index: single.index,
        end: single.index + single[0].length,
        fullMatch: single[0],
        groups: single.slice(1).map((g) => g ?? ""),
        namedGroups: single.groups ? { ...single.groups } : null,
      });
    }
  }

  // Build non-overlapping inline segments for visual match highlighting
  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const m of matches) {
    if (m.index > cursor) {
      segments.push({
        text: testText.slice(cursor, m.index),
        matched: false,
        matchNumber: null,
      });
    }
    if (m.end > m.index) {
      segments.push({
        text: testText.slice(m.index, m.end),
        matched: true,
        matchNumber: m.matchNumber,
      });
      cursor = m.end;
    }
  }
  if (cursor < testText.length) {
    segments.push({
      text: testText.slice(cursor),
      matched: false,
      matchNumber: null,
    });
  }

  const uniqueValues = Array.from(new Set(matches.map((m) => m.fullMatch)));

  let replacedText = testText;
  try {
    const replaceRegex = new RegExp(pattern, flags);
    replacedText = testText.replace(replaceRegex, replacement);
  } catch {
    replacedText = testText;
  }

  return {
    valid: true,
    error: null,
    matches,
    segments,
    uniqueValues,
    truncated,
    replacedText,
  };
}

export function buildCodeSnippet(
  pattern: string,
  rawFlags: string,
  lang: "javascript" | "python"
): string {
  const flags = normalizeFlags(rawFlags);
  if (lang === "python") {
    const pyFlags: string[] = [];
    if (flags.includes("i")) pyFlags.push("re.IGNORECASE");
    if (flags.includes("m")) pyFlags.push("re.MULTILINE");
    if (flags.includes("s")) pyFlags.push("re.DOTALL");
    const escaped = pattern.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    const flagArg = pyFlags.length > 0 ? `, ${pyFlags.join(" | ")}` : "";
    return `import re\n\npattern = re.compile(r"${pattern.replace(/"/g, '\\"')}"${flagArg})\nmatches = pattern.findall(text)\n# Alt literal: "${escaped}"`;
  }

  const safePattern = pattern.replace(/(?<!\\)\//g, "\\/");
  return `const regex = /${safePattern || "(?:)"}/${flags};\nconst matches = [...text.matchAll(new RegExp(regex.source, regex.flags.includes("g") ? regex.flags : regex.flags + "g"))];`;
}

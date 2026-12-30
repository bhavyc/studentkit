const MORSE_MAP: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....",
  I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.",
  Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
  Y: "-.--", Z: "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-",
  "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "!": "-.-.--", "/": "-..-.",
  "@": ".--.-.", "-": "-....-",
};

const MORSE_REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_MAP).map(([k, v]) => [v, k])
);

export function textToMorse(text: string): string {
  return text
    .toUpperCase()
    .trim()
    .split(/\s+/)
    .map((word) =>
      word
        .split("")
        .map((ch) => MORSE_MAP[ch] ?? "")
        .filter(Boolean)
        .join(" ")
    )
    .filter(Boolean)
    .join(" / ");
}

export function morseToText(morse: string): string {
  return morse
    .trim()
    .split(/\s*\/\s*|\s{3,}/)
    .map((word) =>
      word
        .trim()
        .split(/\s+/)
        .map((sym) => MORSE_REVERSE[sym] ?? "")
        .join("")
    )
    .join(" ");
}

export function toAsciiBinaryHex(
  text: string,
  format: "binary" | "hex" | "octal" | "decimal"
): string {
  const bytes = new TextEncoder().encode(text);
  return Array.from(bytes, (b) => {
    if (format === "binary") return b.toString(2).padStart(8, "0");
    if (format === "hex") return b.toString(16).toUpperCase().padStart(2, "0");
    if (format === "octal") return b.toString(8).padStart(3, "0");
    return String(b);
  }).join(" ");
}

export function fromAsciiBinaryHex(
  raw: string,
  format: "binary" | "hex" | "octal" | "decimal"
): { ok: boolean; text: string; error: string | null } {
  const tokens = raw.trim().split(/[\s,]+/).filter(Boolean);
  if (tokens.length === 0) return { ok: true, text: "", error: null };
  const radix = format === "binary" ? 2 : format === "hex" ? 16 : format === "octal" ? 8 : 10;
  const bytes: number[] = [];
  for (const tok of tokens) {
    const val = parseInt(tok, radix);
    if (!Number.isInteger(val) || val < 0 || val > 255) {
      return { ok: false, text: "", error: `Invalid ${format} byte token "${tok}".` };
    }
    bytes.push(val);
  }
  return {
    ok: true,
    text: new TextDecoder("utf-8", { fatal: false }).decode(new Uint8Array(bytes)),
    error: null,
  };
}

export function caesarShift(text: string, shift: number): string {
  const s = ((shift % 26) + 26) % 26;
  return text.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= "Z" ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base);
  });
}

export function rot47(text: string): string {
  return text.replace(/[\x21-\x7e]/g, (ch) =>
    String.fromCharCode(33 + ((ch.charCodeAt(0) - 33 + 47) % 94))
  );
}

export function toSlug(text: string, separator = "-", stripStopWords = false): string {
  const STOP = new Set(["a", "an", "the", "of", "in", "on", "for", "and", "or", "to", "with"]);
  const ascii = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  let words = ascii
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (stripStopWords) {
    words = words.filter((w) => !STOP.has(w));
  }
  return words.join(separator);
}

const FANCY_MAPS = {
  bold: ["𝐀".codePointAt(0)!, "𝐚".codePointAt(0)!, "𝟎".codePointAt(0)!],
  italic: ["𝑨".codePointAt(0)!, "𝒂".codePointAt(0)!, 48],
  monospace: ["𝙰".codePointAt(0)!, "𝚊".codePointAt(0)!, "𝟶".codePointAt(0)!],
  script: ["𝓐".codePointAt(0)!, "𝓪".codePointAt(0)!, 48],
};

export function styleUnicodeText(
  text: string,
  style: "bold" | "italic" | "monospace" | "script" | "strikethrough" | "smallcaps"
): string {
  if (style === "strikethrough") {
    return text
      .split("")
      .map((c) => (c === "\n" ? c : c + "\u0336"))
      .join("");
  }
  if (style === "smallcaps") {
    const sc: Record<string, string> = {
      a: "ᴀ", b: "ʙ", c: "ᴄ", d: "ᴅ", e: "ᴇ", f: "ғ", g: "ɢ", h: "ʜ", i: "ɪ",
      j: "ᴊ", k: "ᴋ", l: "ʟ", m: "ᴍ", n: "ɴ", o: "ᴏ", p: "ᴘ", q: "ǫ", r: "ʀ",
      s: "s", t: "ᴛ", u: "ᴜ", v: "ᴠ", w: "ᴡ", x: "x", y: "ʏ", z: "ᴢ",
    };
    return text.toLowerCase().replace(/[a-z]/g, (c) => sc[c] ?? c);
  }
  const [upperStart, lowerStart, digitStart] = FANCY_MAPS[style];
  return text.replace(/[A-Za-z0-9]/g, (ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCodePoint(upperStart + (code - 65));
    if (code >= 97 && code <= 122) return String.fromCodePoint(lowerStart + (code - 97));
    if (code >= 48 && code <= 57) return String.fromCodePoint(digitStart + (code - 48));
    return ch;
  });
}

export function upsideDownText(text: string): string {
  const map: Record<string, string> = {
    a: "ɐ", b: "q", c: "ɔ", d: "p", e: "ǝ", f: "ɟ", g: "ƃ", h: "ɥ", i: "ᴉ",
    j: "ɾ", k: "ʞ", l: "l", m: "ɯ", n: "u", o: "o", p: "d", q: "b", r: "ɹ",
    s: "s", t: "ʇ", u: "n", v: "ʌ", w: "ʍ", x: "x", y: "ʎ", z: "z",
    A: "∀", B: "𐐒", C: "Ɔ", D: "ᗡ", E: "Ǝ", F: "Ⅎ", G: "פ", H: "H", I: "I",
    J: "ſ", K: "ʞ", L: "˥", M: "W", N: "N", O: "O", P: "Ԁ", Q: "Ό", R: "ᴚ",
    S: "S", T: "⊥", U: "∩", V: "Λ", W: "M", X: "X", Y: "⅄", Z: "Z",
    "?": "¿", "!": "¡", ".": "˙", ",": "'", "(": ")", ")": "(",
  };
  return text
    .split("")
    .reverse()
    .map((c) => map[c] ?? c)
    .join("");
}

export function encodeHtmlEntities(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&amp;/g, "&");
}

export function htmlToMarkdownSimple(html: string): string {
  return html
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, "# $1\n\n")
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, "## $1\n\n")
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, "### $1\n\n")
    .replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, "**$2**")
    .replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, "*$2*")
    .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, "`$1`")
    .replace(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, "[$2]($1)")
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, "- $1\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function markdownToHtmlSimple(md: string): string {
  return md
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/^- (.+)$/gm, "<li>$1</li>")
    .replace(/(<li>[\s\S]*?<\/li>\n?)+/g, (m) => `<ul>\n${m}</ul>\n`)
    .replace(/^(?!<[hul])(.+)$/gm, "<p>$1</p>")
    .trim();
}

export function jsonToYamlSimple(value: unknown, indent = 0): string {
  const pad = "  ".repeat(indent);
  if (value === null) return "null";
  if (typeof value === "boolean" || typeof value === "number") return String(value);
  if (typeof value === "string") {
    if (/[:#\n"']/.test(value) || value === "") return JSON.stringify(value);
    return value;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    return value
      .map((item) => {
        if (typeof item === "object" && item !== null) {
          const inner = jsonToYamlSimple(item, indent + 1).trimStart();
          return `${pad}- ${inner}`;
        }
        return `${pad}- ${jsonToYamlSimple(item, indent + 1)}`;
      })
      .join("\n");
  }
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0) return "{}";
  return entries
    .map(([k, v]) => {
      if (typeof v === "object" && v !== null && (!Array.isArray(v) || v.length > 0)) {
        return `${pad}${k}:\n${jsonToYamlSimple(v, indent + 1)}`;
      }
      return `${pad}${k}: ${jsonToYamlSimple(v, indent + 1)}`;
    })
    .join("\n");
}

function parseYamlScalar(raw: string): unknown {
  const v = raw.trim();
  if (v === "true") return true;
  if (v === "false") return false;
  if (v === "null" || v === "~") return null;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1);
  }
  return v;
}

export function yamlToJsonSimple(rawYaml: string): { ok: boolean; json: string; error: string | null } {
  try {
    const lines = rawYaml
      .replace(/\r\n/g, "\n")
      .split("\n")
      .filter((l) => l.trim() && !l.trim().startsWith("#"));
    if (lines.length === 0) return { ok: true, json: "{}", error: null };

    const root: Record<string, unknown> = {};
    const stack: Array<{ indent: number; obj: Record<string, unknown>; lastArrayKey?: string }> = [
      { indent: -1, obj: root },
    ];

    for (const line of lines) {
      const indent = line.search(/\S/);
      const trimmed = line.trim();

      while (stack.length > 1 && indent <= stack[stack.length - 1].indent) {
        stack.pop();
      }
      const parent = stack[stack.length - 1];

      if (trimmed.startsWith("- ")) {
        const val = trimmed.slice(2).trim();
        const key = parent.lastArrayKey;
        if (key && Array.isArray(parent.obj[key])) {
          (parent.obj[key] as unknown[]).push(parseYamlScalar(val));
        }
        continue;
      }

      const colonIdx = trimmed.indexOf(":");
      if (colonIdx === -1) continue;
      const key = trimmed.slice(0, colonIdx).trim();
      const rest = trimmed.slice(colonIdx + 1).trim();

      if (rest === "") {
        // Peek next line style: array vs nested map
        parent.obj[key] = {};
        parent.lastArrayKey = key;
        const nextLineIdx = lines.indexOf(line) + 1;
        if (nextLineIdx < lines.length && lines[nextLineIdx].trim().startsWith("- ")) {
          parent.obj[key] = [];
        } else {
          stack.push({ indent, obj: parent.obj[key] as Record<string, unknown> });
        }
      } else {
        parent.obj[key] = parseYamlScalar(rest);
      }
    }

    return { ok: true, json: JSON.stringify(root, null, 2), error: null };
  } catch (err) {
    return {
      ok: false,
      json: "",
      error: err instanceof Error ? err.message : "Could not parse YAML.",
    };
  }
}

export function formatSqlSimple(sql: string): string {
  const keywords = [
    "SELECT", "FROM", "WHERE", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "JOIN",
    "ON", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET",
    "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM",
    "AND", "OR", "CREATE TABLE",
  ];
  let out = sql.replace(/\s+/g, " ").trim();
  for (const kw of keywords) {
    const re = new RegExp(`\\b${kw}\\b`, "gi");
    out = out.replace(re, kw);
  }
  const newlineKeywords = [
    "FROM", "WHERE", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "JOIN",
    "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "VALUES", "SET",
  ];
  for (const kw of newlineKeywords) {
    out = out.replace(new RegExp(`\\s+${kw}\\b`, "g"), `\n${kw}`);
  }
  out = out.replace(/\s+(AND|OR)\b/g, "\n  $1");
  return out;
}

export function minifyCssSimple(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

export function beautifyCssSimple(css: string): string {
  const min = minifyCssSimple(css);
  return min
    .replace(/\{/g, " {\n  ")
    .replace(/;/g, ";\n  ")
    .replace(/\s+\}/g, "\n}\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function jsObjectLiteralToJson(raw: string): { ok: boolean; json: string; error: string | null } {
  try {
    // Normalize JS-style unquoted keys, single-quoted strings, and trailing commas safely
    const replaced = raw
      .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "")
      .replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g, (_, inner) =>
        JSON.stringify(inner.replace(/\\'/g, "'"))
      )
      .replace(/([{,]\s*)([A-Za-z_$][\w$]*)(\s*:)/g, '$1"$2"$3')
      .replace(/,\s*([}\]])/g, "$1");
    const parsed = JSON.parse(replaced);
    return { ok: true, json: JSON.stringify(parsed, null, 2), error: null };
  } catch (err) {
    return {
      ok: false,
      json: "",
      error: err instanceof Error ? err.message : "Could not convert JS object literal to strict JSON.",
    };
  }
}

export function extractTokensFromText(
  text: string,
  kind: "emails" | "urls" | "hashtags" | "numbers"
): string[] {
  const patterns = {
    emails: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    urls: /https?:\/\/[^\s"'<>()]+/gi,
    hashtags: /#[a-zA-Z0-9_]+/g,
    numbers: /-?\d+(?:\.\d+)?/g,
  };
  return Array.from(new Set(text.match(patterns[kind]) ?? []));
}

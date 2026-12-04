export type SourceType = "website" | "book" | "journal";
export type CitationStyle = "apa" | "mla";

export interface CitationInput {
  style: CitationStyle;
  sourceType: SourceType;
  authors: string; // semicolon or newline separated
  title: string;
  publicationDate: string; // e.g., 2024 or 2024-05-12 or May 12, 2024
  publisherOrSite: string;
  url: string;
  volume?: string;
  issue?: string;
  pages?: string;
  accessDate?: string;
}

export interface FormattedCitation {
  reference: string;
  inTextParenthetical: string;
  inTextNarrative: string;
}

interface ParsedAuthor {
  first: string;
  last: string;
}

function parseSingleAuthor(raw: string): ParsedAuthor {
  const clean = raw.trim();
  if (!clean) return { first: "", last: "" };
  if (clean.includes(",")) {
    const [last, ...rest] = clean.split(",");
    return { last: last.trim(), first: rest.join(" ").trim() };
  }
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return { first: "", last: parts[0] };
  const last = parts[parts.length - 1];
  const first = parts.slice(0, -1).join(" ");
  return { first, last };
}

function parseAuthors(raw: string): ParsedAuthor[] {
  return raw
    .split(/[\n;]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(parseSingleAuthor);
}

function initialsFromFirst(first: string): string {
  return first
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((p) => `${p[0].toUpperCase()}.`)
    .join(" ");
}

function extractYear(dateStr: string): string {
  const m = dateStr.match(/\b(19|20)\d{2}\b/);
  return m ? m[0] : "";
}

function formatApaDate(dateStr: string): string {
  const raw = dateStr.trim();
  if (!raw) return "n.d.";
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    const d = new Date(`${raw}T00:00:00`);
    if (!Number.isNaN(d.getTime())) {
      const month = d.toLocaleString("en-US", { month: "long" });
      return `${iso[1]}, ${month} ${Number(iso[3])}`;
    }
  }
  return raw;
}

function formatMlaDate(dateStr: string): string {
  const raw = dateStr.trim();
  if (!raw) return "";
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    const d = new Date(`${raw}T00:00:00`);
    if (!Number.isNaN(d.getTime())) {
      const month = d.toLocaleString("en-US", { month: "short" });
      const mStr = month === "May" ? "May" : `${month}.`;
      return `${Number(iso[3])} ${mStr} ${iso[1]}`;
    }
  }
  return raw;
}

export function generateCitation(input: CitationInput): FormattedCitation {
  const authors = parseAuthors(input.authors);
  const title = input.title.trim() || "Untitled source";
  const pub = input.publisherOrSite.trim();
  const url = input.url.trim();
  const year = extractYear(input.publicationDate) || (input.publicationDate.trim() || "n.d.");

  if (input.style === "apa") {
    let authorPart = "";
    let inTextLead = "";
    if (authors.length === 0) {
      authorPart = pub ? `${pub}.` : `${title}.`;
      inTextLead = pub || `"${title}"`;
    } else {
      const formatted = authors.map((a) => {
        const init = a.first ? initialsFromFirst(a.first) : "";
        return init ? `${a.last}, ${init}` : a.last;
      });
      if (formatted.length === 1) {
        authorPart = formatted[0];
        inTextLead = authors[0].last;
      } else if (formatted.length === 2) {
        authorPart = `${formatted[0]}, & ${formatted[1]}`;
        inTextLead = `${authors[0].last} & ${authors[1].last}`;
      } else if (formatted.length <= 20) {
        authorPart = `${formatted.slice(0, -1).join(", ")}, & ${formatted[formatted.length - 1]}`;
        inTextLead = `${authors[0].last} et al.`;
      } else {
        authorPart = `${formatted.slice(0, 19).join(", ")}, ... ${formatted[formatted.length - 1]}`;
        inTextLead = `${authors[0].last} et al.`;
      }
      if (!authorPart.endsWith(".")) authorPart += ".";
    }

    const datePart = `(${formatApaDate(input.publicationDate)}).`;
    let bodyPart = "";
    if (input.sourceType === "journal") {
      const volIssue = [
        input.volume?.trim() ? input.volume.trim() : "",
        input.issue?.trim() ? `(${input.issue.trim()})` : "",
      ]
        .filter(Boolean)
        .join("");
      const container = [pub, volIssue, input.pages?.trim()].filter(Boolean).join(", ");
      bodyPart = `${title}. ${container ? `${container}.` : ""}`;
    } else if (input.sourceType === "book") {
      bodyPart = `${title}. ${pub ? `${pub}.` : ""}`;
    } else {
      bodyPart = `${title}. ${pub ? `${pub}.` : ""}`;
    }

    const urlPart = url ? ` ${url}` : "";
    const reference = [authorPart, datePart, bodyPart.trim()].filter(Boolean).join(" ") + urlPart;

    return {
      reference: reference.replace(/\s+/g, " ").trim(),
      inTextParenthetical: `(${inTextLead}, ${year})`,
      inTextNarrative: `${inTextLead} (${year})`,
    };
  }

  // MLA 9th Edition
  let mlaAuthor = "";
  let mlaInText = "";
  if (authors.length === 0) {
    mlaInText = `"${title}"`;
  } else if (authors.length === 1) {
    const a = authors[0];
    mlaAuthor = a.first ? `${a.last}, ${a.first}.` : `${a.last}.`;
    mlaInText = a.last;
  } else if (authors.length === 2) {
    const a1 = authors[0];
    const a2 = authors[1];
    const firstPart = a1.first ? `${a1.last}, ${a1.first}` : a1.last;
    const secondPart = a2.first ? `${a2.first} ${a2.last}` : a2.last;
    mlaAuthor = `${firstPart}, and ${secondPart}.`;
    mlaInText = `${a1.last} and ${a2.last}`;
  } else {
    const a1 = authors[0];
    mlaAuthor = a1.first ? `${a1.last}, ${a1.first}, et al.` : `${a1.last}, et al.`;
    mlaInText = `${a1.last} et al.`;
  }

  const mlaDate = formatMlaDate(input.publicationDate);
  const segments: string[] = [];
  if (mlaAuthor) segments.push(mlaAuthor);

  if (input.sourceType === "book") {
    segments.push(`${title}.`);
    const pubDate = [pub, mlaDate].filter(Boolean).join(", ");
    if (pubDate) segments.push(`${pubDate}.`);
  } else if (input.sourceType === "journal") {
    segments.push(`"${title}."`);
    const details: string[] = [];
    if (pub) details.push(pub);
    if (input.volume?.trim()) details.push(`vol. ${input.volume.trim()}`);
    if (input.issue?.trim()) details.push(`no. ${input.issue.trim()}`);
    if (mlaDate) details.push(mlaDate);
    if (input.pages?.trim()) details.push(`pp. ${input.pages.trim()}`);
    if (details.length > 0) segments.push(`${details.join(", ")}.`);
  } else {
    segments.push(`"${title}."`);
    const details: string[] = [];
    if (pub) details.push(pub);
    if (mlaDate) details.push(mlaDate);
    if (url) details.push(url.replace(/^https?:\/\//i, ""));
    if (details.length > 0) segments.push(`${details.join(", ")}.`);
    if (input.accessDate?.trim()) {
      segments.push(`Accessed ${formatMlaDate(input.accessDate)}.`);
    }
  }

  if (input.sourceType !== "website" && url) {
    segments.push(`${url}.`);
  }

  return {
    reference: segments.join(" ").replace(/\s+/g, " ").trim(),
    inTextParenthetical: input.pages?.trim()
      ? `(${mlaInText} ${input.pages.trim()})`
      : `(${mlaInText})`,
    inTextNarrative: mlaInText,
  };
}

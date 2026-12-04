"use client";

import { jsPDF } from "jspdf";
import { marked, type Tokens } from "marked";

export interface MarkdownPdfOptions {
  title: string;
  pageSize: "a4" | "letter";
  fontSize: number; // base body font pt (10, 11, 12)
  includePageNumbers: boolean;
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"');
}

export function generateMarkdownPdf(markdown: string, options: MarkdownPdfOptions): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: options.pageSize,
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 52;
  const marginTop = 56;
  const marginBottom = 56;
  const maxWidth = pageWidth - marginX * 2;
  const baseFont = options.fontSize;
  const lineH = baseFont * 1.48;

  let y = marginTop;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - marginBottom) {
      doc.addPage();
      y = marginTop;
    }
  };

  if (options.title.trim()) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(baseFont + 9);
    doc.setTextColor(15, 23, 42);
    const titleLines = doc.splitTextToSize(options.title.trim(), maxWidth) as string[];
    for (const line of titleLines) {
      ensureSpace(baseFont + 16);
      doc.text(line, marginX, y);
      y += baseFont + 14;
    }
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(1);
    doc.line(marginX, y - 4, pageWidth - marginX, y - 4);
    y += 14;
  }

  const tokens = marked.lexer(markdown);

  const writeWrappedText = (
    text: string,
    opts: {
      fontStyle?: "normal" | "bold" | "italic";
      fontName?: "helvetica" | "courier";
      size?: number;
      color?: [number, number, number];
      indent?: number;
      prefix?: string;
      extraGapAfter?: number;
    } = {}
  ) => {
    const size = opts.size ?? baseFont;
    const indent = opts.indent ?? 0;
    const step = size * 1.45;
    doc.setFont(opts.fontName ?? "helvetica", opts.fontStyle ?? "normal");
    doc.setFontSize(size);
    const [r, g, b] = opts.color ?? [30, 41, 59];
    doc.setTextColor(r, g, b);

    const content = stripInlineMarkdown(text);
    const wrapped = doc.splitTextToSize(content, maxWidth - indent) as string[];
    wrapped.forEach((line, idx) => {
      ensureSpace(step);
      if (idx === 0 && opts.prefix) {
        doc.text(opts.prefix, marginX + indent - 14, y);
      }
      doc.text(line, marginX + indent, y);
      y += step;
    });
    if (opts.extraGapAfter) {
      y += opts.extraGapAfter;
    }
  };

  const renderTokens = (list: Tokens.Generic[]) => {
    for (const token of list) {
      switch (token.type) {
        case "heading": {
          const h = token as Tokens.Heading;
          const sizeMap: Record<number, number> = {
            1: baseFont + 8,
            2: baseFont + 5,
            3: baseFont + 2.5,
            4: baseFont + 1,
          };
          const size = sizeMap[h.depth] ?? baseFont;
          y += 6;
          writeWrappedText(h.text, {
            fontStyle: "bold",
            size,
            color: [15, 23, 42],
            extraGapAfter: 4,
          });
          break;
        }
        case "paragraph": {
          const p = token as Tokens.Paragraph;
          writeWrappedText(p.text, { extraGapAfter: 8 });
          break;
        }
        case "list": {
          const listTok = token as Tokens.List;
          listTok.items.forEach((item, idx) => {
            const prefix = listTok.ordered ? `${idx + 1}.` : "•";
            const cleanItem = item.text.split("\n")[0] ?? item.text;
            writeWrappedText(cleanItem, {
              indent: 18,
              prefix,
              extraGapAfter: 3,
            });
          });
          y += 6;
          break;
        }
        case "blockquote": {
          const bq = token as Tokens.Blockquote;
          const text = stripInlineMarkdown(bq.text || "");
          const wrapped = doc.splitTextToSize(text, maxWidth - 20) as string[];
          const blockH = wrapped.length * lineH + 6;
          ensureSpace(blockH);
          doc.setDrawColor(59, 130, 246);
          doc.setLineWidth(2.5);
          doc.line(marginX + 4, y - baseFont + 2, marginX + 4, y + (wrapped.length - 1) * lineH + 4);
          writeWrappedText(text, {
            fontStyle: "italic",
            color: [71, 85, 105],
            indent: 16,
            extraGapAfter: 8,
          });
          break;
        }
        case "code": {
          const codeTok = token as Tokens.Code;
          const rawLines = codeTok.text.split("\n");
          doc.setFont("courier", "normal");
          doc.setFontSize(Math.max(8.5, baseFont - 1.5));
          const codeLineH = Math.max(12, (baseFont - 1.5) * 1.4);
          const wrappedLines: string[] = [];
          for (const rl of rawLines) {
            const parts = doc.splitTextToSize(rl || " ", maxWidth - 20) as string[];
            wrappedLines.push(...parts);
          }
          const boxHeight = wrappedLines.length * codeLineH + 16;
          if (boxHeight < pageHeight - marginTop - marginBottom) {
            ensureSpace(boxHeight);
            doc.setFillColor(244, 244, 245);
            doc.roundedRect(marginX, y - 10, maxWidth, boxHeight, 4, 4, "F");
          }
          doc.setTextColor(24, 24, 27);
          y += 4;
          for (const cl of wrappedLines) {
            ensureSpace(codeLineH);
            doc.text(cl, marginX + 10, y);
            y += codeLineH;
          }
          y += 12;
          break;
        }
        case "table": {
          const tbl = token as Tokens.Table;
          const cols = tbl.header.length || 1;
          const colW = maxWidth / cols;
          ensureSpace(lineH * 2);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(baseFont - 0.5);
          doc.setTextColor(15, 23, 42);
          tbl.header.forEach((cell, cIdx) => {
            const txt = stripInlineMarkdown(cell.text).slice(0, 40);
            doc.text(txt, marginX + cIdx * colW + 4, y);
          });
          y += 5;
          doc.setDrawColor(203, 213, 225);
          doc.setLineWidth(0.75);
          doc.line(marginX, y, pageWidth - marginX, y);
          y += lineH - 2;

          doc.setFont("helvetica", "normal");
          doc.setTextColor(51, 65, 85);
          for (const row of tbl.rows) {
            ensureSpace(lineH);
            row.forEach((cell, cIdx) => {
              const txt = stripInlineMarkdown(cell.text).slice(0, 40);
              doc.text(txt, marginX + cIdx * colW + 4, y);
            });
            y += lineH;
          }
          y += 8;
          break;
        }
        case "hr": {
          ensureSpace(16);
          doc.setDrawColor(212, 212, 216);
          doc.setLineWidth(0.75);
          doc.line(marginX, y, pageWidth - marginX, y);
          y += 14;
          break;
        }
        case "space":
          break;
        default: {
          if ("text" in token && typeof token.text === "string" && token.text.trim()) {
            writeWrappedText(token.text, { extraGapAfter: 6 });
          }
        }
      }
    }
  };

  renderTokens(tokens);

  if (options.includePageNumbers) {
    const total = doc.getNumberOfPages();
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(113, 113, 122);
    for (let i = 1; i <= total; i++) {
      doc.setPage(i);
      doc.text(`Page ${i} of ${total}`, pageWidth - marginX, pageHeight - 26, {
        align: "right",
      });
    }
  }

  const safeFile =
    (options.title.trim() || "study-notes")
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-|-$/g, "") || "study-notes";

  doc.save(`${safeFile}.pdf`);
}

import { jsPDF } from "jspdf";

export type ResumeTemplate = "classic" | "modern" | "compact";
export type ResumeFont = "helvetica" | "times";
export type ResumePaperSize = "a4" | "letter";

export interface ResumeEducation {
  id: string;
  institution: string;
  degree: string;
  dateRange: string;
  location: string;
  gpa: string;
  details: string;
}

export interface ResumeExperience {
  id: string;
  role: string;
  company: string;
  location: string;
  dateRange: string;
  bullets: string;
}

export interface ResumeProject {
  id: string;
  name: string;
  stackOrRole: string;
  dateOrLink: string;
  bullets: string;
}

export interface ResumeSkillGroup {
  id: string;
  category: string;
  items: string;
}

export interface ResumeData {
  template: ResumeTemplate;
  font: ResumeFont;
  pageSize: ResumePaperSize;
  accentHex: string;
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  links: string;
  summary: string;
  experience: ResumeExperience[];
  projects: ResumeProject[];
  education: ResumeEducation[];
  skills: ResumeSkillGroup[];
  certifications: string;
}

export interface AtsCheckResult {
  score: number;
  passed: string[];
  suggestions: string[];
  estimatedWords: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return [24, 24, 27];
}

export function splitBullets(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*[•\-*]\s*/, "").trim())
    .filter(Boolean);
}

/**
 * Evaluates a resume draft against common ATS parsing and recruiter readability criteria.
 */
export function evaluateResumeAts(data: ResumeData): AtsCheckResult {
  const passed: string[] = [];
  const suggestions: string[] = [];
  let score = 0;

  if (data.fullName.trim().length >= 2) {
    score += 10;
  } else {
    suggestions.push("Add your full name at the top.");
  }

  const hasEmail = /\S+@\S+\.\S+/.test(data.email);
  const hasPhone = data.phone.trim().length >= 7;
  if (hasEmail && hasPhone) {
    score += 15;
    passed.push("Email and phone contact info look parseable.");
  } else {
    if (hasEmail || hasPhone) score += 8;
    suggestions.push("Include both a valid email address and phone number.");
  }

  if (data.links.trim().length > 0) {
    score += 5;
    passed.push("Portfolio / LinkedIn / GitHub link included.");
  } else {
    suggestions.push("Add a LinkedIn, GitHub, or portfolio link.");
  }

  const summaryWords = data.summary.trim() ? data.summary.trim().split(/\s+/).length : 0;
  if (summaryWords >= 15 && summaryWords <= 85) {
    score += 15;
    passed.push("Concise professional summary (15-85 words).");
  } else if (summaryWords > 0) {
    score += 8;
    suggestions.push(
      summaryWords < 15
        ? "Expand your summary to 2-3 crisp sentences highlighting role focus."
        : "Trim your summary under 85 words for faster recruiter scanning."
    );
  } else {
    suggestions.push("Add a 2-3 sentence summary tailored to your target role.");
  }

  const hasEdu = data.education.some((e) => e.institution.trim() || e.degree.trim());
  if (hasEdu) {
    score += 15;
    passed.push("Education section present with institution & degree.");
  } else {
    suggestions.push("Add at least one Education entry.");
  }

  const expBullets = data.experience.flatMap((e) => splitBullets(e.bullets));
  const projBullets = data.projects.flatMap((p) => splitBullets(p.bullets));
  const allBullets = [...expBullets, ...projBullets];

  if (allBullets.length >= 3) {
    score += 15;
    passed.push(`${allBullets.length} bullet points across experience/projects.`);
  } else {
    if (allBullets.length > 0) score += 7;
    suggestions.push("Add at least 3 impact bullets under Experience or Projects.");
  }

  const quantifiedCount = allBullets.filter((b) => /\d+(%|\+|x|k|m|\b)/i.test(b)).length;
  if (quantifiedCount >= 2) {
    score += 15;
    passed.push(`${quantifiedCount} bullets include measurable numbers/metrics.`);
  } else {
    if (quantifiedCount === 1) score += 8;
    suggestions.push("Quantify impact in 2+ bullets (e.g. 'Reduced load time by 35%').");
  }

  const hasSkills = data.skills.some((s) => s.items.trim().length > 0);
  if (hasSkills) {
    score += 10;
    passed.push("Dedicated skills section with keyword grouping.");
  } else {
    suggestions.push("List relevant technical or domain skills for ATS keyword matching.");
  }

  const textBlob = [
    data.fullName,
    data.headline,
    data.summary,
    ...data.experience.map((e) => `${e.role} ${e.company} ${e.bullets}`),
    ...data.projects.map((p) => `${p.name} ${p.stackOrRole} ${p.bullets}`),
    ...data.education.map((e) => `${e.institution} ${e.degree} ${e.details}`),
    ...data.skills.map((s) => `${s.category} ${s.items}`),
    data.certifications,
  ]
    .join(" ")
    .trim();

  const estimatedWords = textBlob ? textBlob.split(/\s+/).filter(Boolean).length : 0;

  return {
    score: Math.min(100, score),
    passed,
    suggestions,
    estimatedWords,
  };
}

/**
 * Generates and downloads a selectable-text, single-column ATS-compliant PDF resume using jsPDF.
 */
export function buildResumePdfBlob(data: ResumeData): Blob {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: data.pageSize,
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const isCompact = data.template === "compact";
  const marginX = isCompact ? 13 : 16;
  const topMargin = isCompact ? 13 : 16;
  const bottomMargin = isCompact ? 13 : 16;
  const contentWidth = pageWidth - marginX * 2;
  const font = data.font;
  const accent = data.template === "classic" ? ([24, 24, 27] as [number, number, number]) : hexToRgb(data.accentHex);

  const bodySize = isCompact ? 9.5 : 10;
  const lineHeight = isCompact ? 4.2 : 4.6;
  const sectionGap = isCompact ? 4.5 : 6;

  let y = topMargin;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - bottomMargin) {
      doc.addPage();
      y = topMargin;
    }
  };

  const drawWrapped = (
    text: string,
    x: number,
    maxW: number,
    size: number,
    style: "normal" | "bold" | "italic" = "normal",
    color: [number, number, number] = [39, 39, 42],
    lh = lineHeight
  ) => {
    doc.setFont(font, style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxW) as string[];
    for (const line of lines) {
      ensureSpace(lh + 1);
      doc.text(line, x, y);
      y += lh;
    }
  };

  const drawSectionHeader = (title: string) => {
    ensureSpace(10);
    y += sectionGap * 0.45;
    doc.setFont(font, "bold");
    doc.setFontSize(isCompact ? 10.5 : 11);
    doc.setTextColor(...accent);
    doc.text(title.toUpperCase(), marginX, y);
    y += 1.6;
    doc.setDrawColor(...accent);
    doc.setLineWidth(data.template === "modern" ? 0.45 : 0.3);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += isCompact ? 4.2 : 4.8;
  };

  // Header
  const displayName = data.fullName.trim() || "Your Name";
  doc.setFont(font, "bold");
  doc.setFontSize(isCompact ? 18 : 20);
  const titleColor: [number, number, number] = data.template === "modern" ? accent : [15, 23, 42];
  doc.setTextColor(titleColor[0], titleColor[1], titleColor[2]);

  if (data.template === "classic") {
    doc.text(displayName, pageWidth / 2, y, { align: "center" });
    y += 6;
    if (data.headline.trim()) {
      doc.setFont(font, "normal");
      doc.setFontSize(10.5);
      doc.setTextColor(82, 82, 91);
      doc.text(data.headline.trim(), pageWidth / 2, y, { align: "center" });
      y += 5;
    }
    const contactParts = [
      data.email.trim(),
      data.phone.trim(),
      data.location.trim(),
      ...data.links
        .split(/[|\n,]/)
        .map((s) => s.trim())
        .filter(Boolean),
    ].filter(Boolean);

    if (contactParts.length > 0) {
      doc.setFont(font, "normal");
      doc.setFontSize(9);
      doc.setTextColor(63, 63, 70);
      const wrapped = doc.splitTextToSize(contactParts.join("  |  "), contentWidth) as string[];
      for (const line of wrapped) {
        doc.text(line, pageWidth / 2, y, { align: "center" });
        y += 4;
      }
    }
    y += 1.5;
  } else {
    doc.text(displayName, marginX, y);
    y += 5.8;
    if (data.headline.trim()) {
      doc.setFont(font, "normal");
      doc.setFontSize(10.5);
      doc.setTextColor(63, 63, 70);
      doc.text(data.headline.trim(), marginX, y);
      y += 4.8;
    }
    const contactParts = [
      data.email.trim(),
      data.phone.trim(),
      data.location.trim(),
      ...data.links
        .split(/[|\n,]/)
        .map((s) => s.trim())
        .filter(Boolean),
    ].filter(Boolean);

    if (contactParts.length > 0) {
      drawWrapped(
        contactParts.join("  |  "),
        marginX,
        contentWidth,
        9,
        "normal",
        [82, 82, 91],
        4
      );
    }
    y += 1;
  }

  // Summary
  if (data.summary.trim()) {
    drawSectionHeader("Summary");
    drawWrapped(data.summary.trim(), marginX, contentWidth, bodySize, "normal", [39, 39, 42]);
  }

  // Experience
  const validExp = data.experience.filter(
    (e) => e.role.trim() || e.company.trim() || e.bullets.trim()
  );
  if (validExp.length > 0) {
    drawSectionHeader("Experience");
    for (const item of validExp) {
      ensureSpace(12);
      const leftTitle = [item.role.trim(), item.company.trim()].filter(Boolean).join(" — ");
      const rightMeta = [item.dateRange.trim(), item.location.trim()].filter(Boolean).join(" | ");

      doc.setFont(font, "bold");
      doc.setFontSize(bodySize + 0.3);
      doc.setTextColor(15, 23, 42);
      doc.text(leftTitle || "Role", marginX, y);

      if (rightMeta) {
        doc.setFont(font, "normal");
        doc.setFontSize(9);
        doc.setTextColor(82, 82, 91);
        doc.text(rightMeta, pageWidth - marginX, y, { align: "right" });
      }
      y += lineHeight;

      const bullets = splitBullets(item.bullets);
      for (const bullet of bullets) {
        ensureSpace(lineHeight + 1);
        doc.setFont(font, "normal");
        doc.setFontSize(bodySize);
        doc.setTextColor(39, 39, 42);
        doc.text("•", marginX + 1.5, y);
        drawWrapped(bullet, marginX + 5, contentWidth - 5, bodySize, "normal", [39, 39, 42]);
      }
      y += 2;
    }
  }

  // Projects
  const validProjects = data.projects.filter(
    (p) => p.name.trim() || p.bullets.trim()
  );
  if (validProjects.length > 0) {
    drawSectionHeader("Projects");
    for (const proj of validProjects) {
      ensureSpace(12);
      const titleText = proj.name.trim() || "Project";
      const stackText = proj.stackOrRole.trim() ? ` (${proj.stackOrRole.trim()})` : "";

      doc.setFont(font, "bold");
      doc.setFontSize(bodySize + 0.2);
      doc.setTextColor(15, 23, 42);
      const fullLeft = `${titleText}${stackText}`;
      doc.text(fullLeft, marginX, y);

      if (proj.dateOrLink.trim()) {
        doc.setFont(font, "normal");
        doc.setFontSize(9);
        doc.setTextColor(82, 82, 91);
        doc.text(proj.dateOrLink.trim(), pageWidth - marginX, y, { align: "right" });
      }
      y += lineHeight;

      const bullets = splitBullets(proj.bullets);
      for (const bullet of bullets) {
        ensureSpace(lineHeight + 1);
        doc.setFont(font, "normal");
        doc.setFontSize(bodySize);
        doc.setTextColor(39, 39, 42);
        doc.text("•", marginX + 1.5, y);
        drawWrapped(bullet, marginX + 5, contentWidth - 5, bodySize, "normal", [39, 39, 42]);
      }
      y += 2;
    }
  }

  // Education
  const validEdu = data.education.filter(
    (e) => e.institution.trim() || e.degree.trim()
  );
  if (validEdu.length > 0) {
    drawSectionHeader("Education");
    for (const edu of validEdu) {
      ensureSpace(11);
      doc.setFont(font, "bold");
      doc.setFontSize(bodySize + 0.2);
      doc.setTextColor(15, 23, 42);
      doc.text(edu.institution.trim() || "Institution", marginX, y);

      const rightMeta = [edu.dateRange.trim(), edu.location.trim()].filter(Boolean).join(" | ");
      if (rightMeta) {
        doc.setFont(font, "normal");
        doc.setFontSize(9);
        doc.setTextColor(82, 82, 91);
        doc.text(rightMeta, pageWidth - marginX, y, { align: "right" });
      }
      y += lineHeight;

      const degreeLine = [edu.degree.trim(), edu.gpa.trim() ? `GPA/Grade: ${edu.gpa.trim()}` : ""]
        .filter(Boolean)
        .join("  |  ");
      if (degreeLine) {
        drawWrapped(degreeLine, marginX, contentWidth, bodySize, "italic", [63, 63, 70]);
      }
      if (edu.details.trim()) {
        drawWrapped(edu.details.trim(), marginX, contentWidth, bodySize - 0.3, "normal", [63, 63, 70]);
      }
      y += 1.5;
    }
  }

  // Skills
  const validSkills = data.skills.filter((s) => s.items.trim());
  if (validSkills.length > 0) {
    drawSectionHeader("Skills");
    for (const group of validSkills) {
      const prefix = group.category.trim() ? `${group.category.trim()}: ` : "";
      const lineText = `${prefix}${group.items.trim()}`;
      drawWrapped(lineText, marginX, contentWidth, bodySize, "normal", [39, 39, 42]);
      y += 0.6;
    }
  }

  // Certifications & Achievements
  const certLines = splitBullets(data.certifications);
  if (certLines.length > 0) {
    drawSectionHeader("Certifications & Achievements");
    for (const line of certLines) {
      ensureSpace(lineHeight + 1);
      doc.setFont(font, "normal");
      doc.setFontSize(bodySize);
      doc.setTextColor(39, 39, 42);
      doc.text("•", marginX + 1.5, y);
      drawWrapped(line, marginX + 5, contentWidth - 5, bodySize, "normal", [39, 39, 42]);
    }
  }

  return doc.output("blob");
}

export function buildPlainTextResume(data: ResumeData): string {
  const parts: string[] = [];
  parts.push(data.fullName.trim() || "Your Name");
  if (data.headline.trim()) parts.push(data.headline.trim());
  const contact = [data.email, data.phone, data.location, data.links]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(" | ");
  if (contact) parts.push(contact);

  if (data.summary.trim()) {
    parts.push("", "SUMMARY", data.summary.trim());
  }

  const validExp = data.experience.filter((e) => e.role.trim() || e.company.trim());
  if (validExp.length > 0) {
    parts.push("", "EXPERIENCE");
    for (const e of validExp) {
      parts.push(`${e.role} — ${e.company} (${e.dateRange}${e.location ? `, ${e.location}` : ""})`);
      for (const b of splitBullets(e.bullets)) parts.push(`- ${b}`);
    }
  }

  const validProj = data.projects.filter((p) => p.name.trim());
  if (validProj.length > 0) {
    parts.push("", "PROJECTS");
    for (const p of validProj) {
      parts.push(`${p.name}${p.stackOrRole ? ` (${p.stackOrRole})` : ""}${p.dateOrLink ? ` | ${p.dateOrLink}` : ""}`);
      for (const b of splitBullets(p.bullets)) parts.push(`- ${b}`);
    }
  }

  const validEdu = data.education.filter((e) => e.institution.trim() || e.degree.trim());
  if (validEdu.length > 0) {
    parts.push("", "EDUCATION");
    for (const e of validEdu) {
      parts.push(`${e.institution} — ${e.degree} (${e.dateRange})${e.gpa ? ` | GPA: ${e.gpa}` : ""}`);
      if (e.details.trim()) parts.push(e.details.trim());
    }
  }

  const validSkills = data.skills.filter((s) => s.items.trim());
  if (validSkills.length > 0) {
    parts.push("", "SKILLS");
    for (const s of validSkills) {
      parts.push(`${s.category ? `${s.category}: ` : ""}${s.items}`);
    }
  }

  const certs = splitBullets(data.certifications);
  if (certs.length > 0) {
    parts.push("", "CERTIFICATIONS & ACHIEVEMENTS");
    for (const c of certs) parts.push(`- ${c}`);
  }

  return parts.join("\n");
}

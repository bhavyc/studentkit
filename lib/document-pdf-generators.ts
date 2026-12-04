"use client";

import { jsPDF } from "jspdf";

export interface AssignmentCoverData {
  institution: string;
  department: string;
  courseCode: string;
  courseName: string;
  assignmentTitle: string;
  subtitle: string;
  studentName: string;
  studentId: string;
  instructorName: string;
  submissionDate: string;
  academicTerm: string;
  template: "classic" | "modern" | "bordered";
  pageSize: "a4" | "letter";
  accentHex: string;
}

export interface ProjectCoverData {
  institution: string;
  department: string;
  degreeProgram: string;
  projectType: string;
  projectTitle: string;
  subtitle: string;
  teamMembers: { name: string; id: string }[];
  supervisorName: string;
  supervisorTitle: string;
  academicYear: string;
  submissionDate: string;
  template: "formal" | "modern";
  pageSize: "a4" | "letter";
  accentHex: string;
}

export interface CertificateData {
  certType: string;
  recipientName: string;
  achievementLine: string;
  eventOrCourse: string;
  organization: string;
  issueDate: string;
  signatory1Name: string;
  signatory1Title: string;
  signatory2Name: string;
  signatory2Title: string;
  serialId: string;
  borderStyle: "classic-gold" | "modern-blue" | "minimal-slate";
}

export interface AcknowledgementData {
  heading: string;
  body: string;
  studentName: string;
  studentId: string;
  date: string;
  place: string;
  pageSize: "a4" | "letter";
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return [37, 99, 235];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return [37, 99, 235];
  return [r, g, b];
}

export function downloadAssignmentCoverPdf(data: AssignmentCoverData): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: data.pageSize });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  const [ar, ag, ab] = hexToRgb(data.accentHex);

  if (data.template === "bordered") {
    doc.setDrawColor(ar, ag, ab);
    doc.setLineWidth(2.5);
    doc.rect(32, 32, w - 64, h - 64);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.8);
    doc.rect(40, 40, w - 80, h - 80);
  } else if (data.template === "modern") {
    doc.setFillColor(ar, ag, ab);
    doc.rect(0, 0, 18, h, "F");
  } else {
    doc.setDrawColor(30, 41, 59);
    doc.setLineWidth(1.5);
    doc.rect(42, 42, w - 84, h - 84);
  }

  const centerX = data.template === "modern" ? w / 2 + 6 : w / 2;
  let y = 105;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  const instLines = doc.splitTextToSize(data.institution || "University / Institution", w - 140) as string[];
  instLines.forEach((line) => {
    doc.text(line.toUpperCase(), centerX, y, { align: "center" });
    y += 24;
  });

  if (data.department.trim()) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(71, 85, 105);
    doc.text(data.department.trim(), centerX, y + 2, { align: "center" });
    y += 26;
  }

  doc.setDrawColor(ar, ag, ab);
  doc.setLineWidth(2);
  doc.line(centerX - 70, y + 6, centerX + 70, y + 6);
  y += 58;

  if (data.courseCode.trim() || data.courseName.trim()) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(ar, ag, ab);
    const courseLabel = [data.courseCode.trim(), data.courseName.trim()]
      .filter(Boolean)
      .join(" — ");
    doc.text(courseLabel, centerX, y, { align: "center" });
    y += 38;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(
    data.assignmentTitle || "Assignment Title",
    w - 150
  ) as string[];
  titleLines.forEach((line) => {
    doc.text(line, centerX, y, { align: "center" });
    y += 32;
  });

  if (data.subtitle.trim()) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(100, 116, 139);
    const subLines = doc.splitTextToSize(data.subtitle.trim(), w - 160) as string[];
    subLines.forEach((line) => {
      doc.text(line, centerX, y + 6, { align: "center" });
      y += 18;
    });
  }

  // Details card near bottom
  const boxY = h - 270;
  const boxX = data.template === "modern" ? 78 : 74;
  const boxW = w - (data.template === "modern" ? 136 : 148);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(1);
  doc.roundedRect(boxX, boxY, boxW, 175, 6, 6, "FD");

  const rows: [string, string][] = [
    ["Submitted By", data.studentName || "—"],
    ["Student ID / Roll No.", data.studentId || "—"],
    ["Submitted To", data.instructorName || "—"],
    ["Academic Term", data.academicTerm || "—"],
    ["Submission Date", data.submissionDate || "—"],
  ];

  let ry = boxY + 34;
  rows.forEach(([label, val]) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`${label}:`, boxX + 22, ry);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(val, boxX + 165, ry);
    ry += 28;
  });

  doc.save("assignment-cover-page.pdf");
}

export function downloadProjectCoverPdf(data: ProjectCoverData): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: data.pageSize });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  const [ar, ag, ab] = hexToRgb(data.accentHex);

  if (data.template === "formal") {
    doc.setDrawColor(30, 41, 59);
    doc.setLineWidth(2);
    doc.rect(36, 36, w - 72, h - 72);
    doc.setDrawColor(ar, ag, ab);
    doc.setLineWidth(0.8);
    doc.rect(43, 43, w - 86, h - 86);
  } else {
    doc.setFillColor(ar, ag, ab);
    doc.rect(0, 0, w, 12, "F");
  }

  let y = 96;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(ar, ag, ab);
  doc.text((data.projectType || "PROJECT REPORT").toUpperCase(), w / 2, y, {
    align: "center",
  });
  y += 34;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(23);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(
    data.projectTitle || "Project Title",
    w - 140
  ) as string[];
  titleLines.forEach((line) => {
    doc.text(line, w / 2, y, { align: "center" });
    y += 30;
  });

  if (data.subtitle.trim()) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(12);
    doc.setTextColor(100, 116, 139);
    const subLines = doc.splitTextToSize(data.subtitle.trim(), w - 160) as string[];
    subLines.forEach((line) => {
      doc.text(line, w / 2, y + 6, { align: "center" });
      y += 18;
    });
  }

  y += 28;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(71, 85, 105);
  doc.text("Submitted in partial fulfillment of the requirements for", w / 2, y, {
    align: "center",
  });
  y += 20;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(data.degreeProgram || "Bachelor of Science", w / 2, y, { align: "center" });

  // Team & Supervisor
  y += 54;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(1);
  doc.line(80, y, w - 80, y);
  y += 30;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(ar, ag, ab);
  doc.text("SUBMITTED BY", w / 2, y, { align: "center" });
  y += 22;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  const members = data.teamMembers.filter((m) => m.name.trim());
  if (members.length === 0) {
    doc.text("Student Name (ID)", w / 2, y, { align: "center" });
    y += 20;
  } else {
    members.forEach((m) => {
      const line = m.id.trim() ? `${m.name.trim()} (${m.id.trim()})` : m.name.trim();
      doc.text(line, w / 2, y, { align: "center" });
      y += 20;
    });
  }

  if (data.supervisorName.trim()) {
    y += 18;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(ar, ag, ab);
    doc.text("UNDER THE SUPERVISION OF", w / 2, y, { align: "center" });
    y += 20;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(data.supervisorName.trim(), w / 2, y, { align: "center" });
    if (data.supervisorTitle.trim()) {
      y += 16;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10.5);
      doc.setTextColor(100, 116, 139);
      doc.text(data.supervisorTitle.trim(), w / 2, y, { align: "center" });
    }
  }

  // Footer institution block
  const footY = h - 115;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text((data.department || "Department").toUpperCase(), w / 2, footY, {
    align: "center",
  });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text((data.institution || "University").toUpperCase(), w / 2, footY + 20, {
    align: "center",
  });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    [data.academicYear, data.submissionDate].filter(Boolean).join(" · "),
    w / 2,
    footY + 42,
    { align: "center" }
  );

  doc.save("project-report-cover.pdf");
}

export function downloadCertificatePdf(data: CertificateData): void {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  const palette =
    data.borderStyle === "classic-gold"
      ? { primary: [180, 130, 35] as [number, number, number], dark: [30, 41, 59] as [number, number, number] }
      : data.borderStyle === "modern-blue"
        ? { primary: [37, 99, 235] as [number, number, number], dark: [15, 23, 42] as [number, number, number] }
        : { primary: [63, 63, 70] as [number, number, number], dark: [24, 24, 27] as [number, number, number] };

  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, w, h, "F");

  doc.setDrawColor(...palette.primary);
  doc.setLineWidth(4);
  doc.rect(28, 28, w - 56, h - 56);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(1);
  doc.rect(38, 38, w - 76, h - 76);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...palette.primary);
  doc.text((data.organization || "ACADEMIC INSTITUTION").toUpperCase(), w / 2, 95, {
    align: "center",
  });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(34);
  doc.setTextColor(...palette.dark);
  doc.text((data.certType || "Certificate of Achievement").toUpperCase(), w / 2, 150, {
    align: "center",
  });

  doc.setDrawColor(...palette.primary);
  doc.setLineWidth(1.5);
  doc.line(w / 2 - 110, 168, w / 2 + 110, 168);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.setTextColor(100, 116, 139);
  doc.text("This certificate is proudly presented to", w / 2, 210, { align: "center" });

  doc.setFont("times", "bolditalic");
  doc.setFontSize(36);
  doc.setTextColor(15, 23, 42);
  doc.text(data.recipientName || "Recipient Name", w / 2, 265, { align: "center" });

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.8);
  doc.line(w / 2 - 180, 278, w / 2 + 180, 278);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.setTextColor(71, 85, 105);
  const bodyLines = doc.splitTextToSize(
    `${data.achievementLine || "for successfully completing"} ${data.eventOrCourse || ""}`.trim(),
    w - 220
  ) as string[];
  let bodyY = 315;
  bodyLines.forEach((line) => {
    doc.text(line, w / 2, bodyY, { align: "center" });
    bodyY += 20;
  });

  // Signatures
  const sigY = h - 115;
  if (data.signatory1Name.trim()) {
    doc.setDrawColor(148, 163, 184);
    doc.line(120, sigY, 290, sigY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(data.signatory1Name, 205, sigY + 18, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text(data.signatory1Title, 205, sigY + 32, { align: "center" });
  }

  if (data.signatory2Name.trim()) {
    doc.setDrawColor(148, 163, 184);
    doc.line(w - 290, sigY, w - 120, sigY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(data.signatory2Name, w - 205, sigY + 18, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text(data.signatory2Title, w - 205, sigY + 32, { align: "center" });
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Issued: ${data.issueDate || "—"}`, w / 2, sigY + 18, { align: "center" });
  if (data.serialId.trim()) {
    doc.text(`ID: ${data.serialId.trim()}`, w / 2, sigY + 32, { align: "center" });
  }

  doc.save("certificate.pdf");
}

export function downloadAcknowledgementPdf(data: AcknowledgementData): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: data.pageSize });
  const w = doc.internal.pageSize.getWidth();
  const margin = 72;
  const maxWidth = w - margin * 2;

  let y = 96;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text((data.heading || "ACKNOWLEDGEMENT").toUpperCase(), w / 2, y, {
    align: "center",
  });

  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(1.5);
  doc.line(w / 2 - 48, y + 10, w / 2 + 48, y + 10);

  y += 52;
  doc.setFont("times", "normal");
  doc.setFontSize(12.5);
  doc.setTextColor(30, 41, 59);

  const paragraphs = data.body.split(/\n\s*\n/);
  for (const para of paragraphs) {
    const wrapped = doc.splitTextToSize(para.trim(), maxWidth) as string[];
    wrapped.forEach((line) => {
      doc.text(line, margin, y);
      y += 20;
    });
    y += 12;
  }

  y += 30;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  if (data.studentName.trim()) {
    doc.text(data.studentName.trim(), w - margin, y, { align: "right" });
    y += 16;
  }
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(100, 116, 139);
  if (data.studentId.trim()) {
    doc.text(`ID: ${data.studentId.trim()}`, w - margin, y, { align: "right" });
    y += 16;
  }
  const metaLeft = [data.place.trim(), data.date.trim()].filter(Boolean).join(" · ");
  if (metaLeft) {
    doc.text(metaLeft, margin, y);
  }

  doc.save("acknowledgement.pdf");
}

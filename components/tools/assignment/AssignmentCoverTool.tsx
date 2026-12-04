"use client";

import { useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import {
  downloadAssignmentCoverPdf,
  type AssignmentCoverData,
} from "@/lib/document-pdf-generators";

const INITIAL_DATA: AssignmentCoverData = {
  institution: "National Institute of Technology",
  department: "Department of Computer Science & Engineering",
  courseCode: "CS-302",
  courseName: "Operating Systems",
  assignmentTitle: "CPU Scheduling & Deadlock Avoidance Analysis",
  subtitle: "Assignment 02 — Comparative Case Study",
  studentName: "Aarav Sharma",
  studentId: "2024CS1042",
  instructorName: "Dr. Elena Vance",
  submissionDate: "December 10, 2026",
  academicTerm: "Fall 2026",
  template: "modern",
  pageSize: "a4",
  accentHex: "#2563eb",
};

export function AssignmentCoverTool() {
  const [data, setData] = useState<AssignmentCoverData>(INITIAL_DATA);

  const update = <K extends keyof AssignmentCoverData>(
    key: K,
    val: AssignmentCoverData[K]
  ) => setData((prev) => ({ ...prev, [key]: val }));

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Template Style
            </label>
            <select
              value={data.template}
              onChange={(e) =>
                update("template", e.target.value as AssignmentCoverData["template"])
              }
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="modern">Modern Left Accent</option>
              <option value="classic">Classic Framed</option>
              <option value="bordered">Double Bordered Formal</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Paper Size
              </label>
              <select
                value={data.pageSize}
                onChange={(e) =>
                  update("pageSize", e.target.value as "a4" | "letter")
                }
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="a4">A4</option>
                <option value="letter">US Letter</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Accent Color
              </label>
              <input
                type="color"
                value={data.accentHex}
                onChange={(e) => update("accentHex", e.target.value)}
                className="h-9 w-full cursor-pointer rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              University / Institution
            </label>
            <input
              type="text"
              value={data.institution}
              onChange={(e) => update("institution", e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Department
            </label>
            <input
              type="text"
              value={data.department}
              onChange={(e) => update("department", e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Course Code
            </label>
            <input
              type="text"
              value={data.courseCode}
              onChange={(e) => update("courseCode", e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Course Name
            </label>
            <input
              type="text"
              value={data.courseName}
              onChange={(e) => update("courseName", e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Assignment Title
          </label>
          <input
            type="text"
            value={data.assignmentTitle}
            onChange={(e) => update("assignmentTitle", e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Subtitle / Topic (optional)
          </label>
          <input
            type="text"
            value={data.subtitle}
            onChange={(e) => update("subtitle", e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Student Name
            </label>
            <input
              type="text"
              value={data.studentName}
              onChange={(e) => update("studentName", e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Student ID / Roll No.
            </label>
            <input
              type="text"
              value={data.studentId}
              onChange={(e) => update("studentId", e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Instructor / Professor
            </label>
            <input
              type="text"
              value={data.instructorName}
              onChange={(e) => update("instructorName", e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Academic Term
            </label>
            <input
              type="text"
              value={data.academicTerm}
              onChange={(e) => update("academicTerm", e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Submission Date
            </label>
            <input
              type="text"
              value={data.submissionDate}
              onChange={(e) => update("submissionDate", e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => downloadAssignmentCoverPdf(data)}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Download className="h-4 w-4" />
            Download Cover PDF
          </button>
          <button
            type="button"
            onClick={() => setData(INITIAL_DATA)}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-zinc-200 px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>

      {/* Live Preview Sheet */}
      <div className="lg:col-span-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Live A4 Preview
        </p>
        <div className="relative aspect-[1/1.414] w-full overflow-hidden rounded-xl border border-zinc-200 bg-white p-7 text-zinc-900 shadow-sm">
          {data.template === "modern" && (
            <div
              className="absolute inset-y-0 left-0 w-2.5"
              style={{ backgroundColor: data.accentHex }}
            />
          )}
          {data.template === "classic" && (
            <div className="pointer-events-none absolute inset-4 border border-zinc-800" />
          )}
          {data.template === "bordered" && (
            <>
              <div
                className="pointer-events-none absolute inset-3 border-2"
                style={{ borderColor: data.accentHex }}
              />
              <div className="pointer-events-none absolute inset-4 border border-zinc-300" />
            </>
          )}

          <div className="relative flex h-full flex-col justify-between py-4 text-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-zinc-900">
                {data.institution || "University"}
              </p>
              <p className="mt-1 text-[11px] text-zinc-600">{data.department}</p>
              <div
                className="mx-auto my-3 h-0.5 w-16"
                style={{ backgroundColor: data.accentHex }}
              />
            </div>

            <div className="px-2">
              <p
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: data.accentHex }}
              >
                {[data.courseCode, data.courseName].filter(Boolean).join(" — ")}
              </p>
              <h3 className="mt-2 text-lg font-bold leading-snug text-zinc-950">
                {data.assignmentTitle || "Assignment Title"}
              </h3>
              {data.subtitle && (
                <p className="mt-1.5 text-xs text-zinc-500">{data.subtitle}</p>
              )}
            </div>

            <div className="mx-auto w-full max-w-[90%] rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-left text-[11px]">
              <div className="grid grid-cols-[95px_1fr] gap-y-1.5">
                <span className="font-semibold text-zinc-600">Submitted By:</span>
                <span className="text-zinc-900">{data.studentName || "—"}</span>
                <span className="font-semibold text-zinc-600">Student ID:</span>
                <span className="text-zinc-900">{data.studentId || "—"}</span>
                <span className="font-semibold text-zinc-600">Submitted To:</span>
                <span className="text-zinc-900">{data.instructorName || "—"}</span>
                <span className="font-semibold text-zinc-600">Term:</span>
                <span className="text-zinc-900">{data.academicTerm || "—"}</span>
                <span className="font-semibold text-zinc-600">Date:</span>
                <span className="text-zinc-900">{data.submissionDate || "—"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

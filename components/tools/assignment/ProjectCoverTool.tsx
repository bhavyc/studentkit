"use client";

import { useState } from "react";
import { Download, Plus, RotateCcw, Trash2 } from "lucide-react";
import {
  downloadProjectCoverPdf,
  type ProjectCoverData,
} from "@/lib/document-pdf-generators";

const INITIAL_PROJECT: ProjectCoverData = {
  institution: "State Engineering University",
  department: "Department of Information Technology",
  degreeProgram: "Bachelor of Technology in Computer Science",
  projectType: "Capstone Project Report",
  projectTitle: "Privacy-Preserving Offline Study Assistant for Campus Devices",
  subtitle: "Design, Architecture, and Browser Benchmarks",
  teamMembers: [
    { name: "Maya Patel", id: "IT-2024-014" },
    { name: "Liam Chen", id: "IT-2024-029" },
  ],
  supervisorName: "Prof. Marcus Thorne",
  supervisorTitle: "Associate Professor, Dept. of IT",
  academicYear: "2026–2027",
  submissionDate: "December 2026",
  template: "formal",
  pageSize: "a4",
  accentHex: "#1d4ed8",
};

export function ProjectCoverTool() {
  const [data, setData] = useState<ProjectCoverData>(INITIAL_PROJECT);

  const update = <K extends keyof ProjectCoverData>(key: K, val: ProjectCoverData[K]) =>
    setData((prev) => ({ ...prev, [key]: val }));

  const addMember = () =>
    update("teamMembers", [...data.teamMembers, { name: "", id: "" }]);

  const updateMember = (idx: number, field: "name" | "id", val: string) => {
    const next = data.teamMembers.map((m, i) =>
      i === idx ? { ...m, [field]: val } : m
    );
    update("teamMembers", next);
  };

  const removeMember = (idx: number) => {
    update(
      "teamMembers",
      data.teamMembers.filter((_, i) => i !== idx)
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Layout
            </label>
            <select
              value={data.template}
              onChange={(e) =>
                update("template", e.target.value as "formal" | "modern")
              }
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="formal">Formal Double-Border</option>
              <option value="modern">Modern Top Bar</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Paper Size
            </label>
            <select
              value={data.pageSize}
              onChange={(e) => update("pageSize", e.target.value as "a4" | "letter")}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="a4">A4</option>
              <option value="letter">US Letter</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Accent
            </label>
            <input
              type="color"
              value={data.accentHex}
              onChange={(e) => update("accentHex", e.target.value)}
              className="h-9 w-full cursor-pointer rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Report Type
            </label>
            <input
              type="text"
              value={data.projectType}
              onChange={(e) => update("projectType", e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Degree / Program
            </label>
            <input
              type="text"
              value={data.degreeProgram}
              onChange={(e) => update("degreeProgram", e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Project Title
          </label>
          <input
            type="text"
            value={data.projectTitle}
            onChange={(e) => update("projectTitle", e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Subtitle (optional)
          </label>
          <input
            type="text"
            value={data.subtitle}
            onChange={(e) => update("subtitle", e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div className="space-y-2 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Team Members
            </span>
            <button
              type="button"
              onClick={addMember}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              <Plus className="h-3 w-3" />
              Add Member
            </button>
          </div>
          {data.teamMembers.map((member, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Student Name"
                value={member.name}
                onChange={(e) => updateMember(idx, "name", e.target.value)}
                className="h-8 flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
              />
              <input
                type="text"
                placeholder="ID / Roll No."
                value={member.id}
                onChange={(e) => updateMember(idx, "id", e.target.value)}
                className="h-8 w-32 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
              />
              {data.teamMembers.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeMember(idx)}
                  className="p-1 text-zinc-400 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Supervisor / Guide Name
            </label>
            <input
              type="text"
              value={data.supervisorName}
              onChange={(e) => update("supervisorName", e.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Supervisor Designation
            </label>
            <input
              type="text"
              value={data.supervisorTitle}
              onChange={(e) => update("supervisorTitle", e.target.value)}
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
              Institution / University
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
              Academic Year
            </label>
            <input
              type="text"
              value={data.academicYear}
              onChange={(e) => update("academicYear", e.target.value)}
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
            onClick={() => downloadProjectCoverPdf(data)}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Download className="h-4 w-4" />
            Download Project Cover PDF
          </button>
          <button
            type="button"
            onClick={() => setData(INITIAL_PROJECT)}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-zinc-200 px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>

      {/* Preview */}
      <div className="lg:col-span-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Live Cover Preview
        </p>
        <div className="relative aspect-[1/1.414] w-full overflow-hidden rounded-xl border border-zinc-200 bg-white p-7 text-center text-zinc-900 shadow-sm">
          {data.template === "formal" ? (
            <>
              <div className="pointer-events-none absolute inset-3 border border-zinc-800" />
              <div
                className="pointer-events-none absolute inset-4 border"
                style={{ borderColor: data.accentHex }}
              />
            </>
          ) : (
            <div
              className="absolute inset-x-0 top-0 h-2.5"
              style={{ backgroundColor: data.accentHex }}
            />
          )}

          <div className="relative flex h-full flex-col justify-between py-4">
            <div className="px-2">
              <p
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: data.accentHex }}
              >
                {data.projectType || "PROJECT REPORT"}
              </p>
              <h3 className="mt-3 text-base font-bold leading-snug text-zinc-950">
                {data.projectTitle || "Project Title"}
              </h3>
              {data.subtitle && (
                <p className="mt-1.5 text-[11px] italic text-zinc-500">
                  {data.subtitle}
                </p>
              )}
              <p className="mt-4 text-[10px] text-zinc-500">
                Submitted in partial fulfillment for
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-zinc-900">
                {data.degreeProgram}
              </p>
            </div>

            <div className="space-y-3 border-t border-zinc-200 pt-3">
              <div>
                <p
                  className="text-[10px] font-bold uppercase tracking-wider"
                  style={{ color: data.accentHex }}
                >
                  Submitted By
                </p>
                {data.teamMembers.map((m, i) => (
                  <p key={i} className="text-[11px] text-zinc-800">
                    {m.name || "Student"}{m.id ? ` (${m.id})` : ""}
                  </p>
                ))}
              </div>
              {data.supervisorName && (
                <div>
                  <p
                    className="text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: data.accentHex }}
                  >
                    Supervisor
                  </p>
                  <p className="text-[11px] font-semibold text-zinc-900">
                    {data.supervisorName}
                  </p>
                  <p className="text-[10px] text-zinc-500">{data.supervisorTitle}</p>
                </div>
              )}
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase text-zinc-900">
                {data.department}
              </p>
              <p className="text-xs font-bold uppercase text-zinc-950">
                {data.institution}
              </p>
              <p className="mt-1 text-[10px] text-zinc-500">
                {[data.academicYear, data.submissionDate].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

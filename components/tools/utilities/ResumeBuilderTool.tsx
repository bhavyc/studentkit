"use client";

import { useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  FileJson,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  AlertCircle,
} from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import { useLocalStorageState } from "@/hooks/useLocalStorageState";
import { downloadBlob } from "@/lib/pdf-utils";
import {
  buildPlainTextResume,
  buildResumePdfBlob,
  evaluateResumeAts,
  splitBullets,
  type ResumeData,
  type ResumeFont,
  type ResumePaperSize,
  type ResumeTemplate,
} from "@/lib/resume-pdf";
import { STORAGE_KEYS } from "@/lib/storage";

type EditorTab = "all" | "basics" | "experience" | "projects" | "education";

const TECH_SAMPLE_RESUME: ResumeData = {
  template: "modern",
  font: "helvetica",
  pageSize: "a4",
  accentHex: "#1d4ed8",
  fullName: "Aarav Sharma",
  headline: "Computer Science Undergraduate — Full-Stack & Frontend Engineering",
  email: "aarav.sharma@example.edu",
  phone: "+91 98765 43210",
  location: "Bengaluru, India",
  links: "github.com/aaravsharma | linkedin.com/in/aaravsharma",
  summary:
    "Final-year CS student specializing in fast, local-first web apps with TypeScript, Next.js, and React. Built 4 open-source browser tools used by 12,000+ monthly visitors and cut bundle load times by 38% during summer internship.",
  experience: [
    {
      id: "exp-1",
      role: "Frontend Engineering Intern",
      company: "FinStack Labs",
      location: "Remote",
      dateRange: "May 2026 – Aug 2026",
      bullets:
        "Rebuilt dashboard data tables with virtualized rendering, reducing Largest Contentful Paint from 2.9s to 1.4s.\nShipped CSV & PDF client-side export workflows in TypeScript used by 3,500+ weekly analysts.\nWrote 42 automated UI tests that caught 9 regression bugs prior to production release.",
    },
  ],
  projects: [
    {
      id: "proj-1",
      name: "BrowserPDF Studio",
      stackOrRole: "Next.js, TypeScript, pdf-lib",
      dateOrLink: "github.com/aaravsharma/browserpdf",
      bullets:
        "Engineered an offline PDF merge, split, and compression web app processing 100% inside the browser.\nReduced average PDF compression size by 52% without uploading confidential student files.",
    },
    {
      id: "proj-2",
      name: "CampusTimetable Sync",
      stackOrRole: "React, Tailwind CSS, IndexedDB",
      dateOrLink: "2025",
      bullets:
        "Designed a responsive semester planner and attendance tracker supporting customizable grading scales for 800+ campus users.",
    },
  ],
  education: [
    {
      id: "edu-1",
      institution: "National Institute of Technology",
      degree: "B.Tech in Computer Science & Engineering",
      dateRange: "2023 – 2027",
      location: "Karnataka, India",
      gpa: "9.12 / 10.0",
      details: "Relevant Coursework: Data Structures, Operating Systems, Database Systems, Computer Networks",
    },
  ],
  skills: [
    { id: "sk-1", category: "Languages", items: "TypeScript, JavaScript, Python, SQL, HTML/CSS" },
    { id: "sk-2", category: "Frameworks & Libraries", items: "Next.js, React, Tailwind CSS, Node.js, jsPDF" },
    { id: "sk-3", category: "Tools & Platforms", items: "Git, GitHub Actions, Cloudflare Pages, Docker, Figma" },
  ],
  certifications:
    "Winner — Smart Campus Hackathon 2025 (1st among 65 teams)\nGoogle Cloud Digital Leader Certification (2026)",
};

const BUSINESS_SAMPLE_RESUME: ResumeData = {
  template: "classic",
  font: "times",
  pageSize: "letter",
  accentHex: "#18181b",
  fullName: "Maya Lin",
  headline: "Product Operations & Growth Analyst",
  email: "maya.lin@example.com",
  phone: "(415) 555-0194",
  location: "San Francisco, CA",
  links: "linkedin.com/in/mayalin | mayalin.co",
  summary:
    "Data-driven operations analyst with 3+ years scaling onboarding funnels, KPI reporting, and customer success workflows across B2B SaaS teams. Improved trial-to-paid conversion by 19% through structured lifecycle experiments.",
  experience: [
    {
      id: "bexp-1",
      role: "Product Operations Specialist",
      company: "CloudScale HQ",
      location: "San Francisco, CA",
      dateRange: "Jan 2024 – Present",
      bullets:
        "Designed automated onboarding playbooks across 1,200+ SMB accounts, increasing 30-day retention by 19%.\nBuilt weekly executive KPI trackers in SQL and Sheets, saving 6 hours of manual reporting per week.\nPartnered with Engineering and Support to cut average ticket escalation time from 18 hours to 4 hours.",
    },
    {
      id: "bexp-2",
      role: "Operations Intern",
      company: "Northstar Logistics",
      location: "Seattle, WA",
      dateRange: "Jun 2023 – Dec 2023",
      bullets:
        "Audited vendor SLA fulfillment across 14 regional warehouses and identified $48K in annual routing savings.\nStandardized SOP documentation for 35 new hires, cutting ramp time by 2 weeks.",
    },
  ],
  projects: [
    {
      id: "bproj-1",
      name: "SaaS Churn Cohort Study",
      stackOrRole: "SQL, Looker Studio, Excel",
      dateOrLink: "2025",
      bullets:
        "Analyzed 18 months of subscription cohorts to isolate top 3 activation milestones predicting 90-day retention.",
    },
  ],
  education: [
    {
      id: "bedu-1",
      institution: "University of California, Berkeley",
      degree: "B.S. in Business Administration",
      dateRange: "2019 – 2023",
      location: "Berkeley, CA",
      gpa: "3.82 / 4.0",
      details: "Honors: Dean's List (5 semesters) | Focus: Operations & Analytics",
    },
  ],
  skills: [
    { id: "bsk-1", category: "Analytics & BI", items: "SQL, Excel (PivotTables, XLOOKUP), Looker Studio, Tableau" },
    { id: "bsk-2", category: "Operations & CRM", items: "HubSpot, Salesforce, Notion, Linear, Jira, Zapier" },
  ],
  certifications: "Lean Six Sigma Green Belt\nHubSpot Revenue Operations Certified",
};

const BLANK_RESUME: ResumeData = {
  template: "classic",
  font: "helvetica",
  pageSize: "a4",
  accentHex: "#1d4ed8",
  fullName: "",
  headline: "",
  email: "",
  phone: "",
  location: "",
  links: "",
  summary: "",
  experience: [
    { id: "exp-blank", role: "", company: "", location: "", dateRange: "", bullets: "" },
  ],
  projects: [{ id: "proj-blank", name: "", stackOrRole: "", dateOrLink: "", bullets: "" }],
  education: [
    {
      id: "edu-blank",
      institution: "",
      degree: "",
      dateRange: "",
      location: "",
      gpa: "",
      details: "",
    },
  ],
  skills: [{ id: "sk-blank", category: "Technical Skills", items: "" }],
  certifications: "",
};

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function ResumeBuilderTool() {
  const [data, setData] = useLocalStorageState<ResumeData>(
    STORAGE_KEYS.RESUME_BUILDER,
    TECH_SAMPLE_RESUME
  );
  const [activeTab, setActiveTab] = useState<EditorTab>("all");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  const ats = useMemo(() => evaluateResumeAts(data), [data]);
  const plainText = useMemo(() => buildPlainTextResume(data), [data]);

  const updateField = <K extends keyof ResumeData>(key: K, value: ResumeData[K]) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  function handleDownloadPdf() {
    setErrorMsg(null);
    const blob = buildResumePdfBlob(data);
    const safeName =
      (data.fullName.trim() || "resume")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "resume";
    downloadBlob(blob, `${safeName}-ats-resume.pdf`);
    setStatusMsg("ATS PDF downloaded cleanly. All text is selectable and machine-readable.");
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    downloadBlob(blob, "studentkit-resume-backup.json");
    setStatusMsg("Resume JSON backup exported.");
  }

  async function handleImportJson(file: File | undefined) {
    if (!file) return;
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<ResumeData>;
      if (!parsed || typeof parsed !== "object" || typeof parsed.fullName !== "string") {
        setErrorMsg("Invalid resume backup file. Please upload JSON exported from StudentKit.");
        return;
      }
      setData({
        ...BLANK_RESUME,
        ...parsed,
        experience: Array.isArray(parsed.experience) ? parsed.experience : BLANK_RESUME.experience,
        projects: Array.isArray(parsed.projects) ? parsed.projects : BLANK_RESUME.projects,
        education: Array.isArray(parsed.education) ? parsed.education : BLANK_RESUME.education,
        skills: Array.isArray(parsed.skills) ? parsed.skills : BLANK_RESUME.skills,
      });
      setStatusMsg(`Imported resume data from "${file.name}".`);
    } catch {
      setErrorMsg(`Could not parse "${file.name}". Ensure it is valid JSON.`);
    }
  }

  const showBasics = activeTab === "all" || activeTab === "basics";
  const showExp = activeTab === "all" || activeTab === "experience";
  const showProj = activeTab === "all" || activeTab === "projects";
  const showEduSkills = activeTab === "all" || activeTab === "education";

  const previewAccent = data.template === "classic" ? "#18181b" : data.accentHex;
  const contactSummaryLine = [
    data.email.trim(),
    data.phone.trim(),
    data.location.trim(),
    ...data.links
      .split(/[|\n,]/)
      .map((s) => s.trim())
      .filter(Boolean),
  ]
    .filter(Boolean)
    .join("  |  ");

  return (
    <div className="space-y-6">
      {/* Action & Preset Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/50">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setData(TECH_SAMPLE_RESUME);
              setStatusMsg("Loaded Tech / CS student sample resume.");
              setErrorMsg(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Tech Sample
          </button>
          <button
            type="button"
            onClick={() => {
              setData(BUSINESS_SAMPLE_RESUME);
              setStatusMsg("Loaded Business / Ops sample resume.");
              setErrorMsg(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Business Sample
          </button>
          <input
            ref={jsonInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              void handleImportJson(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => jsonInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <FileJson className="h-3.5 w-3.5" />
            Backup JSON
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CopyButton text={plainText} label="Copy Plain Text" />
          <button
            type="button"
            onClick={() => {
              setData(BLANK_RESUME);
              setStatusMsg("Cleared resume fields.");
              setErrorMsg(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Download className="h-3.5 w-3.5" />
            Download ATS PDF
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-300/70 bg-emerald-50/70 px-4 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-rose-300/70 bg-rose-50/70 px-4 py-2 text-xs font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
          {errorMsg}
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Editor Column */}
        <div className="space-y-5 lg:col-span-7">
          {/* Style Controls */}
          <div className="grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50/60 p-4 sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-950/40">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Layout Style
              </label>
              <select
                value={data.template}
                onChange={(e) => updateField("template", e.target.value as ResumeTemplate)}
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="modern">Modern Left Accent</option>
                <option value="classic">Classic Centered ATS</option>
                <option value="compact">Compact 1-Page</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                PDF Font
              </label>
              <select
                value={data.font}
                onChange={(e) => updateField("font", e.target.value as ResumeFont)}
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="helvetica">Helvetica (Clean Sans)</option>
                <option value="times">Times (Classic Serif)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Paper Size
              </label>
              <select
                value={data.pageSize}
                onChange={(e) => updateField("pageSize", e.target.value as ResumePaperSize)}
                className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="a4">A4 (Global)</option>
                <option value="letter">US Letter</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Heading Accent
              </label>
              <input
                type="color"
                value={data.accentHex}
                onChange={(e) => updateField("accentHex", e.target.value)}
                disabled={data.template === "classic"}
                title={
                  data.template === "classic"
                    ? "Classic ATS uses formal black typography"
                    : "Choose accent color"
                }
                className="h-9 w-full cursor-pointer rounded-lg border border-zinc-200 bg-white p-1 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>

          {/* Section Filter Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: "All Sections" },
                { id: "basics", label: "Contact & Summary" },
                { id: "experience", label: `Experience (${data.experience.length})` },
                { id: "projects", label: `Projects (${data.projects.length})` },
                { id: "education", label: "Education & Skills" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? "border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                    : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Contact & Summary */}
          {showBasics && (
            <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                Contact Details & Summary
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={data.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Target Title / Headline
                  </label>
                  <input
                    type="text"
                    value={data.headline}
                    onChange={(e) => updateField("headline", e.target.value)}
                    placeholder="e.g. Software Engineering Intern"
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Email
                  </label>
                  <input
                    type="email"
                    value={data.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="name@example.com"
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={data.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="+91 98765 43210"
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    City / Location
                  </label>
                  <input
                    type="text"
                    value={data.location}
                    onChange={(e) => updateField("location", e.target.value)}
                    placeholder="Bengaluru, India"
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Links (GitHub, LinkedIn, Portfolio)
                  </label>
                  <input
                    type="text"
                    value={data.links}
                    onChange={(e) => updateField("links", e.target.value)}
                    placeholder="github.com/user | linkedin.com/in/user"
                    className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Professional Summary (2–3 concise sentences)
                </label>
                <textarea
                  rows={3}
                  value={data.summary}
                  onChange={(e) => updateField("summary", e.target.value)}
                  placeholder="Summarize your core strengths, relevant tools, and measurable achievements..."
                  className="w-full rounded-lg border border-zinc-200 bg-white p-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
            </div>
          )}

          {/* Experience */}
          {showExp && (
            <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                  Experience & Internships
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    updateField("experience", [
                      ...data.experience,
                      { id: uid("exp"), role: "", company: "", location: "", dateRange: "", bullets: "" },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Role
                </button>
              </div>
              {data.experience.map((exp, idx) => (
                <div
                  key={exp.id}
                  className="space-y-3 rounded-lg border border-zinc-200/80 bg-zinc-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-900/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-500">
                      Role #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          "experience",
                          data.experience.filter((item) => item.id !== exp.id)
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs text-rose-600 hover:underline dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) =>
                        updateField(
                          "experience",
                          data.experience.map((item) =>
                            item.id === exp.id ? { ...item, role: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Job Title (e.g. Frontend Intern)"
                      className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) =>
                        updateField(
                          "experience",
                          data.experience.map((item) =>
                            item.id === exp.id ? { ...item, company: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Company / Lab Name"
                      className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                    <input
                      type="text"
                      value={exp.dateRange}
                      onChange={(e) =>
                        updateField(
                          "experience",
                          data.experience.map((item) =>
                            item.id === exp.id ? { ...item, dateRange: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Dates (e.g. May 2026 – Aug 2026)"
                      className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                    <input
                      type="text"
                      value={exp.location}
                      onChange={(e) =>
                        updateField(
                          "experience",
                          data.experience.map((item) =>
                            item.id === exp.id ? { ...item, location: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Location (e.g. Remote)"
                      className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={exp.bullets}
                    onChange={(e) =>
                      updateField(
                        "experience",
                        data.experience.map((item) =>
                          item.id === exp.id ? { ...item, bullets: e.target.value } : item
                        )
                      )
                    }
                    placeholder="One bullet per line — start with action verbs & quantify impact (e.g. Reduced page load time by 35%)..."
                    className="w-full rounded-lg border border-zinc-200 bg-white p-2.5 text-xs leading-relaxed dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Projects */}
          {showProj && (
            <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                  Projects
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    updateField("projects", [
                      ...data.projects,
                      { id: uid("proj"), name: "", stackOrRole: "", dateOrLink: "", bullets: "" },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Project
                </button>
              </div>
              {data.projects.map((proj, idx) => (
                <div
                  key={proj.id}
                  className="space-y-3 rounded-lg border border-zinc-200/80 bg-zinc-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-900/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-500">
                      Project #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          "projects",
                          data.projects.filter((item) => item.id !== proj.id)
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs text-rose-600 hover:underline dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    <input
                      type="text"
                      value={proj.name}
                      onChange={(e) =>
                        updateField(
                          "projects",
                          data.projects.map((item) =>
                            item.id === proj.id ? { ...item, name: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Project Name"
                      className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                    <input
                      type="text"
                      value={proj.stackOrRole}
                      onChange={(e) =>
                        updateField(
                          "projects",
                          data.projects.map((item) =>
                            item.id === proj.id ? { ...item, stackOrRole: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Stack (e.g. Next.js, SQL)"
                      className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                    <input
                      type="text"
                      value={proj.dateOrLink}
                      onChange={(e) =>
                        updateField(
                          "projects",
                          data.projects.map((item) =>
                            item.id === proj.id ? { ...item, dateOrLink: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Link or Year"
                      className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={proj.bullets}
                    onChange={(e) =>
                      updateField(
                        "projects",
                        data.projects.map((item) =>
                          item.id === proj.id ? { ...item, bullets: e.target.value } : item
                        )
                      )
                    }
                    placeholder="What did you build and what measurable outcome did it achieve? (One bullet per line)"
                    className="w-full rounded-lg border border-zinc-200 bg-white p-2.5 text-xs leading-relaxed dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
              ))}
            </div>
          )}

          {/* Education, Skills & Certifications */}
          {showEduSkills && (
            <div className="space-y-4">
              <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                    Education
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateField("education", [
                        ...data.education,
                        {
                          id: uid("edu"),
                          institution: "",
                          degree: "",
                          dateRange: "",
                          location: "",
                          gpa: "",
                          details: "",
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Education
                  </button>
                </div>
                {data.education.map((edu, idx) => (
                  <div
                    key={edu.id}
                    className="space-y-2.5 rounded-lg border border-zinc-200/80 bg-zinc-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-900/40"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-zinc-500">
                        Education #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateField(
                            "education",
                            data.education.filter((item) => item.id !== edu.id)
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs text-rose-600 hover:underline dark:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        value={edu.institution}
                        onChange={(e) =>
                          updateField(
                            "education",
                            data.education.map((item) =>
                              item.id === edu.id ? { ...item, institution: e.target.value } : item
                            )
                          )
                        }
                        placeholder="University / College"
                        className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                      />
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) =>
                          updateField(
                            "education",
                            data.education.map((item) =>
                              item.id === edu.id ? { ...item, degree: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Degree & Major"
                        className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                      />
                      <input
                        type="text"
                        value={edu.dateRange}
                        onChange={(e) =>
                          updateField(
                            "education",
                            data.education.map((item) =>
                              item.id === edu.id ? { ...item, dateRange: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Dates (e.g. 2023 – 2027)"
                        className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={edu.gpa}
                          onChange={(e) =>
                            updateField(
                              "education",
                              data.education.map((item) =>
                                item.id === edu.id ? { ...item, gpa: e.target.value } : item
                              )
                            )
                          }
                          placeholder="GPA (Optional)"
                          className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                        />
                        <input
                          type="text"
                          value={edu.location}
                          onChange={(e) =>
                            updateField(
                              "education",
                              data.education.map((item) =>
                                item.id === edu.id ? { ...item, location: e.target.value } : item
                              )
                            )
                          }
                          placeholder="Location"
                          className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                        />
                      </div>
                    </div>
                    <input
                      type="text"
                      value={edu.details}
                      onChange={(e) =>
                        updateField(
                          "education",
                          data.education.map((item) =>
                            item.id === edu.id ? { ...item, details: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Relevant coursework, honors, or thesis topic (optional)"
                      className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                    Skills
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      updateField("skills", [
                        ...data.skills,
                        { id: uid("sk"), category: "", items: "" },
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Skill Group
                  </button>
                </div>
                {data.skills.map((group) => (
                  <div key={group.id} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={group.category}
                      onChange={(e) =>
                        updateField(
                          "skills",
                          data.skills.map((item) =>
                            item.id === group.id ? { ...item, category: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Category (e.g. Languages)"
                      className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium sm:w-44 dark:border-zinc-700 dark:bg-zinc-950"
                    />
                    <input
                      type="text"
                      value={group.items}
                      onChange={(e) =>
                        updateField(
                          "skills",
                          data.skills.map((item) =>
                            item.id === group.id ? { ...item, items: e.target.value } : item
                          )
                        )
                      }
                      placeholder="TypeScript, Python, React, SQL..."
                      className="h-9 flex-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          "skills",
                          data.skills.filter((item) => item.id !== group.id)
                        )
                      }
                      aria-label="Remove skill group"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-rose-600 hover:bg-rose-50 dark:border-zinc-700 dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="space-y-2 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
                <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50">
                  Certifications & Achievements (Optional)
                </h3>
                <textarea
                  rows={2}
                  value={data.certifications}
                  onChange={(e) => updateField("certifications", e.target.value)}
                  placeholder="One achievement or certification per line..."
                  className="w-full rounded-lg border border-zinc-200 bg-white p-2.5 text-xs leading-relaxed dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Live Preview + ATS Score Column */}
        <div className="space-y-4 lg:col-span-5">
          <div className="lg:sticky lg:top-20 space-y-4">
            {/* ATS Readiness Panel */}
            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    ATS Readiness Score
                  </div>
                  <div className="mt-0.5 text-2xl font-bold text-zinc-950 dark:text-zinc-50">
                    {ats.score} / 100
                  </div>
                </div>
                <div className="text-right text-xs text-zinc-500">
                  <div>{ats.estimatedWords} words</div>
                  <div className="text-[11px]">
                    {ats.estimatedWords <= 650 ? "Ideal 1-page length" : "Likely 2 pages"}
                  </div>
                </div>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div
                  className={`h-full rounded-full transition-all ${
                    ats.score >= 80
                      ? "bg-emerald-500"
                      : ats.score >= 55
                      ? "bg-amber-500"
                      : "bg-rose-500"
                  }`}
                  style={{ width: `${ats.score}%` }}
                />
              </div>
              {ats.suggestions.length > 0 ? (
                <ul className="mt-3 space-y-1 text-xs text-zinc-600 dark:text-zinc-300">
                  {ats.suggestions.slice(0, 3).map((tip) => (
                    <li key={tip} className="flex items-start gap-1.5">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Strong ATS structure, measurable bullets, and complete contact metadata.
                </div>
              )}
            </div>

            {/* Live Paper Preview */}
            <div className="overflow-hidden rounded-xl border border-zinc-300 bg-white shadow-sm dark:border-zinc-700">
              <div
                className={`p-6 text-zinc-900 ${
                  data.font === "times" ? "font-serif" : "font-sans"
                } ${data.template === "compact" ? "text-[10.5px] leading-snug" : "text-[11px] leading-relaxed"}`}
              >
                {/* Header */}
                <div className={data.template === "classic" ? "text-center" : "text-left"}>
                  <h2
                    className="text-lg font-bold tracking-tight"
                    style={{
                      color: data.template === "modern" ? previewAccent : "#0f172a",
                    }}
                  >
                    {data.fullName.trim() || "Your Full Name"}
                  </h2>
                  {data.headline.trim() && (
                    <p className="text-[11px] text-zinc-600">{data.headline}</p>
                  )}
                  {contactSummaryLine && (
                    <p className="mt-1 text-[9.5px] text-zinc-500">{contactSummaryLine}</p>
                  )}
                </div>

                {/* Summary */}
                {data.summary.trim() && (
                  <div className="mt-3.5">
                    <div
                      className="border-b pb-0.5 text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: previewAccent, borderColor: previewAccent }}
                    >
                      Summary
                    </div>
                    <p className="mt-1.5 text-zinc-800">{data.summary}</p>
                  </div>
                )}

                {/* Experience */}
                {data.experience.some((e) => e.role.trim() || e.company.trim() || e.bullets.trim()) && (
                  <div className="mt-3.5">
                    <div
                      className="border-b pb-0.5 text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: previewAccent, borderColor: previewAccent }}
                    >
                      Experience
                    </div>
                    <div className="mt-1.5 space-y-2">
                      {data.experience
                        .filter((e) => e.role.trim() || e.company.trim() || e.bullets.trim())
                        .map((exp) => (
                          <div key={exp.id}>
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-bold text-zinc-900">
                                {[exp.role.trim(), exp.company.trim()].filter(Boolean).join(" — ")}
                              </span>
                              <span className="shrink-0 text-[9.5px] text-zinc-500">
                                {[exp.dateRange.trim(), exp.location.trim()].filter(Boolean).join(" | ")}
                              </span>
                            </div>
                            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-zinc-800">
                              {splitBullets(exp.bullets).map((b, i) => (
                                <li key={i}>{b}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Projects */}
                {data.projects.some((p) => p.name.trim() || p.bullets.trim()) && (
                  <div className="mt-3.5">
                    <div
                      className="border-b pb-0.5 text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: previewAccent, borderColor: previewAccent }}
                    >
                      Projects
                    </div>
                    <div className="mt-1.5 space-y-2">
                      {data.projects
                        .filter((p) => p.name.trim() || p.bullets.trim())
                        .map((proj) => (
                          <div key={proj.id}>
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-bold text-zinc-900">
                                {proj.name}
                                {proj.stackOrRole ? (
                                  <span className="font-normal text-zinc-600">
                                    {" "}
                                    ({proj.stackOrRole})
                                  </span>
                                ) : null}
                              </span>
                              {proj.dateOrLink && (
                                <span className="shrink-0 text-[9.5px] text-zinc-500">
                                  {proj.dateOrLink}
                                </span>
                              )}
                            </div>
                            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-zinc-800">
                              {splitBullets(proj.bullets).map((b, i) => (
                                <li key={i}>{b}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Education */}
                {data.education.some((e) => e.institution.trim() || e.degree.trim()) && (
                  <div className="mt-3.5">
                    <div
                      className="border-b pb-0.5 text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: previewAccent, borderColor: previewAccent }}
                    >
                      Education
                    </div>
                    <div className="mt-1.5 space-y-1.5">
                      {data.education
                        .filter((e) => e.institution.trim() || e.degree.trim())
                        .map((edu) => (
                          <div key={edu.id}>
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="font-bold text-zinc-900">{edu.institution}</span>
                              <span className="shrink-0 text-[9.5px] text-zinc-500">
                                {[edu.dateRange.trim(), edu.location.trim()].filter(Boolean).join(" | ")}
                              </span>
                            </div>
                            <div className="italic text-zinc-700">
                              {[edu.degree.trim(), edu.gpa.trim() ? `GPA/Grade: ${edu.gpa.trim()}` : ""]
                                .filter(Boolean)
                                .join(" | ")}
                            </div>
                            {edu.details.trim() && (
                              <div className="text-[10px] text-zinc-600">{edu.details}</div>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Skills */}
                {data.skills.some((s) => s.items.trim()) && (
                  <div className="mt-3.5">
                    <div
                      className="border-b pb-0.5 text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: previewAccent, borderColor: previewAccent }}
                    >
                      Skills
                    </div>
                    <div className="mt-1.5 space-y-0.5 text-zinc-800">
                      {data.skills
                        .filter((s) => s.items.trim())
                        .map((s) => (
                          <div key={s.id}>
                            {s.category.trim() ? (
                              <span className="font-semibold text-zinc-900">{s.category}: </span>
                            ) : null}
                            <span>{s.items}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Certifications */}
                {splitBullets(data.certifications).length > 0 && (
                  <div className="mt-3.5">
                    <div
                      className="border-b pb-0.5 text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: previewAccent, borderColor: previewAccent }}
                    >
                      Certifications &amp; Achievements
                    </div>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-zinc-800">
                      {splitBullets(data.certifications).map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

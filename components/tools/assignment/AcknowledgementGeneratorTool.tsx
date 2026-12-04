"use client";

import { useState } from "react";
import { Download, RotateCcw, Sparkles } from "lucide-react";
import { CopyButton } from "@/components/tools/shared/CopyButton";
import { downloadAcknowledgementPdf } from "@/lib/document-pdf-generators";

type TonePreset = "formal" | "concise" | "research";

function composeAcknowledgementText(opts: {
  tone: TonePreset;
  projectTitle: string;
  guideName: string;
  hodName: string;
  department: string;
  institution: string;
  teammates: string;
}): string {
  const proj = opts.projectTitle.trim() || "this project";
  const guide = opts.guideName.trim() || "my project guide";
  const hod = opts.hodName.trim();
  const dept = opts.department.trim() || "our department";
  const inst = opts.institution.trim() || "our institution";

  if (opts.tone === "concise") {
    return `I would like to express my sincere gratitude to ${guide} for their valuable guidance, encouragement, and constructive feedback throughout the completion of "${proj}".\n\n${
      hod
        ? `I also thank ${hod} and the faculty of ${dept} at ${inst} for providing the resources and supportive environment needed for this work.\n\n`
        : ""
    }Finally, I thank ${
      opts.teammates.trim() || "my peers, friends, and family"
    } for their continuous support during this project.`;
  }

  if (opts.tone === "research") {
    return `The successful completion of "${proj}" would not have been possible without the scholarly mentorship and insightful supervision of ${guide}. Their continuous encouragement and critical evaluation greatly strengthened this work.\n\nI extend my appreciation to ${
      hod ? `${hod}, ` : ""
    }${dept}, ${inst}, for providing research facilities and academic support throughout the study.\n\nI am equally indebted to ${
      opts.teammates.trim() || "my colleagues and family members"
    } for their patience, collaboration, and unwavering support.`;
  }

  return `I take this opportunity to express my deep sense of gratitude and heartfelt thanks to ${guide} for their inspiring guidance, constant supervision, and timely suggestions during the course of "${proj}".\n\nI am sincerely grateful to ${
    hod ? `${hod} and ` : ""
  }all faculty members of ${dept} at ${inst} for providing the necessary laboratory infrastructure and academic environment to carry out this work smoothly.\n\nLast but not least, I extend warm thanks to ${
    opts.teammates.trim() || "my teammates, friends, and family"
  } whose cooperation and encouragement helped me bring this report to successful completion.`;
}

export function AcknowledgementGeneratorTool() {
  const [tone, setTone] = useState<TonePreset>("formal");
  const [projectTitle, setProjectTitle] = useState(
    "Smart Campus Energy Monitoring System"
  );
  const [guideName, setGuideName] = useState("Dr. Ananya Rao");
  const [hodName, setHodName] = useState("Prof. R. K. Verma (HOD)");
  const [department, setDepartment] = useState("Department of Electrical Engineering");
  const [institution, setInstitution] = useState("Institute of Engineering & Technology");
  const [teammates, setTeammates] = useState("my project teammates, friends, and family");

  const [studentName, setStudentName] = useState("Rohan Mehta");
  const [studentId, setStudentId] = useState("EE-2024-052");
  const [place, setPlace] = useState("Campus");
  const [date, setDate] = useState("December 2026");
  const [pageSize, setPageSize] = useState<"a4" | "letter">("a4");

  const [body, setBody] = useState(() =>
    composeAcknowledgementText({
      tone: "formal",
      projectTitle: "Smart Campus Energy Monitoring System",
      guideName: "Dr. Ananya Rao",
      hodName: "Prof. R. K. Verma (HOD)",
      department: "Department of Electrical Engineering",
      institution: "Institute of Engineering & Technology",
      teammates: "my project teammates, friends, and family",
    })
  );

  const regenerate = (nextTone = tone) => {
    setBody(
      composeAcknowledgementText({
        tone: nextTone,
        projectTitle,
        guideName,
        hodName,
        department,
        institution,
        teammates,
      })
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Tone Style
          </label>
          <select
            value={tone}
            onChange={(e) => {
              const t = e.target.value as TonePreset;
              setTone(t);
              regenerate(t);
            }}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="formal">Formal Academic</option>
            <option value="concise">Short &amp; Concise</option>
            <option value="research">Research / Thesis</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Project / Thesis Title
          </label>
          <input
            type="text"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Guide / Mentor Name
          </label>
          <input
            type="text"
            value={guideName}
            onChange={(e) => setGuideName(e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            HOD / Dean (optional)
          </label>
          <input
            type="text"
            value={hodName}
            onChange={(e) => setHodName(e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Department
          </label>
          <input
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Institution
          </label>
          <input
            type="text"
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Peers / Teammates / Family to Thank
          </label>
          <input
            type="text"
            value={teammates}
            onChange={(e) => setTeammates(e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => regenerate()}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Regenerate Draft from Fields
        </button>

        <div className="flex items-center gap-2">
          <CopyButton text={body} label="Copy Text" />
          <button
            type="button"
            onClick={() => regenerate("formal")}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 px-3 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Editable Acknowledgement Body
        </label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={9}
          className="w-full rounded-xl border border-zinc-200 bg-white p-4 text-sm leading-relaxed dark:border-zinc-800 dark:bg-zinc-950"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-5">
        <input
          type="text"
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          placeholder="Student Name"
          className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <input
          type="text"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          placeholder="Student ID"
          className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <input
          type="text"
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          placeholder="Place"
          className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <input
          type="text"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          placeholder="Date"
          className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        />
        <select
          value={pageSize}
          onChange={(e) => setPageSize(e.target.value as "a4" | "letter")}
          className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
        >
          <option value="a4">A4 PDF</option>
          <option value="letter">US Letter PDF</option>
        </select>
      </div>

      <button
        type="button"
        onClick={() =>
          downloadAcknowledgementPdf({
            heading: "ACKNOWLEDGEMENT",
            body,
            studentName,
            studentId,
            date,
            place,
            pageSize,
          })
        }
        className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
      >
        <Download className="h-4 w-4" />
        Download Acknowledgement PDF
      </button>
    </div>
  );
}

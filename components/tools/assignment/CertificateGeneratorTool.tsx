"use client";

import { useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import {
  downloadCertificatePdf,
  type CertificateData,
} from "@/lib/document-pdf-generators";

const INITIAL_CERT: CertificateData = {
  certType: "Certificate of Completion",
  recipientName: "Jordan Rivera",
  achievementLine: "for successfully completing the semester workshop and capstone project on",
  eventOrCourse: "Full-Stack Web Engineering & Cloud Deployment",
  organization: "University Developer Student Club",
  issueDate: "December 3, 2026",
  signatory1Name: "Dr. Sarah Jenkins",
  signatory1Title: "Faculty Advisor",
  signatory2Name: "Alex Kim",
  signatory2Title: "Club Lead",
  serialId: "SK-2026-084",
  borderStyle: "classic-gold",
};

export function CertificateGeneratorTool() {
  const [data, setData] = useState<CertificateData>(INITIAL_CERT);

  const update = <K extends keyof CertificateData>(key: K, val: CertificateData[K]) =>
    setData((prev) => ({ ...prev, [key]: val }));

  const borderColor =
    data.borderStyle === "classic-gold"
      ? "#b48223"
      : data.borderStyle === "modern-blue"
        ? "#2563eb"
        : "#3f3f46";

  return (
    <div className="space-y-6">
      {/* Live Landscape Certificate Preview */}
      <div className="mx-auto max-w-3xl">
        <div className="relative aspect-[1.414/1] w-full overflow-hidden rounded-xl border border-zinc-200 bg-white p-6 text-center text-zinc-900 shadow-sm sm:p-10">
          <div
            className="pointer-events-none absolute inset-3 border-4"
            style={{ borderColor }}
          />
          <div className="pointer-events-none absolute inset-5 border border-zinc-300" />

          <div className="relative flex h-full flex-col justify-between py-2 sm:py-4">
            <div>
              <p
                className="text-[11px] font-bold uppercase tracking-widest sm:text-xs"
                style={{ color: borderColor }}
              >
                {data.organization || "ORGANIZATION"}
              </p>
              <h3 className="mt-2 text-lg font-bold uppercase tracking-wide text-zinc-950 sm:text-2xl">
                {data.certType || "Certificate"}
              </h3>
              <div
                className="mx-auto mt-2 h-0.5 w-24"
                style={{ backgroundColor: borderColor }}
              />
            </div>

            <div className="px-4">
              <p className="text-xs text-zinc-500">
                This certificate is proudly presented to
              </p>
              <p className="mt-1 font-serif text-2xl font-bold italic text-zinc-950 sm:text-3xl">
                {data.recipientName || "Recipient Name"}
              </p>
              <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-zinc-600 sm:text-sm">
                {data.achievementLine} <strong>{data.eventOrCourse}</strong>
              </p>
            </div>

            <div className="grid grid-cols-3 items-end gap-4 px-4 pt-2 text-[11px]">
              <div>
                {data.signatory1Name && (
                  <>
                    <div className="mx-auto mb-1 w-28 border-t border-zinc-400" />
                    <p className="font-semibold text-zinc-900">{data.signatory1Name}</p>
                    <p className="text-[10px] text-zinc-500">{data.signatory1Title}</p>
                  </>
                )}
              </div>
              <div className="text-[10px] text-zinc-500">
                <p>Issued: {data.issueDate || "—"}</p>
                {data.serialId && <p>ID: {data.serialId}</p>}
              </div>
              <div>
                {data.signatory2Name && (
                  <>
                    <div className="mx-auto mb-1 w-28 border-t border-zinc-400" />
                    <p className="font-semibold text-zinc-900">{data.signatory2Name}</p>
                    <p className="text-[10px] text-zinc-500">{data.signatory2Title}</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Controls */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Certificate Type
          </label>
          <select
            value={data.certType}
            onChange={(e) => update("certType", e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option>Certificate of Completion</option>
            <option>Certificate of Achievement</option>
            <option>Certificate of Participation</option>
            <option>Certificate of Appreciation</option>
            <option>Project Completion Certificate</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Border Theme
          </label>
          <select
            value={data.borderStyle}
            onChange={(e) =>
              update("borderStyle", e.target.value as CertificateData["borderStyle"])
            }
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="classic-gold">Classic Gold</option>
            <option value="modern-blue">Modern Blue</option>
            <option value="minimal-slate">Minimal Slate</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Recipient Name
          </label>
          <input
            type="text"
            value={data.recipientName}
            onChange={(e) => update("recipientName", e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Achievement / Citation Text
          </label>
          <input
            type="text"
            value={data.achievementLine}
            onChange={(e) => update("achievementLine", e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Course / Event / Project
          </label>
          <input
            type="text"
            value={data.eventOrCourse}
            onChange={(e) => update("eventOrCourse", e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Organization / University
          </label>
          <input
            type="text"
            value={data.organization}
            onChange={(e) => update("organization", e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Issue Date
          </label>
          <input
            type="text"
            value={data.issueDate}
            onChange={(e) => update("issueDate", e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Certificate ID (optional)
          </label>
          <input
            type="text"
            value={data.serialId}
            onChange={(e) => update("serialId", e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Signatory 1 Name &amp; Title
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={data.signatory1Name}
              onChange={(e) => update("signatory1Name", e.target.value)}
              placeholder="Name"
              className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
            />
            <input
              type="text"
              value={data.signatory1Title}
              onChange={(e) => update("signatory1Title", e.target.value)}
              placeholder="Title"
              className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Signatory 2 Name &amp; Title
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={data.signatory2Name}
              onChange={(e) => update("signatory2Name", e.target.value)}
              placeholder="Name"
              className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
            />
            <input
              type="text"
              value={data.signatory2Title}
              onChange={(e) => update("signatory2Title", e.target.value)}
              placeholder="Title"
              className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => downloadCertificatePdf(data)}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <Download className="h-4 w-4" />
          Download Landscape Certificate PDF
        </button>
        <button
          type="button"
          onClick={() => setData(INITIAL_CERT)}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-zinc-200 px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
      </div>
    </div>
  );
}

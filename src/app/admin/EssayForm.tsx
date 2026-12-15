"use client";

import { useEffect, useState } from "react";
import EssayArticle from "../essays/EssayArticle";
import { createEssayAction, updateEssayAction } from "./actions";
import type { Essay } from "@/lib/essays";

type EssayFormProps =
  | { mode: "create"; essay?: undefined }
  | { mode: "edit"; essay: Essay };

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// Year options: a few back, a couple forward from a fixed anchor. (Avoids
// Date.now(); essays are dated by hand anyway.) Newest first.
const YEARS = Array.from({ length: 9 }, (_, i) => 2028 - i);
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

// Create/edit form. Month/day/year come from dropdowns. Day is optional — if
// left blank, the reader page shows just "Month Year". The body lives in a
// textarea you can edit directly; uploading a .md/.txt fills it. A live preview
// renders through the real EssayArticle. On edit, everything is pre-filled and
// you can change just the title/date without touching the body.
export default function EssayForm({ mode, essay }: EssayFormProps) {
  const [title, setTitle] = useState(essay?.title ?? "");
  const [month, setMonth] = useState(essay?.month ?? "");
  const [day, setDay] = useState<string>(essay?.day != null ? String(essay.day) : "");
  const [year, setYear] = useState<string>(essay ? String(essay.year) : "");
  // Raw Markdown body. Pre-filled on edit; uploading a .md/.txt fills it.
  const [bodyText, setBodyText] = useState<string>(essay?.body ?? "");
  // Full-screen preview overlay toggle.
  const [fullPreview, setFullPreview] = useState(false);

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    // Uploading a file just populates the textarea — the textarea is the source
    // of truth that gets submitted (as "bodyText").
    setBodyText(await file.text());
  }

  // Close the full-screen preview on Escape.
  useEffect(() => {
    if (!fullPreview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullPreview(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullPreview]);

  const action = mode === "create" ? createEssayAction : updateEssayAction;
  // Reader-page date preview: "Month Day, Year" when a day is set, else "Month Year".
  const previewDate =
    month && year
      ? day
        ? `${month} ${day}, ${year}`
        : `${month} ${year}`
      : month || "";

  const label = "block text-xs font-medium text-neutral-500 mb-1.5";
  const field =
    "w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 " +
    "shadow-sm outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10";

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <form action={action} className="space-y-4">
        {mode === "edit" && <input type="hidden" name="currentSlug" value={essay.slug} />}

        <div>
          <label className={label} htmlFor="f-title">Title</label>
          <input
            id="f-title"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="The title of the essay"
            className={field}
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className={label} htmlFor="f-month">Month</label>
            <select
              id="f-month"
              name="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              required
              className={field}
            >
              <option value="" disabled>Select…</option>
              {MONTHS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="f-day">Day <span className="text-neutral-400">(optional)</span></label>
            <select
              id="f-day"
              name="day"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className={field}
            >
              <option value="">—</option>
              {DAYS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="f-year">Year</label>
            <select
              id="f-year"
              name="year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              required
              className={field}
            >
              <option value="" disabled>Select…</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className={label + " mb-0"} htmlFor="f-bodyText">
              Body — Markdown (headings, **bold**, *italic*, links, lists, &gt; quotes)
            </label>
            <label className="cursor-pointer text-xs font-medium text-neutral-600 hover:text-neutral-900">
              Upload .md / .txt
              <input
                type="file"
                accept=".md,.markdown,.txt,text/markdown,text/plain"
                onChange={onFileChange}
                className="hidden"
              />
            </label>
          </div>
          {/* The textarea is submitted as the body. A file upload just fills it. */}
          <textarea
            id="f-bodyText"
            name="bodyText"
            value={bodyText}
            onChange={(e) => setBodyText(e.target.value)}
            required
            rows={12}
            placeholder="Write Markdown here, or upload a .md / .txt above."
            className={field + " resize-y font-mono leading-relaxed"}
          />
        </div>

        <button
          type="submit"
          className="rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-700"
        >
          {mode === "create" ? "Publish essay" : "Save changes"}
        </button>
      </form>

      {/* Live preview in the real essay styling. */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">Preview</p>
          <button
            type="button"
            onClick={() => setFullPreview(true)}
            disabled={!title && !bodyText.trim()}
            className="text-xs font-medium text-neutral-600 transition hover:text-neutral-900 disabled:opacity-40"
          >
            Full screen ↗
          </button>
        </div>
        <div className="rounded-lg border border-[#ddd5bf] bg-[#f5f1e6] p-6">
          {title || bodyText.trim() ? (
            <EssayArticle
              essay={{ title: title || "Untitled", date: previewDate, body: bodyText }}
              preview
            />
          ) : (
            <p className="text-sm text-neutral-400">
              Fill in the fields to see a preview.
            </p>
          )}
        </div>
      </div>

      {/* Full-screen preview: the essay rendered exactly as the reading page
          shows it (same paper background, centered column, fleuron). Driven by
          the live form state, so it updates if you edit and reopen. */}
      {fullPreview && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-[#f5f1e6]"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setFullPreview(false)}
            className="fixed right-5 top-5 z-10 rounded-md border border-[#ddd5bf] bg-white/80 px-3 py-1.5 text-sm font-medium text-neutral-700 backdrop-blur transition hover:bg-white"
          >
            Close ✕
          </button>
          <div className="box-border min-h-screen px-6 py-16">
            <EssayArticle
              essay={{ title: title || "Untitled", date: previewDate, body: bodyText }}
              preview
            />
          </div>
        </div>
      )}
    </div>
  );
}

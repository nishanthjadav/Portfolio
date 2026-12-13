"use client";

import { useState } from "react";
import EssayForm from "./EssayForm";
import { deleteEssayAction } from "./actions";
import type { Essay } from "@/lib/essays";

// List of published essays with inline edit + delete.
export default function EssayList({ essays }: { essays: Essay[] }) {
  const [editing, setEditing] = useState<string | null>(null);

  if (essays.length === 0) {
    return <p className="text-sm text-neutral-400">No essays yet.</p>;
  }

  return (
    <ul className="divide-y divide-neutral-200">
      {essays.map((essay) => (
        <li key={essay.slug} className="py-4 first:pt-0">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">{essay.title}</div>
              <div className="mt-0.5 text-xs text-neutral-500">
                {essay.date} · <span className="text-neutral-400">/essays/{essay.slug}</span>
              </div>
            </div>
            <div className="flex flex-shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(editing === essay.slug ? null : essay.slug)}
                className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium transition hover:bg-neutral-100"
              >
                {editing === essay.slug ? "Close" : "Edit"}
              </button>
              <form
                action={deleteEssayAction}
                onSubmit={(e) => {
                  if (!confirm(`Delete “${essay.title}”? This cannot be undone.`)) e.preventDefault();
                }}
              >
                <input type="hidden" name="slug" value={essay.slug} />
                <button
                  type="submit"
                  className="rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                >
                  Delete
                </button>
              </form>
            </div>
          </div>

          {editing === essay.slug && (
            <div className="mt-5 rounded-lg border border-neutral-200 bg-neutral-50 p-5">
              <EssayForm mode="edit" essay={essay} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

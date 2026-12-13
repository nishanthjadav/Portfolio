"use client";

import { useState, useTransition } from "react";
import { setUpNextAction } from "./actions";

// Single-field editor for the "up next" teaser on the essays list page.
// Submitting empty clears it (the action maps "" → null).
//
// Deliberately does NOT trigger a page navigation: it calls the server action
// directly and shows an inline "Saved" note, so saving the teaser never
// reloads /admin and wipes unsaved state in the New-essay form.
export default function UpNextEditor({ current }: { current: string }) {
  const [value, setValue] = useState(current);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    startTransition(async () => {
      await setUpNextAction(value);
      setSaved(true);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-xl items-center gap-2">
      <input
        name="upNext"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setSaved(false);
        }}
        placeholder="Title of the next essay (blank to hide)"
        className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10"
      />
      <button
        type="submit"
        disabled={pending}
        className="flex-shrink-0 rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:opacity-50"
      >
        {pending ? "Saving…" : "Save"}
      </button>
      {saved && !pending && (
        <span className="flex-shrink-0 text-sm text-green-700">Saved</span>
      )}
    </form>
  );
}

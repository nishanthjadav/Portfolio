"use client";

import { setUpNextAction } from "./actions";

// Single-field editor for the "up next" teaser on the essays list page.
// Submitting empty clears it (the action maps "" → null).
export default function UpNextEditor({ current }: { current: string }) {
  return (
    <form action={setUpNextAction} className="flex max-w-xl gap-2">
      <input
        name="upNext"
        defaultValue={current}
        placeholder="Title of the next essay (blank to hide)"
        className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10"
      />
      <button
        type="submit"
        className="flex-shrink-0 rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700"
      >
        Save
      </button>
    </form>
  );
}

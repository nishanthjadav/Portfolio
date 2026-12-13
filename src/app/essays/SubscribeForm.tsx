"use client";

import { useState, useTransition } from "react";
import { subscribeAction } from "./subscribe";

// Email signup from the list mockup: a single underlined row with a right-
// aligned "Subscribe →" button. Submits to the Buttondown newsletter via the
// subscribeAction server action; Buttondown sends a double opt-in confirmation
// and owns the list. Shows a friendly error inline if something fails.
export default function SubscribeForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setError(null);
    startTransition(async () => {
      const result = await subscribeAction(email);
      if (result.ok) {
        setStatus("done");
      } else {
        setError(result.error ?? "Something went wrong. Try again.");
      }
    });
  }

  if (status === "done") {
    return (
      <div className="mt-[72px]">
        <p className="text-[14px]" style={{ color: "#69634f" }}>
          Thanks, you&apos;ll get the next one!
        </p>
        <p className="mt-1 text-[12px] italic" style={{ color: "#69634f" }}>
          Check your inbox to confirm.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-[72px] max-w-[340px]">
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-3"
        style={{ borderBottom: "1px solid #26231c" }}
      >
        <label htmlFor="essay-email" className="sr-only">
          Email
        </label>
        <input
          id="essay-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email, for the next one"
          className="min-w-0 flex-1 bg-transparent text-[13px] outline-none focus-visible:outline-none"
          style={{ height: 34, border: 0, color: "#26231c", fontFamily: "inherit" }}
        />
        <button
          type="submit"
          disabled={pending}
          className="cursor-pointer bg-transparent text-[13px] transition-opacity hover:opacity-60 disabled:opacity-40"
          style={{ height: 32, border: 0, color: "#26231c", fontFamily: "inherit" }}
        >
          {pending ? "…" : "Subscribe →"}
        </button>
      </form>
      {error ? (
        <p className="mt-2 text-[12px]" style={{ color: "#8a3d1c" }}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

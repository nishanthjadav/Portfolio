import type { Metadata } from "next";
import Link from "next/link";
import { getEssays, getUpNext } from "@/lib/essays";
import SubscribeForm from "./SubscribeForm";

export const metadata: Metadata = {
  title: "Essays",
  description: "Essays by Nishanth Jadav — longer-form writing, newest first.",
  openGraph: {
    title: "Essays · Nishanth Jadav",
    description: "Essays by Nishanth Jadav — longer-form writing, newest first.",
    url: "/essays",
    type: "website",
  },
  alternates: { canonical: "/essays" },
};

// ISR safety net (see the reading page). Mutations revalidate /essays so the
// list and up-next teaser update instantly on publish/edit/delete.
export const revalidate = 3600;

// Palette is pinned to the design mockup (essays-list.html), which runs a
// warmer paper/ink than the rest of the site. Scoped inline here so the
// essays section reads as its own place without shifting the global tokens.
const PAPER = "#f5f1e6";
const INK = "#26231c";
const MUTED = "#69634f";
const RULE = "#ddd5bf";
// Faded tone for the "Coming soon" row — lighter than MUTED so it visibly
// recedes and reads as non-interactive.
const FAINT = "#b3aa94";

export default async function EssaysList() {
  const [essays, upNext] = await Promise.all([getEssays(), getUpNext()]);
  return (
    <div
      className="min-h-screen box-border"
      style={{ background: PAPER, color: INK, padding: "56px 24px 64px" }}
    >
      <main className="essay-enter mx-auto" style={{ maxWidth: 600 }}>
        {/* Back to the rest of the site — the one link off this page. */}
        <Link
          href="/"
          className="text-[13px] italic no-underline transition-opacity hover:opacity-60"
          style={{ color: MUTED }}
        >
          ← Nishanth Jadav
        </Link>

        <h1 className="mt-6 mb-9 text-[28px] font-medium">Essays</h1>

        {/* "Coming soon" teaser — faded well below the real essays so it
            clearly reads as not-yet-available, not a link. */}
        {upNext ? (
          <div
            className="flex items-baseline justify-between gap-6 py-6 text-[16px] select-none"
            style={{ borderTop: `1px solid ${RULE}`, color: FAINT }}
          >
            <span>{upNext.title}</span>
            <span className="whitespace-nowrap text-[13px] italic" style={{ color: FAINT }}>
              Coming soon
            </span>
          </div>
        ) : null}

        {/* Published essays, newest first. */}
        {essays.map((essay) => (
          <Link
            key={essay.slug}
            href={`/essays/${essay.slug}`}
            className="flex items-baseline justify-between gap-6 py-6 text-[16px] no-underline transition-opacity hover:opacity-60"
            style={{ borderTop: `1px solid ${RULE}`, color: INK }}
          >
            <span>{essay.title}</span>
            <span className="whitespace-nowrap text-[13px] italic" style={{ color: MUTED }}>
              {essay.listDate}
            </span>
          </Link>
        ))}

        <SubscribeForm />
      </main>
    </div>
  );
}

// Essay content + routing source of truth.
//
// The design mockups (essays-list.html / essay-reading.html) are static and
// use placeholder copy. This module replaces that with a real, data-driven
// list so each essay gets its own route at /essays/<slug>, newest first.
//
// To publish a new essay: prepend an entry to ESSAYS (keep it newest-first).
// `body` is an array of paragraphs — a one-sentence paragraph renders as a
// standalone line, matching the "A short line can stand alone." beat in the
// reading mockup.

export type Essay = {
  slug: string;
  title: string;
  // Short label shown on the list page (e.g. "December"). Mirrors the mockup,
  // which labels each row by month only.
  month: string;
  // Full date shown under the title on the reading page (e.g. "December 2026").
  date: string;
  // Paragraphs of body copy, in order.
  body: string[];
};

// The row teased at the top of the list page: the next essay, not yet a link.
// Matches the greyed "up next" row in the mockup. Set to null to hide it.
export const UP_NEXT: { title: string } | null = {
  title: "The title of your next essay",
};

// Newest first. The first entry is the "latest" essay.
export const ESSAYS: Essay[] = [
  {
    slug: "your-latest-essay-title",
    title: "Your latest essay title",
    month: "December",
    date: "December 2026",
    body: [
      "This is where the essay opens. A first paragraph sets up the thought you keep coming back to, in a sentence or two that sounds like you talking.",
      "The second paragraph is here to show the rhythm of the page: how long a line runs, how much air sits between ideas, and how the type feels after a minute of reading.",
      "A short line can stand alone.",
      "Then the essay carries on until it lands somewhere, and the page gets out of the way while it does.",
    ],
  },
  {
    slug: "an-earlier-essay-title",
    title: "An earlier essay title",
    month: "November",
    date: "November 2026",
    body: [
      "This is where the essay opens. A first paragraph sets up the thought you keep coming back to, in a sentence or two that sounds like you talking.",
      "The second paragraph is here to show the rhythm of the page: how long a line runs, how much air sits between ideas, and how the type feels after a minute of reading.",
      "A short line can stand alone.",
      "Then the essay carries on until it lands somewhere, and the page gets out of the way while it does.",
    ],
  },
  {
    slug: "a-third-essay-title",
    title: "A third essay title",
    month: "October",
    date: "October 2026",
    body: [
      "This is where the essay opens. A first paragraph sets up the thought you keep coming back to, in a sentence or two that sounds like you talking.",
      "The second paragraph is here to show the rhythm of the page: how long a line runs, how much air sits between ideas, and how the type feels after a minute of reading.",
      "A short line can stand alone.",
      "Then the essay carries on until it lands somewhere, and the page gets out of the way while it does.",
    ],
  },
  {
    slug: "your-first-essay-title",
    title: "Your first essay title",
    month: "September",
    date: "September 2026",
    body: [
      "This is where the essay opens. A first paragraph sets up the thought you keep coming back to, in a sentence or two that sounds like you talking.",
      "The second paragraph is here to show the rhythm of the page: how long a line runs, how much air sits between ideas, and how the type feels after a minute of reading.",
      "A short line can stand alone.",
      "Then the essay carries on until it lands somewhere, and the page gets out of the way while it does.",
    ],
  },
];

export function getEssay(slug: string): Essay | undefined {
  return ESSAYS.find((e) => e.slug === slug);
}

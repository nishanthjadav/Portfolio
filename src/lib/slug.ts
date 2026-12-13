// Pure text helpers shared by the client-side admin preview and the server-side
// data layer. Keeping them here (no React, no DB, no "use server"/"use client")
// means the exact same logic runs in the browser preview and when the body is
// stored/read — the preview can never drift from what actually gets saved.

/**
 * Turn a title into a URL slug: lowercase, non-alphanumerics → single dashes,
 * trimmed. Mirrors the hand-authored slugs the essays shipped with
 * (e.g. "Your latest essay title" → "your-latest-essay-title").
 */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Split raw text into paragraphs on blank lines. One blank line (or more)
 * separates paragraphs; surrounding whitespace is trimmed and empty chunks are
 * dropped.
 */
export function toParagraphs(raw: string): string[] {
  return raw
    .replace(/\r\n/g, "\n") // normalize Windows line endings (Notepad!)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/**
 * Lightweight Markdown → plain-text paragraphs, for contexts that can't run the
 * full React renderer (the RSS feed and newsletter emails). Strips the common
 * inline/heading markers so a heading or **bold** doesn't show raw asterisks in
 * an email client. Not a full parser — just enough to read cleanly as text.
 */
export function markdownToPlainParagraphs(raw: string): string[] {
  return toParagraphs(raw).map((p) =>
    p
      .replace(/^#{1,6}\s+/gm, "") // heading markers
      .replace(/^>\s?/gm, "") // blockquote markers
      .replace(/^[-*+]\s+/gm, "• ") // bullet list markers
      .replace(/\*\*(.+?)\*\*/g, "$1") // bold
      .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1$2") // italic
      .replace(/\[(.+?)\]\((.+?)\)/g, "$1 ($2)") // links → text (url)
      .trim()
  );
}

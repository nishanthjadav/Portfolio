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
 * Split raw essay text into paragraphs on blank lines. One blank line (or more)
 * separates paragraphs; surrounding whitespace is trimmed and empty chunks are
 * dropped. This is the single source of truth for "paragraphs only" formatting:
 * the uploaded .txt is stored raw and run through this at read time.
 */
export function toParagraphs(raw: string): string[] {
  return raw
    .replace(/\r\n/g, "\n") // normalize Windows line endings (Notepad!)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

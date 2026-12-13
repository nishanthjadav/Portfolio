import Link from "next/link";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import type { Essay } from "@/lib/essays";

// Shared reading-page article. Rendered by the public essay page
// (src/app/essays/[slug]/page.tsx) and by the admin live preview, so the two
// can never drift. Palette matches the essays mockups (warm paper/ink).
//
// The body is raw Markdown, rendered with react-markdown. We only style a
// prose-focused subset (headings, bold/italic, links, lists, blockquotes,
// horizontal rules) — no code blocks or tables, to keep essays reading like
// prose, not docs. react-markdown is XSS-safe by default (no raw HTML).
const INK = "#26231c";
const MUTED = "#69634f";
const ORNAMENT = "#8a3d1c";
const RULE = "#ddd5bf";

// Custom renderers so Markdown elements match the warm essay aesthetic. Shared
// wrap rule: break long unbroken tokens so nothing overflows the column.
const BREAK = "break-words [overflow-wrap:anywhere]";

const markdownComponents: Components = {
  p: ({ children }) => <p className={`mb-6 ${BREAK}`}>{children}</p>,
  // Body headings. The essay *title* comes from the Title field, so a single
  // "#" in the body is treated the same as "##" (an h2) rather than a second
  // page title — keeps a stray top-level heading looking intentional.
  h1: ({ children }) => (
    <h2 className={`mt-10 mb-4 text-[20px] font-medium leading-[1.3] ${BREAK}`}>{children}</h2>
  ),
  h2: ({ children }) => (
    <h2 className={`mt-10 mb-4 text-[20px] font-medium leading-[1.3] ${BREAK}`}>{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className={`mt-8 mb-3 text-[17px] font-medium leading-[1.3] ${BREAK}`}>{children}</h3>
  ),
  strong: ({ children }) => <strong className="font-medium">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`underline decoration-1 underline-offset-[3px] transition-opacity hover:opacity-60 ${BREAK}`}
      style={{ textDecorationColor: ORNAMENT }}
    >
      {children}
    </a>
  ),
  ul: ({ children }) => <ul className="mb-6 list-disc pl-6 space-y-2">{children}</ul>,
  ol: ({ children }) => <ol className="mb-6 list-decimal pl-6 space-y-2">{children}</ol>,
  li: ({ children }) => <li className={BREAK}>{children}</li>,
  blockquote: ({ children }) => (
    <blockquote
      className="my-6 pl-4 italic"
      style={{ borderLeft: `2px solid ${ORNAMENT}`, color: MUTED }}
    >
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-8" style={{ border: 0, borderTop: `1px solid ${RULE}` }} />,
};

type EssayArticleProps = {
  // Only the fields the article renders — callers can pass a full Essay or a
  // preview object assembled from unsaved form input.
  essay: Pick<Essay, "title" | "date" | "body">;
  // Preview mode (admin): drop the "← Essays" back link and the page-enter
  // animation, since it's rendered inside the dashboard, not as a real page.
  preview?: boolean;
};

export default function EssayArticle({ essay, preview = false }: EssayArticleProps) {
  return (
    <article
      className={preview ? "mx-auto" : "essay-enter mx-auto"}
      style={{ maxWidth: 640, color: INK }}
    >
      {!preview && (
        <Link
          href="/essays"
          className="text-[13px] italic no-underline transition-opacity hover:opacity-60"
          style={{ color: MUTED }}
        >
          ← Essays
        </Link>
      )}

      <header className="text-center" style={{ margin: preview ? "0 0 48px" : "72px 0 48px" }}>
        <h1 className="mb-3 text-[28px] font-medium leading-[1.35] break-words">{essay.title}</h1>
        <div className="text-[13px] italic" style={{ color: MUTED }}>
          {essay.date}
        </div>
      </header>

      <div className="text-[15px] leading-[1.85]">
        <ReactMarkdown components={markdownComponents}>{essay.body}</ReactMarkdown>
      </div>

      <Fleuron />

      {/* Author's note — understated, below the ornament. */}
      <p className="mt-6 text-center text-[12px] italic" style={{ color: MUTED }}>
        Note: this essay was written without the use of AI.
      </p>
    </article>
  );
}

/**
 * End-of-essay ornament: the aleph fleuron from the design file
 * (essays-designs/aleph.html). A centered aleph glyph in the rust ornament
 * color, flanked by two thin hairline rules that fade toward the center —
 * the rules are the `::before`/`::after` lines from the mockup, rebuilt as
 * two flex-growing 1px spans at 45% opacity.
 */
function Fleuron() {
  return (
    <div
      aria-hidden="true"
      className="mt-12 mx-auto flex items-center gap-[12px] max-w-[140px]"
      style={{ color: ORNAMENT }}
    >
      <span className="flex-1 h-px bg-current opacity-45" />
      <svg width="32" height="16" viewBox="0 0 48 24">
        <path
          fill="currentColor"
          d="M32.55 5.29Q32.55 6 32.11 6.55Q31.51 5.95 31.03 5.95Q30.51 5.95 29.74 6.65Q27.45 8.65 25.98 12.01L31 17.63Q32.01 18.74 32.01 19.61Q32.01 20.16 31.8 20.69Q31.59 21.23 31.26 21.61Q30.92 22 30.72 22Q30.59 22 30.56 21.87Q30.19 20.76 28.61 19.19L20.21 9.83Q19.04 10.64 18.52 11.47Q18 12.3 18 13.36Q18 14.09 18.34 14.88Q18.68 15.67 19.42 16.72Q20.15 17.74 20.5 18.53Q20.84 19.32 20.84 20.08Q20.84 20.95 20.52 21.56H15.45V20.55H17.18Q17.91 20.55 17.91 19.77Q17.91 19.37 17.61 18.82Q17.31 18.27 16.95 17.56Q16.58 16.85 16.28 15.98Q15.99 15.11 15.99 14.06Q15.99 12.94 16.7 11.75Q17.42 10.56 18.67 9.67L19.52 9.1L17.28 6.58Q16.28 5.41 16.28 4.28Q16.28 3.74 16.49 3.23Q16.7 2.71 17 2.36Q17.31 2 17.47 2Q17.63 2 17.74 2.32Q17.99 3.07 20.31 5.73L24.65 10.52Q26.41 7.94 29.11 5.95Q28.16 5.95 27.59 5.48Q27.03 5 27.03 4.18Q27.03 3.47 27.46 2.8Q27.9 2.13 28.29 2.13Q28.38 2.13 28.4 2.22Q28.41 2.31 28.41 2.58Q28.41 2.98 28.58 3.15Q28.74 3.32 29.21 3.32L30.69 3.28Q31.56 3.28 32.05 3.82Q32.55 4.36 32.55 5.29Z"
        />
      </svg>
      <span className="flex-1 h-px bg-current opacity-45" />
    </div>
  );
}

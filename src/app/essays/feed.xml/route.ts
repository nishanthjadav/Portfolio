import { getEssays } from "@/lib/essays";
import { siteUrl } from "@/lib/siteUrl";
import { markdownToPlainParagraphs } from "@/lib/slug";

// RSS feed for the essays, served at /essays/feed.xml. Standard feed for
// readers / feed apps. A short revalidate keeps it at most a few minutes stale;
// publish/edit/delete also revalidate it via revalidatePath.
export const revalidate = 300;

const SITE_URL = siteUrl();

// Escape the five XML-significant characters so titles/bodies can't break the feed.
function xmlEscape(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const essays = await getEssays();

  const items = essays
    .map((essay) => {
      const url = `${SITE_URL}/essays/${essay.slug}`;
      // Markdown → plain paragraphs → simple HTML body for feed readers.
      const html = markdownToPlainParagraphs(essay.body)
        .map((p) => `<p>${xmlEscape(p)}</p>`)
        .join("");
      return `    <item>
      <title>${xmlEscape(essay.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${xmlEscape(html)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Essays · Nishanth Jadav</title>
    <link>${SITE_URL}/essays</link>
    <description>Essays by Nishanth Jadav — longer-form writing, newest first.</description>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EssayArticle from "../EssayArticle";
import { getEssay, getEssays } from "@/lib/essays";

// Pre-render every known essay at build time so navigating to one in production
// is fully static — no DB round-trip on the request path, so it loads instantly.
// `dynamicParams = true` keeps new essays working: a slug not seen at build time
// renders on first request and is then cached (ISR). Publish/edit/delete call
// revalidatePath, so cached pages update immediately rather than waiting out
// the hourly `revalidate` fallback.
export const dynamicParams = true;
export const revalidate = 3600;

export async function generateStaticParams() {
  const essays = await getEssays();
  return essays.map((essay) => ({ slug: essay.slug }));
}

const PAPER = "#f5f1e6";
const INK = "#26231c";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const essay = await getEssay(slug);
  if (!essay) return {};
  return {
    title: essay.title,
    description: `${essay.title} — an essay by Nishanth Jadav, ${essay.date}.`,
    openGraph: {
      title: `${essay.title} · Nishanth Jadav`,
      description: `An essay by Nishanth Jadav, ${essay.date}.`,
      url: `/essays/${essay.slug}`,
      type: "article",
    },
    alternates: { canonical: `/essays/${essay.slug}` },
  };
}

export default async function EssayReading({ params }: Params) {
  const { slug } = await params;
  const essay = await getEssay(slug);
  if (!essay) notFound();

  return (
    <div
      className="min-h-screen box-border"
      style={{ background: PAPER, color: INK, padding: "64px 24px" }}
    >
      <EssayArticle essay={essay} />
    </div>
  );
}

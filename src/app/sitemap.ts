import type { MetadataRoute } from "next";
import { getEssays } from "@/lib/essays";
import { siteUrl } from "@/lib/siteUrl";

const SITE_URL = siteUrl();

// `lastModified` intentionally uses build time (not `new Date()` at request
// time) so search engines see a stable date until the next deploy. The routes
// below match the app's real navigation — landing, portfolio, interactive,
// the essays index, and one page per essay (now pulled from the DB). Priority
// is a hint, not a directive. Mutations revalidate /sitemap.xml so new essays
// appear here without a redeploy.
const BUILD_TIME = new Date();

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const essays = await getEssays();
  return [
    {
      url: `${SITE_URL}/`,
      lastModified: BUILD_TIME,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/portfolio`,
      lastModified: BUILD_TIME,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/essays`,
      lastModified: BUILD_TIME,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...essays.map((essay) => ({
      url: `${SITE_URL}/essays/${essay.slug}`,
      lastModified: BUILD_TIME,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    {
      url: `${SITE_URL}/interactive`,
      lastModified: BUILD_TIME,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];
}

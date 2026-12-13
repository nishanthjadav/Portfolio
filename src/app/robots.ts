import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";

// `robots.txt` needs an absolute URL for `sitemap` (bots don't resolve relative paths).
const SITE_URL = siteUrl();

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

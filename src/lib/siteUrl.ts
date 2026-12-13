// Canonical site URL used for metadata, sitemap, robots, and the RSS feed.
//
// Resolution order:
//   1. NEXT_PUBLIC_SITE_URL (the pinned production domain) — but only if it's a
//      non-empty value. An empty string is "set but blank", which `??` would
//      wrongly accept and then `new URL("")` throws; we guard against that.
//   2. VERCEL_URL (the per-deployment host) for preview deploys.
//   3. localhost for `next dev`.
export function siteUrl(): string {
  const pinned = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (pinned) return pinned;
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

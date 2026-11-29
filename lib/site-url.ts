/**
 * The canonical site origin — used by the sitemap, robots.txt, canonical tags, Open Graph and JSON-LD.
 * Resolution order (first VALID value wins):
 *   1. NEXT_PUBLIC_SITE_URL — set this when you attach a custom domain
 *   2. VERCEL_PROJECT_PRODUCTION_URL — set by Vercel to the production domain
 *   3. the current production domain
 * A value that is not an https URL, or still holds a placeholder such as "TUMHARA-DOMAIN.com",
 * "your-domain.com" or "example.com", is ignored: a placeholder canonical would tell Google that
 * every page belongs to a site that does not exist.
 */
const FALLBACK = "https://instagrabs.vercel.app";
const PLACEHOLDER = /(^|\.)(tumhara[-.]?domain|your[-.]?domain|yourdomain|domain|example)\.[a-z.]+$|^localhost$|^127\./i;

export function siteOrigin(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`);
    if (u.protocol !== "https:" || PLACEHOLDER.test(u.hostname)) return null;
    return u.origin;
  } catch {
    return null;
  }
}

export const SITE_URL =
  siteOrigin(process.env.NEXT_PUBLIC_SITE_URL) ?? siteOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL) ?? FALLBACK;

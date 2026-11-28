import { MetadataRoute } from "next";
import { REGISTRY } from "@/lib/registry";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { SITE_URL } from "@/lib/site-url";
import { isNoindex } from "@/lib/seo-noindex";

/** Last substantive content change of the static pages. Bump it when page copy changes — a lastmod
 *  that moves on every deploy teaches Google to ignore it. Blog posts use their own date. */
const CONTENT_UPDATED = new Date("2026-11-28T00:00:00.000Z");

/**
 * Sitemap registry se banta hai (PRD §17.2) — naya tool jodte hi apne aap aata hai.
 * Only indexable URLs are listed: routes the owner serves with `X-Robots-Tag: noindex` (lib/seo-noindex.ts)
 * stay out, or Search Console reports "Submitted URL marked noindex". None of main's 31 sitemap URLs is noindexed.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = CONTENT_UPDATED;
  const top: { path: string; priority: number }[] = [
    { path: "", priority: 1.0 },
    { path: "/tools", priority: 0.9 },
    { path: "/how-to-download", priority: 0.8 },
    { path: "/blog", priority: 0.8 },
  ];
  const hot = new Set(["/instagram-downloader", "/caption-extractor", "/hashtag-extractor", "/reels-downloader", "/story-downloader", "/photo-downloader"]);
  const seen = new Set<string>(top.map((t) => t.path));
  const tools = REGISTRY.filter((t) => t.href !== "/quick-action").map((t) => ({ path: t.href, priority: hot.has(t.href) ? 0.9 : 0.7 }))
    .filter((t) => !isNoindex(t.path) && (seen.has(t.path) ? false : (seen.add(t.path), true)));
  const info = ["/about", "/privacy-policy", "/terms", "/contact", "/dmca"].map((path) => ({ path, priority: 0.5 }));

  return [
    ...top.map((i) => ({ url: `${SITE_URL}${i.path}`, lastModified, changeFrequency: "weekly" as const, priority: i.priority })),
    ...tools.map((i) => ({ url: `${SITE_URL}${i.path}`, lastModified, changeFrequency: "weekly" as const, priority: i.priority })),
    ...info.map((i) => ({ url: `${SITE_URL}${i.path}`, lastModified, changeFrequency: "monthly" as const, priority: i.priority })),
    ...BLOG_POSTS.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: new Date(`${p.date}T00:00:00.000Z`), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}

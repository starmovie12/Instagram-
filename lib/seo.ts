/** SEO helpers: FAQ data + JSON-LD builders (server-safe, no client deps). */
import { SITE_URL as BASE } from "@/lib/site-url";

export type QA = { q: string; a: string };

export const DEFAULT_FAQ: QA[] = [
  { q: "Is this free?", a: "Yes. InstaGrab is free to use — no account, no limits for normal use. Ads keep it running." },
  { q: "Do I need to log in?", a: "No. We never ask for your Instagram login or password — that's a promise, and a safety feature." },
  { q: "Does it work on private accounts?", a: "No. InstaGrab fetches public content only. Private accounts stay private." },
  { q: "Where is my link stored?", a: "Nowhere. Links are processed in memory to fetch your media and never written to a database." },
  { q: "Is downloading allowed?", a: "Only download content you own or have permission to use. See our Terms for details." },
  { q: "Why did a download fail?", a: "Instagram changes things on their side from time to time; we patch fast — usually within hours. Try again soon." },
];

/** schema.org FAQPage — helps tool pages surface in Google's FAQ-rich results. */
export function faqJsonLd(items: QA[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}

/** schema.org WebApplication — describes the tool itself on the homepage. */
export function webAppJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "InstaGrab",
    url: BASE,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description:
      "Free Instagram downloader for reels, photos, stories and carousels in HD — plus caption and hashtag extraction. No login required.",
  };
}

/** schema.org HowTo — /how-to-download (PRD §8). */
export function howToJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to download social media in HD with InstaGrab",
    description: "Copy a public link, paste it in InstaGrab, and save the media — no login needed.",
    totalTime: "PT1M",
    step: [
      { "@type": "HowToStep", position: 1, name: "Copy the link", text: "In the app, tap Share → Copy link on the public post, reel, video or story." },
      { "@type": "HowToStep", position: 2, name: "Paste it", text: "Open InstaGrab and tap Paste — or paste into the box and press Download. The right app page opens by itself." },
      { "@type": "HowToStep", position: 3, name: "Download", text: "The media is fetched automatically. Tap Download to save it in original quality." },
    ],
  };
}

/** schema.org Organization — who runs the site (Home). Helps Google show the right site name and logo. */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "InstaGrab",
    url: BASE,
    logo: `${BASE}/icons/icon-512.png`,
  };
}

/** schema.org WebSite — the site entity Google uses for the site name in results (Home). */
export function websiteJsonLd() {
  return { "@context": "https://schema.org", "@type": "WebSite", name: "InstaGrab", alternateName: "InstaGrab Downloader", url: BASE, inLanguage: "en" };
}

/** schema.org BreadcrumbList from [name, path] pairs, e.g. [["Home", "/"], ["Tools", "/tools"], ["Reels downloader", "/reels-downloader"]]. */
export function breadcrumbJsonLd(trail: [name: string, path: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${BASE}${path === "/" ? "" : path}` })),
  };
}

/** schema.org BlogPosting for /blog/[slug]. */
export function blogPostingJsonLd(post: { slug: string; title: string; description: string; date: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    mainEntityOfPage: `${BASE}/blog/${post.slug}`,
    image: `${BASE}/opengraph-image`,
    author: { "@type": "Organization", name: "InstaGrab", url: BASE },
    publisher: { "@type": "Organization", name: "InstaGrab", logo: { "@type": "ImageObject", url: `${BASE}/icons/icon-512.png` } },
  };
}

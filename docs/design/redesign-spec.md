# InstaGrab app-shell redesign — feature spec (as shipped on `redesign/app-shell`)

This describes what the branch delivers, so it can be reviewed without the migration history.
Detail per phase lives in `MIGRATION_NOTES.md`.

## Problem

InstaGrab is a free, no-login web tool that saves public Instagram reels, posts, stories and
audio, and gives the caption and hashtags of each post. It also accepts Facebook, YouTube,
TikTok, Pinterest, X and Threads links and carries ~94 creator tools. The production site
(`main`, auto-deployed on Vercel) had four problems:

1. **Looks generic and dated.** Gold/neon/aurora layers, gradient text, glow shadows and a
   looping hero banner. Visitors who arrive from search can't tell it from many other
   downloader sites.
2. **Downloads fail.** Instagram and Facebook links fail on the live site because `main` has no
   fallback extraction engines when Instagram blocks data-centre IPs.
3. **Weak in search.** Every canonical, `og:image` and sitemap URL pointed at a placeholder
   domain (`tumhara-domain.com`). The `/tools` hub rendered client-only (no h1, 4 links in the
   server HTML). Structured data was thin.
4. **No quality gates.** `npm run lint` had no config. There were no end-to-end tests and no CI
   checks on pull requests.

## Constraints

- Every page, API route and `/s/[code]` that exists on `main` must still exist with its title,
  description, canonical, JSON-LD types and sitemap entry. This is checked by
  `scripts/route-inventory.mjs --diff` against `docs/migration/routes-before.json`.
- No env var renamed, no secret read or committed. Work stays on the branch and is never merged
  by the agent.
- The owner's 14 Oct commit sends `X-Robots-Tag: noindex` for 74 routes. That is left unchanged
  (owner decision, see Open decisions).

## Design direction

- **Character:** quick, trustworthy, a little warm.
- **World:** a phone's share sheet and camera roll. White paper surfaces, plus Instagram's
  pink-to-purple light used in three places only: the primary button, the brand word, and the
  story ring around the paste box.
- **Signature:** the story ring. It is static at rest and spins only while a link is being
  fetched.
- **Type:** system UI stack, weight 600 for headings and buttons, sentence-case labels.
- **Colour:** all values come from `app/tokens.css`, in light and dark themes. Text/background
  pairs pass WCAG AA in both themes (`npm run contrast`). Raw colour literals outside the token
  layer fail `scripts/check-colors.mjs`.
- **Motion:** one easing curve and durations of 120–480 ms. Animations use transform and
  opacity only (`scripts/check-css.mjs`). Loops run only for live states. Every animation has a
  `prefers-reduced-motion` fallback.

## User-facing behaviour

**Shell.** Tab screens (Home, Tools, History, Settings) have a header and a bottom nav. Every
other page is a detail screen with a back bar. Light and dark themes. 21 UI languages, with RTL
for ar/ur/fa. Installable PWA with an offline page.

**Home.** One h1 ("Instagram downloader for reels, stories and posts") and a one-line lead.
Below them sits the paste box, which acts as a router: paste, drop or Enter detects the app and
the content type on-device and opens the matching app page, where the download starts
automatically. On desktop (≥ 1024 px) a code-built preview of a finished result sits beside the
box.

**App pages** (one engine for all 7 apps). Each downloader has these states:

| State | What the user sees |
|---|---|
| Idle | Numbered steps |
| Detecting | Story ring spins |
| Loading | Skeleton |
| Result | Media, caption, hashtags, Download HD, Copy caption |
| Carousel result | Every slide |
| Error | Plain message with a retry countdown |
| Offline | Offline notice |

Below the fold, as plain HTML: supported formats, a 3-step how-to, about prose, FAQ, 3–6 related
tools and a disclaimer. Ads appear only under a finished result.

**Tools hub** (`/tools`). Search with a 150 ms debounce, `/` to focus, Esc to clear. Category
pills (5 visible on mobile, all 8 on desktop). Recent tools and a tool of the day. Every tool is
a real link in the server HTML, and `?cat=&q=` restores a shared view.

## SEO

- **Canonical origin:** `lib/site-url.ts` ignores non-https and placeholder values and falls
  back to `VERCEL_PROJECT_PRODUCTION_URL`, then the production domain.
- **Per page:** `og:url` and a `twitter:card` on every page, and one h1 per page.
- **Structured data:** WebApplication, WebSite and Organization on Home. FAQPage, HowTo and
  BreadcrumbList on app pages. BlogPosting and BreadcrumbList on articles.
- **Sitemap:** generated from `lib/registry.ts`. Static pages share one fixed `lastmod` date;
  blog posts keep their own dates.

## Security and reliability

- **API perimeter:** every API route runs behind `withGuard`, which checks origin and
  fetch-site, accepts JSON only, and applies rate limits, honeypots and a tarpit. Clients are
  identified by HMAC subjects. The limiter uses an Upstash store, or memory when Upstash is not
  set.
- **Upstream fetches** go through `safeFetch`, which follows an allow-list, blocks private IPs
  and refuses redirects.
- **Headers:** CSP in report-only mode, plus security headers.
- **Service worker v4:** network-first for navigations, cache-first for static assets, with
  path-only cache keys.
- **Instagram extraction** keeps the fallback engines, so the live download failures are fixed
  as soon as this branch is deployed.

## Quality gates (CI on every PR)

`npm run check` runs typecheck, ESLint 9 (0 errors / 0 warnings), 141 unit tests and three
policy gates:

- colours
- CSS motion
- source: the `innerHTML` allow-list, no "private content" claims, no logging of URLs, IPs or
  tokens

After that, CI runs these steps in order:

1. Build (zero warnings)
2. First-load JS budgets: Home ≤ 150 kB; other routes ≤ their old size + 20 kB; new routes
   ≤ 175 kB
3. Route-inventory diff
4. Playwright e2e on mobile and desktop (38 tests): home routing, every downloader state, a
   quality sweep of 8 pages, security headers

Lighthouse runs as an advisory job.

Lab Core Web Vitals (Pixel 7, 4× CPU throttle) on 6 key pages: LCP 0.67–2.15 s, CLS 0.000,
TBT 137–187 ms.

## Open decisions (owner)

1. **Noindex routes still in the sitemap.** 74 routes carry noindex but are still listed in the
   sitemap, which Search Console reports as "Submitted URL marked noindex". The owner picks
   one fix:
   - **(a)** index the pages that now have full content (recommended for the six app pages), or
   - **(b)** drop the noindexed URLs from the sitemap.
2. **Production domain.** Set `NEXT_PUBLIC_SITE_URL` to the real https domain on Vercel.

## Out of scope

- Changing extractor internals (PRD §25.4 freezes them).
- Moving the CSP from report-only to enforce.
- Merging the PR.

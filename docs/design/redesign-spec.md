# InstaGrab app-shell redesign — feature spec (as shipped on `redesign/app-shell`)

This describes what the branch delivers, so it can be reviewed without the migration history.
Detail per phase lives in `MIGRATION_NOTES.md`. Two independent Goldfish reviews (EGM) were run
against this spec and the code. §Review outcome lists what changed because of them.

## Problem

InstaGrab is a free, no-login web tool that saves public Instagram reels, posts, stories and
audio, and gives the caption and hashtags of each post. It also accepts Facebook, YouTube,
TikTok, Pinterest, X and Threads links and carries ~94 creator tools. The production site
(`main`, auto-deployed on Vercel) had four problems:

1. **Looks generic and dated.** Gold/neon/aurora layers, gradient text, glow shadows and a
   looping hero banner. Visitors who arrive from search can't tell it from many other
   downloader sites.
2. **Downloads fail.** Instagram and Facebook links fail on the live site because Instagram
   blocks data-centre IPs and `main` has nothing to fall back on.
3. **Weak in search.** Every canonical, `og:image` and sitemap URL pointed at a placeholder
   domain (`tumhara-domain.com`). The `/tools` hub rendered client-only (no h1, 4 links in the
   server HTML). Structured data was thin.
4. **No quality gates.** `npm run lint` had no config. There were no end-to-end tests and no CI
   checks on pull requests.

## Constraints

- Every page, API route and `/s/[code]` that exists on `main` must still exist with its title,
  description, canonical, JSON-LD types and sitemap entry. This is checked by
  `scripts/route-inventory.mjs --diff` against `docs/migration/routes-before.json`. There are 2
  reviewed exceptions, listed in `docs/migration/route-diff-allowlist.json`: `/history`
  dropped FAQ JSON-LD, and it is a noindex page.
- No env var renamed, no secret read or committed. Work stays on the branch and is never merged
  by the agent.
- The owner's 14 Oct commit sends `X-Robots-Tag: noindex` for 74 route patterns. That list is
  unchanged.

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
- **Motion:**
  - Keyframe animations use transform and opacity only, which `scripts/check-css.mjs`
    enforces along with no `transition: all`.
  - Hover and focus transitions may change colour and border.
  - Loops run only for live states (the fetching ring and the skeleton).
  - Every animation has a `prefers-reduced-motion` fallback.
  - Durations and easing come from the motion tokens, but some older tool stylesheets still
    use their own values.

## User-facing behaviour

**Shell.** Tab screens (Home, Tools, History, Settings) have a header and a bottom nav. Every
other page is a detail screen with a back bar. Light and dark themes. 21 UI languages, with RTL
for ar/ur/fa. The pre-paint script sets `lang`/`dir`, and the app changes them only when a
locale is applied, so RTL pages no longer flip on load. Installable PWA with an offline page.

**Home.** One h1 ("Instagram downloader for reels, stories and posts") and a one-line lead.
Below them sits the paste box, which acts as a router: paste, drop or Enter detects the app and
the content type on-device and opens the matching app page, where the fetch starts at once. On
desktop (≥ 1024 px) a non-interactive "Example result" illustration sits beside the box. Its
button is muted, so it can't pass for the real one. A first-visit tour sheet opens only for
direct visits, never for visitors who arrive from another site (search).

**App pages** (one engine for all 7 apps). The downloader can be in these states:

| State | What the user sees | e2e |
|---|---|---|
| Idle | Numbered steps | — |
| Detecting | Story ring spins | — |
| Loading | Skeleton | — |
| Result | Media, caption, hashtags, Download HD, Copy caption | ✓ |
| Carousel result | Every slide, plus Download all as ZIP | ✓ |
| Private / not found / expired story | One next action: paste another link or view the profile | ✓ (private) |
| Rate limited | Retry unlocks after a countdown | ✓ |
| Banned | Contact link | — |
| Extractor down | Retry | — |
| Offline | The link is queued and fetched when the connection returns | — |
| Wrong app | Moves once to the right app page | ✓ |
| Kind mismatch / incomplete link | Non-blocking banner | — |
| iOS Safari | A pulse on the save button instead of an automatic download | — |

**Downloads.** Auto-save (on by default) saves a single file automatically only after the
user's own action: paste, drop, Enter or a hand-off from Home or History. A bare `?url=` link
that someone else wrote shows the result and waits for a tap, including after a cross-app
redirect. The result's error message is the live region, and the retry countdown is not
announced every second.

Below the fold on app pages, as plain HTML: supported formats, a 3-step how-to, about prose,
FAQ, 3–6 related tools and a disclaimer.

**Ads.** The ads on the page are the owner's monetisation and are unchanged by this branch:

- An in-content ad frame sits under a finished result.
- A floating Adsterra Social Bar loads site-wide (`app/layout.tsx`, `lazyOnload`).

The Social Bar does not run in the e2e or lab measurements here (no network).

**Tools hub** (`/tools`). Search with a 150 ms debounce, `/` to focus, Esc to clear. Category
pills (5 visible on mobile, all 8 on desktop). Recent tools and a tool of the day. Every tool is
a real link in the server HTML, and `?cat=&q=` restores a shared view.

## Extraction

Instagram is tried in this order:

1. Instagram's own endpoints, with the owner's `INSTAGRAM_SESSION_ID` or the user's Settings
   Session ID when present.
2. **SnapSave**, a third party at `snapsave.app`.
3. The embed page, the public resolvers `api.vkrdownloader.com` and `backend1.tioo.eu.org`
   (also third parties), and Cobalt when an instance is configured. These run in parallel as a
   last resort.

Facebook has its own engines plus SnapSave and Cobalt. The other apps read the page's
OpenGraph tags through `safeFetch`.

Third parties receive the pasted link and nothing else. This is disclosed in
`/privacy-policy`. SnapSave was flaky during verification, so the reliable production setup is
the owner's `INSTAGRAM_SESSION_ID`, a self-hosted `COBALT_INSTANCE`, or a paid
`FALLBACK_API_URL`. Success rates were not measured, because this sandbox has no route to
Instagram. Measure on a Vercel preview with a fixed link set before calling the incident closed.

Accepted link forms include `m.instagram.com` (rewritten to `www.`), highlight share links
`/s/<base64 of "highlight:<id>">` (mapped to `/stories/highlights/<id>/`), and Pinterest
country domains (the same list the client router uses). A bare `/share/<code>` is reported as
incomplete; it no longer looks up an account called "share".

## SEO

- **Canonical origin:** `lib/site-url.ts` ignores non-https and placeholder values and falls
  back to `VERCEL_PROJECT_PRODUCTION_URL`, then the production domain.
- **Per page:** `og:url` and a `twitter:card` on every page, and one h1 per page.
- **Structured data:**
  - Home: WebApplication, WebSite and Organization.
  - App pages: FAQPage and BreadcrumbList.
  - `/how-to-download`: HowTo.
  - Articles: BlogPosting and BreadcrumbList.
- **Sitemap:** generated from `lib/registry.ts`, listing only indexable URLs (37). Routes the
  owner serves with `X-Robots-Tag: noindex` are left out with `isNoindex`, so Search Console
  gets no "Submitted URL marked noindex" errors. None of `main`'s 31 sitemap URLs is noindexed,
  so nothing from `main` is dropped.
- **Lastmod:** static pages share one fixed date; blog posts keep their own dates.

## Security and reliability

- **API perimeter:** every API route runs behind `withGuard`, which checks origin and
  fetch-site, accepts JSON only, and applies rate limits, honeypots and a tarpit. Clients are
  identified by HMAC subjects.
- **Rate limits:** a sliding window per route. `Retry-After` accounts for hits carried over
  from the previous window, so a client that waits it out is let through.
- **Bans:** ten 429s within 10 minutes ban an IP for 1 hour. 429s from the download proxy
  (preview images load in parallel bursts) and from CSP reports don't count toward that.
- **Store:** counters and bans live in Upstash. Without Upstash and `IP_HASH_SECRET`, they work
  per server instance only, so both are required for production.
- **Session ID:** an optional Instagram Session ID from Settings lives only in an HttpOnly,
  `SameSite=Strict` cookie scoped to `/api` (`/api/session`). No script on the page, ad scripts
  included, can read it. It is session-only unless the user turns on Remember (30 days). A
  value saved by the old page-storage version moves into the cookie once.
- **Outbound fetches:** `og-extract` and the OpenGraph fallback in `/api/extract` use
  `safeFetch`. It follows at most 3 redirects, and every hop must be https, on a supported
  platform and resolve to a public IP. A DNS failure is an outage and never counts as an SSRF
  strike. The body is capped at 2 MB. `/api/download` checks every redirect hop against its
  CDN allow-list and forwards byte ranges (206), which iOS needs to play video. Facebook page
  fetches use `safeFacebookFetch`: the same rules, Facebook hosts only, never the
  `l.facebook.com` link redirector. The other engines call fixed hosts.
- **Headers:** CSP in report-only mode, plus security headers.
- **Service worker v4:** network-first for navigations, cache-first for static assets, with
  path-only cache keys.

## Quality gates (CI on every PR)

`npm run check` runs typecheck, ESLint 9 (`--max-warnings 0`), 149 unit tests and three policy
gates:

- colours
- CSS motion
- source: the `innerHTML` allow-list, no "private content" claims, and no logging of URL,
  Session ID, cookie, IP, token or secret variables

After that, CI runs these steps in order:

1. Build. CI fails if Next reports warnings.
2. First-load JS budgets: Home ≤ 150 kB; other routes ≤ their old size + 20 kB; new routes
   ≤ 175 kB
3. Route-inventory diff
4. Playwright e2e on mobile and desktop (44 tests). The tests cover the states marked in the
   table above, a bare `?url=` link, the HttpOnly Session ID cookie, a first visit with empty
   storage, a quality sweep of 8 pages, and security headers.

Lighthouse runs as an advisory job.

Lab Core Web Vitals (Playwright, Pixel 7, 4× CPU throttle, no ads, localhost) on 6 key pages:
LCP 0.67–2.15 s, CLS 0.000, TBT 137–187 ms. Real-user numbers come from Vercel Analytics after
deploy.

## Alternatives considered

| Decision | Chosen | Rejected, and why |
|---|---|---|
| Fixing downloads | Keep the existing chain of fallback engines and document the third parties | A paid extraction API as the only path: it costs money and needs the owner's account. Self-hosting Cobalt: needs infrastructure the owner doesn't run yet. Both remain the recommended production setup. |
| Session ID storage | HttpOnly cookie via `/api/session` | Page storage (old): readable by any script, ads included. Removing the field: drops a feature the PRD asks for, while the cookie keeps it safely. |
| Noindex routes in the sitemap | Filter them out | Keep them listed: Search Console errors for 84 URLs. Index them all: overrides the owner's 14 Oct decision. |
| First-visit tour | Skip it for arrivals from other sites | Drop it (PRD feature). Inline tour (larger redesign of Home). |
| Brand colour | Instagram-like pink-to-purple, used sparingly (owner asked for Instagram's colours) | A non-Instagram palette: against the owner's brief. The trademark risk is noted below. |

## Risks and limits

- **Third-party extraction** can break or change at any time, and those services see the
  pasted link. Mitigation: disclosure, owner-side engines (Session ID, Cobalt, fallback API).
- **Shared IPs.** One honeypot hit bans the IP for 24 hours. Mobile carriers put many users
  behind one IP (carrier-grade NAT), so a scanner there could lock others out. This is unchanged
  from the PRD's ban rules; keying bans on IP + user agent is the next step if it shows up in
  logs.
- **Ads.** The floating Social Bar can cover controls on small phones and is not measured
  here. Check on a real device after deploy.
- **Trademark.** The brand colours and the story ring echo Instagram's own. The name and the
  disclaimer say the site is not affiliated with Instagram.
- **No header on landing pages.** Search visitors land on detail screens with a back bar, not
  the full header (PRD shell model). The back bar leads Home.
- **Byte ranges** were not tested against the real CDN here (no network), and neither was iOS
  playback.
- **CSP** is report-only, so it reports violations but does not block them.

## Review outcome (EGM Goldfish reviews)

Both reviewers worked in clean contexts. Fixed in code:

- Session ID moved to an HttpOnly cookie.
- Bare `?url=` links never auto-save.
- `Retry-After` follows the sliding window.
- Burst 429s no longer escalate to bans.
- A DNS failure is no longer an SSRF strike.
- The OpenGraph fallback and Facebook page fetches go through `safeFetch`.
- Noindex URLs are filtered from the sitemap.
- `m.instagram.com` links, highlight share links and Pinterest country domains are accepted;
  bare `/share/` links no longer resolve to the profile "@share".
- Hindi/Bengali/Thai hashtags stay whole.
- The countdown is no longer announced every second.
- RTL pages no longer flip on load.
- iOS video gets byte ranges.
- The preview button is muted.
- The tour no longer opens for search arrivals.
- CI fails on lint or build warnings, and the log gate also checks IP and token variables.
- Privacy policy and copy say "not kept on our servers".

Corrected in this spec: HowTo placement, ads, outbound fetches, motion, states, e2e scope, and
the cause of the noindex issue.

Owner decisions are listed in `MIGRATION_NOTES.md` Phase 4.

## Out of scope

- Rewriting the extractor engines (PRD §25.4 freezes them). This branch only changes the
  link normalisation in front of them and the hashtag pattern.
- Moving the CSP from report-only to enforce.
- Merging the PR.

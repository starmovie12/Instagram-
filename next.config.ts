import type { NextConfig } from "next";
import { NOINDEX_PATHS } from "./lib/seo-noindex";
import pkg from "./package.json";


/**
 * Security headers on every response (PRD §21.6). CSP ships Report-Only (D20) so third-party
 * ad scripts keep working while violations are collected at /api/csp-report. (`upgrade-insecure-requests`
 * is left out: browsers ignore it in a report-only policy and log a console error on every page.)
 * No page uses camera / microphone / geolocation (checked), so all three are disabled.
 */
const CSP_REPORT_ONLY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Vercel's comment toolbar frames vercel.live on preview deployments only; without this every preview visit files a report.
  ...(process.env.VERCEL_ENV === "preview" ? ["frame-src 'self' https://vercel.live"] : []),
  "report-uri /api/csp-report",
  "report-to csp-endpoint",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy-Report-Only", value: CSP_REPORT_ONLY },
  { key: "Reporting-Endpoints", value: 'csp-endpoint="/api/csp-report"' },
];

const nextConfig: NextConfig = {
  // Build-time constant for Settings → About (only the version string reaches the client).
  env: { NEXT_PUBLIC_APP_VERSION: pkg.version },
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.cdninstagram.com" },
      { protocol: "https", hostname: "**.fbcdn.net" },
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      // Service worker updates must not wait for the HTTP cache.
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }, { key: "Service-Worker-Allowed", value: "/" }] },
      ...NOINDEX_PATHS.map((source) => ({
      source,
      headers: [
        {
          key: "X-Robots-Tag",
          value: "noindex, nofollow",
        },
      ],
    }))];
  },
};

export default nextConfig;

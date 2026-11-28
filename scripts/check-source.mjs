#!/usr/bin/env node
/**
 * Source policy gate (PRD AC-62, §1.4 content policy). Fails CI on:
 *  1. dangerouslySetInnerHTML anywhere except the reviewed allow-list (pre-paint script, JSON-LD)
 *  2. copy that claims access to private accounts (InstaGrab is public-content only)
 *  3. console.* calls in API routes / server libs that pass a URL, Session ID, cookie, IP or token variable
 * Usage: node scripts/check-source.mjs
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const SKIP = new Set(["node_modules", ".next", "docs", "public", ".git"]);
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|mjs)$/.test(name) && !/\.test\.ts$/.test(name)) out.push(p);
  }
  return out;
}

const INNER_HTML_ALLOWED = new Set(["app/layout.tsx", "components/JsonLd.tsx"]);
const PRIVATE_CLAIMS = [
  /download(?:s|ing)? (?:from )?private (?:instagram |ig )?(?:accounts?|profiles?|posts?|stories|reels?)/i,
  /view(?:ing)? private (?:instagram |ig )?(?:accounts?|profiles?|posts?|stories)/i,
  /private (?:account|profile|story) (?:viewer|downloader)/i,
  /(?:unlock|see|access) private (?:accounts?|profiles?|content)/i,
];
const LOG_LEAK = /console\.(?:log|info|warn|error)\([^)]*\b(?:url|rawUrl|inputUrl|sessionId|cookie|cobaltInstance|ip|clientIp|forwardedFor|token|apiKey|secret|password)\b(?!["'])/;

const problems = [];
for (const file of walk(ROOT)) {
  const rel = relative(ROOT, file);
  if (rel === "scripts/check-source.mjs") continue;
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    const at = `${rel}:${i + 1}`;
    if (line.includes("dangerouslySetInnerHTML") && !INNER_HTML_ALLOWED.has(rel)) problems.push(`${at}  dangerouslySetInnerHTML outside the allow-list`);
    for (const re of PRIVATE_CLAIMS) if (re.test(line) && !/\b(?:never|not|no|don['’]t|cannot|can['’]t|won['’]t)\b/i.test(line)) problems.push(`${at}  private-content claim: "${line.trim().slice(0, 80)}"`);
    if ((rel.startsWith("app/api/") || rel.startsWith("lib/")) && LOG_LEAK.test(line)) problems.push(`${at}  log may include a URL / Session ID / IP / token: "${line.trim().slice(0, 80)}"`);
  });
}

if (problems.length) {
  console.error(`check-source: ${problems.length} problem(s)\n` + problems.map((p) => "  " + p).join("\n"));
  process.exit(1);
}
console.log("OK — innerHTML allow-list, content policy and log hygiene checks passed");

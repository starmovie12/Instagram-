#!/usr/bin/env node
/**
 * CSS motion gate (PRD AC-68/69, unslop motion pass). Fails when:
 *  • a @keyframes block animates anything but transform, opacity, visibility or a registered
 *    custom property (e.g. --angle for the story ring) — those stay on the compositor;
 *  • `transition: all` / `transition-property: all` is used anywhere.
 * Usage: node scripts/check-css.mjs
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const files = [];
(function walk(dir) {
  for (const n of readdirSync(dir)) {
    if (["node_modules", ".next", "public", "docs", ".git"].includes(n)) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p); else if (n.endsWith(".css")) files.push(p);
  }
})(ROOT);

const ALLOWED = /^(transform|opacity|visibility|--[\w-]+)$/;
const problems = [];
for (const f of files) {
  const css = readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rel = relative(ROOT, f);
  for (const m of css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g)) {
    const props = new Set([...m[2].matchAll(/([\w-]+)\s*:/g)].map((x) => x[1]));
    for (const p of props) if (!ALLOWED.test(p)) problems.push(`${rel}  @keyframes ${m[1]} animates "${p}"`);
  }
  if (/transition(?:-property)?\s*:\s*all\b/.test(css)) problems.push(`${rel}  uses transition: all`);
}
if (problems.length) { console.error(`check-css: ${problems.length} problem(s)\n` + problems.map((p) => "  " + p).join("\n")); process.exit(1); }
console.log(`OK — ${files.length} stylesheets: keyframes animate transform/opacity only, no transition: all`);

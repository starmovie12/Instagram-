#!/usr/bin/env node
/**
 * First-load JS budgets (PRD §22.1, AC-56). Reads a `next build` log and fails when
 *  • Home ("/") is above 150 kB, or
 *  • any route is more than 20 kB above its size in the pre-migration baseline
 *    (docs/migration/build-before.log), or a route new since then is above 175 kB.
 * Usage: next build | tee build.log && node scripts/check-budgets.mjs build.log
 */
import { readFileSync } from "node:fs";

const toKb = (v, unit) => (unit === "MB" ? parseFloat(v) * 1024 : unit === "B" ? parseFloat(v) / 1024 : parseFloat(v));
function parse(path) {
  const out = new Map();
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const m = line.match(/[├└┌]\s+[○●ƒλ]?\s*(\/\S*)\s+([\d.]+)\s*(B|kB|MB)\s+([\d.]+)\s*(B|kB|MB)/);
    if (m) out.set(m[1], toKb(m[4], m[5]));
  }
  return out;
}

const [logPath = "build.log"] = process.argv.slice(2);
const after = parse(logPath);
const before = parse(new URL("../docs/migration/build-before.log", import.meta.url).pathname);
if (!after.size) { console.error(`check-budgets: no routes found in ${logPath}`); process.exit(1); }

const problems = [];
const home = after.get("/");
if (home !== undefined && home > 150) problems.push(`/ first-load JS ${home} kB > 150 kB`);
for (const [route, kb] of after) {
  const base = before.get(route);
  if (base !== undefined && kb > base + 20) problems.push(`${route} ${kb} kB > baseline ${base} kB + 20`);
  if (base === undefined && kb > 175) problems.push(`${route} ${kb} kB > 175 kB (new route)`);
}
if (problems.length) { console.error(`check-budgets: ${problems.length} over budget\n` + problems.map((p) => "  " + p).join("\n")); process.exit(1); }
const worst = [...after.entries()].sort((a, b) => b[1] - a[1])[0];
console.log(`OK — ${after.size} routes within budget (Home ${home} kB ≤ 150; largest ${worst[0]} ${worst[1]} kB)`);

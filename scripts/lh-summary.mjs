#!/usr/bin/env node
/** Print Lighthouse CI scores and every failing audit (score < 0.9) per URL, so CI logs show *why*. */
import { readdirSync, readFileSync } from "node:fs";

const dir = process.argv[2] ?? ".lighthouseci";
for (const f of readdirSync(dir).filter((n) => /^lhr-.*\.json$/.test(n))) {
  const lhr = JSON.parse(readFileSync(`${dir}/${f}`, "utf8"));
  const cats = Object.values(lhr.categories);
  console.log(`\n${lhr.finalUrl}\n  ` + cats.map((c) => `${c.id} ${Math.round(c.score * 100)}`).join(" · "));
  for (const c of cats) {
    for (const { id } of c.auditRefs) {
      const a = lhr.audits[id];
      if (a && a.score !== null && a.score < 0.9 && /binary|numeric|metricSavings/.test(a.scoreDisplayMode)) {
        console.log(`  [${c.id}] ${a.title}${a.displayValue ? ` — ${a.displayValue}` : ""}`);
      }
    }
  }
}

import { test } from "node:test";
import assert from "node:assert/strict";
import { toolOfTheDay, visibleTools } from "./registry";

test("tool of the day: one featured tool per UTC day, the same all day, changing at UTC midnight", () => {
  const morning = toolOfTheDay(new Date("2026-11-29T00:00:01Z"));
  const night = toolOfTheDay(new Date("2026-11-29T23:59:59Z"));
  const next = toolOfTheDay(new Date("2026-11-30T00:00:01Z"));
  assert.ok(morning?.featured && visibleTools.includes(morning));
  assert.equal(night, morning);
  assert.notEqual(next, morning);
});

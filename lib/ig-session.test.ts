import { test } from "node:test";
import assert from "node:assert/strict";
import { sessionCookie, sessionFromCookies } from "./ig-session";

const jar = (v?: string) => ({ get: () => (v === undefined ? undefined : { value: v }) });

test("Session ID cookie: HttpOnly, /api only; Remember adds 30 days, otherwise a browser-session cookie", () => {
  const c = sessionCookie("abc%3A123", false);
  assert.equal(c.httpOnly, true);
  assert.equal(c.path, "/api");
  assert.equal(c.sameSite, "strict");
  assert.equal("maxAge" in c, false);
  assert.equal(sessionCookie("x", true).maxAge, 30 * 86_400);
});

test("Session ID cookie: only well-formed values reach the extractor", () => {
  assert.equal(sessionFromCookies(jar("54321%3ABcD.123_x:y-z")), "54321%3ABcD.123_x:y-z");
  assert.equal(sessionFromCookies(jar("")), null);
  assert.equal(sessionFromCookies(jar("a;b")), null);
  assert.equal(sessionFromCookies(jar("x".repeat(513))), null);
  assert.equal(sessionFromCookies(jar()), null);
});

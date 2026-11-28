import { test } from "node:test";
import assert from "node:assert/strict";
import { siteOrigin } from "./site-url";

test("placeholder and invalid site URLs are ignored", () => {
  for (const bad of ["https://TUMHARA-DOMAIN.com", "https://your-domain.com", "https://yourdomain.com", "https://example.com", "http://instagrab.app", "not a url", "", undefined, "https://localhost:3000"]) {
    assert.equal(siteOrigin(bad), null, String(bad));
  }
});

test("real domains resolve to a bare https origin", () => {
  assert.equal(siteOrigin("https://instagrab.app/"), "https://instagrab.app");
  assert.equal(siteOrigin("instagrabs.vercel.app"), "https://instagrabs.vercel.app");
  assert.equal(siteOrigin("https://www.instagrab.in/some/path"), "https://www.instagrab.in");
});

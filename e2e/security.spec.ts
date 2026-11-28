import { test, expect } from "./fixtures";

test("pages carry the security headers", async ({ request }) => {
  const res = await request.get("/");
  const h = res.headers();
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["strict-transport-security"]).toContain("max-age=63072000");
  expect(h["content-security-policy-report-only"]).toContain("frame-ancestors 'none'");
});

test("the extract API refuses a cross-site request", async ({ request }) => {
  const res = await request.post("/api/extract", {
    headers: { "Content-Type": "application/json", Origin: "https://evil.example", "Sec-Fetch-Site": "cross-site" },
    data: { url: "https://www.instagram.com/p/C1abcDEF/" },
  });
  expect(res.status()).toBe(403);
  expect((await res.json()).error.code).toBe("FORBIDDEN_ORIGIN");
});

test("the extract API rejects non-JSON bodies", async ({ request }) => {
  const res = await request.post("/api/extract", { headers: { "Content-Type": "text/plain" }, data: "url=x" });
  expect(res.status()).toBe(415);
});

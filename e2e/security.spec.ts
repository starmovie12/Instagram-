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

test("a Session ID saved in Settings is out of reach of page scripts (HttpOnly cookie, /api only)", async ({ page, context }) => {
  await page.goto("/settings", { waitUntil: "networkidle" });
  await page.locator("#st-adv").click();
  await page.locator("#st-sid").fill("54321%3ABcD1234");
  await page.getByRole("button", { name: "Save preferences" }).click();
  await expect(page.locator("#st-sid")).toHaveAttribute("placeholder", /Saved/);
  const visible = await page.evaluate(() => document.cookie + JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
  expect(visible).not.toContain("54321");
  const cookie = (await context.cookies()).find((c) => c.name === "ig_sid");
  expect(cookie?.httpOnly).toBe(true);
  expect(cookie?.path).toBe("/api");
  await page.getByRole("button", { name: "Remove Session ID" }).click();
  await expect.poll(async () => (await context.cookies()).some((c) => c.name === "ig_sid")).toBe(false);
});

import { test, expect, collectConsoleErrors } from "./fixtures";

const PAGES = ["/", "/tools", "/instagram-downloader", "/how-to-download", "/blog", "/history", "/settings", "/about"];

for (const path of PAGES) {
  test(`${path}: one h1, real canonical, no horizontal scroll, no console errors`, async ({ page }) => {
    const errors = collectConsoleErrors(page);
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toHaveCount(1);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    if (canonical) expect(canonical).not.toMatch(/tumhara|your-?domain|example\.com|localhost/i);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });
}

test("/tools server-renders every tool link (crawlable without JavaScript)", async ({ request }) => {
  const html = await (await request.get("/tools")).text();
  const links = new Set(html.match(/href="\/[a-z0-9-]+(?:\/[a-z0-9-]+)?"/g) ?? []);
  expect(links.size).toBeGreaterThan(90);
});

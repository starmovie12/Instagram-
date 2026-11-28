import { test, expect, mockApi, REEL, CAROUSEL, collectConsoleErrors } from "./fixtures";

const paste = (page: import("@playwright/test").Page, text: string) =>
  page.evaluate((t) => {
    const dt = new DataTransfer();
    dt.setData("text/plain", t);
    document.body.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true }));
  }, text);

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => localStorage.setItem("ig.prefs.v1", JSON.stringify({ autoSave: false })));
});

test("a pasted reel shows one primary action, caption, hashtags and is saved to History", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await mockApi(page, { status: 200, body: REEL });
  await page.goto("/instagram-downloader", { waitUntil: "networkidle" }); // hydrated: the page-level paste listener is attached
  await paste(page, "https://www.instagram.com/reel/C1abcDEF/");
  await expect(page.locator("#rp-primary")).toHaveText(/Download HD/);
  await expect(page.locator(".rp__badge")).toHaveText("REEL");
  await expect(page.locator(".rp__chip")).toHaveCount(4);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("ig.history.v2") || "[]").length);
  expect(saved).toBe(1);
  expect(errors).toEqual([]);
});

test("a bare ?url= link shows the result but never saves a file by itself; pasting still does", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ig.prefs.v1", JSON.stringify({ autoSave: true }))); // runs after beforeEach's
  await mockApi(page, { status: 200, body: REEL });
  let downloads = 0;
  page.on("download", () => { downloads++; });
  await page.goto("/instagram-downloader?url=" + encodeURIComponent("https://www.instagram.com/reel/C1abcDEF/"));
  await expect(page.locator("#rp-primary")).toHaveText(/Download HD/);
  await page.waitForTimeout(1500);
  expect(downloads).toBe(0);
  const saved = page.waitForEvent("download");
  await paste(page, "https://www.instagram.com/reel/C9zyxWVU/");
  await saved;
});

test("a carousel offers Download All as a ZIP", async ({ page }) => {
  await mockApi(page, { status: 200, body: CAROUSEL });
  await page.goto("/instagram-downloader", { waitUntil: "networkidle" }); // hydrated: the page-level paste listener is attached
  await paste(page, "https://www.instagram.com/p/CAROUSEL1/");
  await expect(page.locator("#rp-primary")).toHaveText(/Download All \(ZIP · 4\)/);
  await expect(page.locator(".rp__cell")).toHaveCount(4);
});

test("a private account gets exactly one next action and no Session ID suggestion", async ({ page }) => {
  await mockApi(page, { status: 403, body: { error: { code: "PRIVATE", message: "private" } } });
  await page.goto("/instagram-downloader", { waitUntil: "networkidle" }); // hydrated: the page-level paste listener is attached
  await paste(page, "https://www.instagram.com/p/PRIVATE123/");
  const card = page.locator(".ec");
  await expect(card).toContainText("This account is private");
  await expect(card.locator(".ec__btn")).toHaveCount(1);
  await expect(card).not.toContainText(/session/i);
});

test("rate limiting counts down from Retry-After before retry unlocks", async ({ page }) => {
  await mockApi(page, { status: 429, body: { error: { code: "RATE_LIMITED" } }, headers: { "Retry-After": "12" } });
  await page.goto("/instagram-downloader", { waitUntil: "networkidle" }); // hydrated: the page-level paste listener is attached
  await paste(page, "https://www.instagram.com/p/RATE12345/");
  const btn = page.locator(".ec__btn");
  await expect(btn).toHaveText(/Try again in 1[0-2]s/);
  await expect(btn).toBeDisabled();
});

test("a Facebook link on the Instagram page moves to the Facebook page once", async ({ page }) => {
  await mockApi(page, { status: 200, body: { ...REEL, platform: "facebook" } });
  await page.goto("/instagram-downloader", { waitUntil: "networkidle" }); // hydrated: the page-level paste listener is attached
  await page.locator(".pdw-field__input").fill("https://www.facebook.com/watch/?v=1234567890");
  await page.locator(".pdw-btn--pri").click();
  await page.waitForURL(/\/facebook-downloader/);
  await expect(page.locator(".pdw-field__input")).toHaveValue(/facebook\.com\/watch/);
});

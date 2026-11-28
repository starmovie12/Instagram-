import { test, expect, collectConsoleErrors } from "./fixtures";

test("Home states what the product does and routes a pasted reel without putting the link in the URL", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Instagram downloader/);
  await page.locator(".slb__input").fill("Look at this https://www.instagram.com/reel/C1abcDEF/?igsh=xyz");
  await page.locator(".slb__btn--primary").click();
  await page.waitForURL(/\/instagram-downloader/);
  expect(page.url()).not.toContain("C1abcDEF");
  expect(errors).toEqual([]);
});

test("Home explains an unsupported link and offers the supported apps", async ({ page }) => {
  await page.goto("/");
  await page.locator(".slb__input").fill("https://www.dropbox.com/s/abc");
  await page.locator(".slb__btn--primary").click();
  await expect(page.locator(".slb__msg-text")).toBeVisible();
  await expect(page.locator(".slb__app-chip").first()).toBeVisible();
});

test("a first-time visitor from search gets the paste box, not a tour sheet; a direct first visit gets the tour", async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem("ig.tourDone")); // runs after the fixture's "tour done"
  await page.goto("/", { referer: "https://www.google.com/" });
  await page.waitForTimeout(2000); // the tour would open after 1.2 s
  await expect(page.locator("dialog[aria-labelledby=\"tour-title\"]")).not.toBeVisible();
  await page.goto("about:blank");
  await page.goto("/");
  await expect(page.locator("dialog[aria-labelledby=\"tour-title\"]")).toBeVisible({ timeout: 5000 });
});

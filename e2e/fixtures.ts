import { test as base, expect, type Page } from "@playwright/test";

/** Every test starts with the tour and install card already dismissed. */
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.addInitScript(() => {
      try { localStorage.setItem("ig.tourDone", "1"); localStorage.setItem("ig-install-dismissed", "1"); } catch { /* private mode */ }
    });
    await use(context);
  },
});
export { expect };

/** Fail on console errors (ignoring Vercel-only scripts and resources the mocks abort). */
export function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !/Failed to load resource|_vercel\/insights/.test(m.text())) errors.push(m.text());
  });
  return errors;
}

export const REEL = {
  success: true, platform: "instagram", type: "reel",
  author: { username: "goa.diaries", fullName: "Goa Diaries", avatar: "https://cdn.example/a.jpg", verified: true },
  caption: "Sunset at Palolem after a week of rain. Worth the 6 am bus. #goa #palolem #sunset #monsoon",
  media: [{ type: "video", url: "https://cdn.example/v.mp4", thumbnail: "https://cdn.example/t.jpg", width: 1080, height: 1920, quality: "1080p" }],
  views: 2400000, likes: 54000,
};
export const CAROUSEL = {
  success: true, platform: "instagram", type: "carousel", author: { username: "nasa" }, caption: "Earth from orbit #space",
  media: [1, 2, 3, 4].map((i) => ({ type: "image", url: `https://cdn.example/${i}.jpg`, width: 1080, height: 1350 })),
};
/** 1×1 transparent PNG for every proxied preview. */
export const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");

export async function mockApi(page: Page, extract: { status: number; body: unknown; headers?: Record<string, string> }) {
  await page.route("**/api/extract", (r) => r.fulfill({ status: extract.status, contentType: "application/json", headers: extract.headers, body: JSON.stringify(extract.body) }));
  await page.route("**/api/og-extract", (r) => r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
  await page.route("**/api/download**", (r) => r.fulfill({ status: 200, contentType: "image/png", body: PNG }));
}

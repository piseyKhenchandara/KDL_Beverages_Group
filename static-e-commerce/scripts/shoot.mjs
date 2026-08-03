/**
 * Dev-only screenshot helper for reviewing the mobile UI.
 *
 *   node scripts/shoot.mjs <url> <out.png> [width] [height] [flags]
 *
 * Flags:
 *   --full             grow the viewport to the full page height
 *   --click=<sel>      click a Playwright selector before shooting (repeatable)
 *   --button=<name>    click a button by accessible name (repeatable, preferred)
 *   --wait=<ms>        extra settle time after the clicks
 *
 * Defaults to a 390x844 iPhone-class viewport, which is the design target.
 */
import { chromium } from "/home/rayu/node_modules/playwright/index.mjs";

const args = process.argv.slice(2);
const positional = args.filter((a) => !a.startsWith("--"));
const flags = args.filter((a) => a.startsWith("--"));

const [url, out, w = "390", h = "844"] = positional;
if (!url || !out) {
  console.error(
    "usage: node scripts/shoot.mjs <url> <out.png> [w] [h] [--full] [--click=sel] [--wait=ms]",
  );
  process.exit(1);
}

const full = flags.includes("--full");
const clicks = flags
  .filter((f) => f.startsWith("--click="))
  .map((f) => f.slice("--click=".length));
const buttons = flags
  .filter((f) => f.startsWith("--button="))
  .map((f) => f.slice("--button=".length));
const extraWait = Number(
  flags.find((f) => f.startsWith("--wait="))?.slice("--wait=".length) ?? 0,
);

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: Number(w), height: Number(h) },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(400);

for (const selector of clicks) {
  await page.locator(selector).first().click();
  await page.waitForTimeout(450);
}
// Accessible-name clicks are more reliable than text selectors, which can match
// a non-interactive descendant.
for (const name of buttons) {
  await page.getByRole("button", { name }).first().click();
  await page.waitForTimeout(450);
}
if (extraWait) await page.waitForTimeout(extraWait);

if (full) {
  // Grow the viewport instead of using fullPage, which intermittently fails on
  // tall pages in headless Chromium.
  const height = await page.evaluate(() => document.body.scrollHeight);
  await page.setViewportSize({
    width: Number(w),
    height: Math.min(height + 16, 8000),
  });
  await page.waitForTimeout(300);
}

await page.screenshot({ path: out });
await browser.close();
console.log(`Wrote ${out}`);

/**
 * Dev-only smoke test over the exported static bundle.
 *
 *   npx serve out -l 4399 &
 *   node scripts/smoke.mjs http://localhost:4399
 *
 * Loads every screen at the mobile design width and fails on any console error,
 * page error, failed request, or missing landmark.
 */
import { chromium } from "/home/rayu/node_modules/playwright/index.mjs";

const base = process.argv[2] ?? "http://localhost:4399";

const routes = [
  ["/", "ទំព័រដើម", 200],
  ["/shop", "ហាង", 200],
  ["/shop?category=meat&sale=1", "ហាង + តម្រង", 200],
  ["/product/brocoli-sroh", "ព័ត៌មានផលិតផល", 200],
  ["/cart", "រទេះ", 200],
  ["/checkout", "ពិនិត្យទំនិញ", 200],
  ["/styleguide", "សៀវភៅរចនា", 200],
  // A static host answers an unknown path with 404.html and a 404 status.
  ["/does-not-exist", "404", 404],
];

const browser = await chromium.launch();
let failures = 0;

for (const [route, label, expectedStatus] of routes) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });

  const problems = [];
  page.on("console", (m) => {
    const text = m.text();
    if (m.type() !== "error") return;
    // Expected on the 404 route: the document itself returns a 404 status.
    if (expectedStatus === 404 && text.includes("404")) return;
    problems.push(`console: ${text}`);
  });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  page.on("requestfailed", (r) => {
    const reason = r.failure()?.errorText ?? "";
    // Next prefetches linked routes; a static host has no extension-less
    // equivalent, so those prefetches abort. Aborts are not real misses —
    // clicking the link still navigates to the matching .html file.
    if (reason.includes("ERR_ABORTED")) return;
    problems.push(`requestfailed: ${r.url()} ${reason}`);
  });

  const response = await page.goto(`${base}${route}`, {
    waitUntil: "networkidle",
  });
  await page.waitForTimeout(350);

  const status = response?.status();
  if (status !== expectedStatus) {
    problems.push(`status ${status}, expected ${expectedStatus}`);
  }

  const banner = await page.getByRole("banner").count();
  const main = await page.getByRole("main").count();
  const h1 = await page.locator("h1").count();
  const lang = await page.getAttribute("html", "lang");

  if (banner !== 1) problems.push(`expected 1 banner, got ${banner}`);
  if (main !== 1) problems.push(`expected 1 main, got ${main}`);
  if (h1 < 1) problems.push("no h1");
  if (lang !== "km") problems.push(`html lang is ${lang}, expected km`);

  const verdict = problems.length === 0 ? "PASS" : "FAIL";
  if (problems.length > 0) failures += 1;
  console.log(`${verdict}  ${route}  (${label})`);
  for (const problem of problems) console.log(`        ${problem}`);

  await page.close();
}

await browser.close();
console.log(failures === 0 ? "\nAll screens clean." : `\n${failures} screen(s) failed.`);
process.exit(failures === 0 ? 0 : 1);

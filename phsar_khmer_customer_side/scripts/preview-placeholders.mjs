/**
 * Dev-only visual check: renders every SVG in public/placeholders into a single
 * PNG contact sheet so the artwork can be eyeballed at a glance.
 *
 *   node scripts/preview-placeholders.mjs /tmp/placeholders.png
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "/home/rayu/node_modules/playwright/index.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, "..", "public", "placeholders");
const out = process.argv[2] ?? "/tmp/placeholders.png";

const files = readdirSync(dir).filter((f) => f.endsWith(".svg")).sort();
const cells = files
  .map((f) => {
    const body = readFileSync(join(dir, f), "utf8");
    return `<figure><div class="box">${body}</div><figcaption>${f}</figcaption></figure>`;
  })
  .join("");

const html = `<!doctype html><meta charset="utf-8"><style>
  body{margin:0;padding:16px;background:#fff;font:12px system-ui;color:#253d4e}
  main{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}
  figure{margin:0;text-align:center}
  .box{height:150px;display:grid;place-items:center;background:#f4f6fa;border-radius:10px;padding:8px}
  .box svg{max-width:100%;max-height:100%;height:auto}
  figcaption{margin-top:4px;font-size:10px;color:#7e7e7e}
</style><main>${cells}</main>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 1400 } });
await page.setContent(html);
// Size the viewport to the content instead of using fullPage: fullPage capture
// intermittently fails on very tall pages in headless Chromium.
const height = await page.evaluate(() => document.body.scrollHeight);
await page.setViewportSize({ width: 1200, height: Math.min(height + 32, 6000) });
await page.screenshot({ path: out });
await browser.close();
console.log(`Wrote ${out} (${files.length} graphics)`);

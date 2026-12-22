import { chromium } from "playwright-core";
import fs from "node:fs";
const browser = await chromium.launch(
  process.platform === "win32" ? { channel: "msedge" } : {},
);
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
fs.mkdirSync("public/screenshots", { recursive: true });
fs.mkdirSync(".qa", { recursive: true });
await page.goto("http://127.0.0.1:4173/ProjectNetwork/noc/");
await page.locator("h1").waitFor();
await page.locator("[data-id=language]").click();
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/screenshots/noc-preview.png" });
for (const w of [1440, 768, 390]) {
  await page.setViewportSize({ width: w, height: 1000 });
  await page.goto("http://127.0.0.1:4173/ProjectNetwork/");
  await page.locator("h1").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `.qa/home-ar-${w}.png`, fullPage: true });
}
await browser.close();
console.log("Captured synthetic NOC and portfolio previews.");

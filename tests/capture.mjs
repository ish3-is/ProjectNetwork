import { chromium } from "playwright-core";
import fs from "node:fs";
const browser = await chromium.launch(
  process.platform === "win32" ? { channel: "msedge" } : {},
);
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const base =
  process.env.NEXUS_TEST_URL || "http://127.0.0.1:4173/ProjectNetwork/";
fs.mkdirSync("public/screenshots", { recursive: true });
fs.mkdirSync(".qa", { recursive: true });
await page.goto(base + "noc/");
await page.locator("h1").waitFor();
await page.locator("[data-id=language]").click();
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/screenshots/noc-preview.png" });
for (const view of ["topology", "security"]) {
  await page.locator(`[data-id="${view}"]`).first().click();
  await page
    .getByRole("heading", {
      level: 1,
      name: view === "topology" ? "Network topology" : "Security center",
      exact: true,
    })
    .waitFor();
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  await page.screenshot({ path: `public/screenshots/${view}.png` });
}
for (const w of [1440, 768, 390]) {
  await page.setViewportSize({ width: w, height: 1000 });
  await page.goto(base);
  await page.locator("h1").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `.qa/home-ar-${w}.png`, fullPage: true });
  if (w === 1440)
    await page.screenshot({ path: "public/screenshots/portfolio.png" });
}
await browser.close();
console.log("Captured synthetic NOC and portfolio previews.");

import { chromium } from "playwright-core";
import fs from "node:fs";
const browser = await chromium.launch(
  process.platform === "win32" ? { channel: "msedge" } : {},
);
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [],
  httpFailures = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("response", (r) => {
  if (r.status() >= 400)
    httpFailures.push({ url: r.url(), status: r.status() });
});
try {
  const response = await page.goto(
    "https://ish3-is.github.io/ProjectNetwork/",
    { waitUntil: "networkidle" },
  );
  const headings = await page.locator("h1").allTextContents();
  const result = {
    observedAt: new Date().toISOString(),
    url: page.url(),
    status: response?.status(),
    title: await page.title(),
    headings,
    errors,
    httpFailures,
    acceptance:
      headings.length && !errors.length && !httpFailures.length
        ? "SMOKE ONLY; full acceptance still required"
        : "FAILED",
  };
  fs.mkdirSync(".qa", { recursive: true });
  fs.writeFileSync(".qa/deployed-smoke.json", JSON.stringify(result, null, 2));
  await page.screenshot({ path: ".qa/deployed-current.png" });
  console.log(JSON.stringify(result, null, 2));
} finally {
  await browser.close();
}

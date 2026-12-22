import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch(
  process.platform === "win32" ? { channel: "msedge" } : {},
);
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const results = [];
try {
  await page.goto(
    (process.env.NEXUS_TEST_URL || "http://127.0.0.1:4173/ProjectNetwork/") +
      "noc/",
  );
  await page.locator("h1").waitFor();
  await page.getByRole("button", { name: "القائمة", exact: true }).click();
  await page.locator("[data-id=topology]").click();
  assert.match(await page.locator("h1").innerText(), /مخطط/);
  for (const lang of ["ar", "en"])
    for (const theme of ["dark", "light"]) {
      if ((await page.locator("html").getAttribute("lang")) !== lang)
        await page.locator("[data-id=language]").click();
      if (
        ((await page.locator("html").getAttribute("class")) === "light") !==
        (theme === "light")
      )
        await page.locator("[data-id=theme]").click();
      for (const view of [
        "overview",
        "topology",
        "devices",
        "wan",
        "services",
        "security",
        "policy",
        "logs",
        "users",
        "lab",
        "reports",
        "evidence",
        "requirements",
        "capacity",
        "decisions",
        "integrations",
        "settings",
        "about",
      ]) {
        await page.goto("http://127.0.0.1:4173/ProjectNetwork/noc/#" + view);
        await page.locator("h1").waitFor();
        await page.evaluate(() => document.fonts.ready);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        );
        results.push({ lang, theme, view, overflow });
        await page.screenshot({
          path: `.qa/mobile-${lang}-${theme}-${view}.png`,
          fullPage: true,
        });
        assert.equal(overflow, false, `${lang}/${theme}/${view}`);
      }
    }
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    ".qa/responsive.json",
    JSON.stringify({ count: results.length, results, errors }, null, 2),
  );
  console.log(
    `PASS ${results.length} NOC mobile view/language/theme combinations and actual menu navigation.`,
  );
} finally {
  await browser.close();
}

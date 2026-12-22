import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const base =
  process.env.NEXUS_TEST_URL || "http://127.0.0.1:4173/ProjectNetwork/";
const browser = await chromium.launch(
  process.platform === "win32" ? { channel: "msedge" } : {},
);
const page = await browser.newPage();
const errors = [],
  results = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const click = (id) => page.locator(`[data-id="${id}"]`).first().click();
try {
  await page.goto(base + "noc/");
  await page.locator("h1").waitFor();
  await click("language");
  await click("lab");
  const count = await page.locator('[data-id^="scenario"]').count();
  assert.equal(count, 18);
  for (let i = 0; i < count; i++) {
    await click("lab");
    const name = await page.locator(`[data-id="scenario${i}"]`).innerText();
    await click("scenario" + i);
    await click("run");
    await click("overview");
    const tunnels = await page.locator('[data-metric="tunnels"]').innerText();
    await click("lab");
    await click("restore");
    await click("overview");
    assert.equal(
      await page.locator('[data-metric="tunnels"]').innerText(),
      "3 / 3",
    );
    results.push({ scenario: i, name, tunnels, recovery: "PASS" });
  }
  assert.deepEqual(errors, []);
  fs.mkdirSync(".qa", { recursive: true });
  fs.writeFileSync(
    ".qa/scenarios.json",
    JSON.stringify({ base, results, errors }, null, 2) + "\n",
  );
  console.log(
    `PASS ${results.length} selectable scenarios and recoveries in the browser.`,
  );
} finally {
  await browser.close();
}

import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
import Excel from "exceljs";
const base =
  process.env.NEXUS_TEST_URL || "http://127.0.0.1:4173/ProjectNetwork/";
const browser = await chromium.launch(
  process.platform === "win32" ? { channel: "msedge" } : {},
);
fs.mkdirSync(".qa", { recursive: true });
const errors = [],
  failed = [],
  requests = [],
  checks = [];
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
});
const page = await context.newPage();
page.setDefaultTimeout(10000);
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("response", (r) => {
  if (r.status() >= 400) failed.push([r.url(), r.status()]);
});
page.on("request", (r) => {
  if (/^https?:/.test(r.url())) requests.push(r.url());
});
const click = (id) => page.locator(`[data-id="${id}"]`).first().click();
const check = (name) => {
  checks.push(name);
  console.log("PASS " + name);
};
const download = async (id, file) => {
  const [d] = await Promise.all([page.waitForEvent("download"), click(id)]);
  await d.saveAs(".qa/" + file);
  return ".qa/" + file;
};
try {
  await page.goto(base);
  await page.locator("h1").waitFor();
  assert.equal(await page.locator("html").getAttribute("dir"), "rtl");
  await page.getByTestId("language").click();
  await page.getByTestId("theme").click();
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("dir"), "ltr");
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  await page.getByRole("button", { name: "QRQ", exact: true }).first().click();
  assert.ok(
    await page.getByRole("heading", { name: "Quraiqir branch" }).count(),
  );
  await page.getByRole("slider").fill("50");
  assert.ok(
    (await page.locator(".capacity-total strong").innerText()) !== "97",
  );
  await page.getByLabel("Source role", { exact: true }).selectOption("OPS");
  assert.match(await page.locator(".policy-result").innerText(), /DENY/);
  await page.getByLabel("Source role", { exact: true }).selectOption("FIN");
  assert.match(await page.locator(".policy-result").innerText(), /ALLOW/);
  await page
    .getByRole("button", { name: "Start presentation", exact: true })
    .click();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  assert.match(await page.locator(".slide-dialog").innerText(), /Four sites/);
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".slide-dialog").count(), 0);
  check(
    "Portfolio language/theme persistence, topology, growth, access policy and presentation",
  );
  const localLinks = await page
    .locator("a[href]")
    .evaluateAll((a) => [
      ...new Set(
        a
          .map((e) => e.href)
          .filter((h) => h.startsWith(location.origin) && !h.includes("#")),
      ),
    ]);
  for (const href of localLinks) {
    const r = await context.request.get(href);
    assert.equal(r.status(), 200, href);
  }
  const assetUrls = await page
    .locator("img")
    .evaluateAll((xs) => xs.map((n) => n.src));
  for (const href of assetUrls)
    assert.equal((await context.request.get(href)).status(), 200, href);
  check("Portfolio document, PDF, image and internal entry links return 200");
  for (const lang of ["en", "ar"])
    for (const theme of ["light", "dark"]) {
      await page.evaluate(
        ([lang, theme]) => {
          localStorage.setItem("nexus-public-language", lang);
          localStorage.setItem("nexus-public-theme", theme);
        },
        [lang, theme],
      );
      for (const width of [1440, 768, 390]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.reload();
        await page.evaluate(() => document.fonts.ready);
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          `${lang}/${theme}/${width} overflow`,
        );
        await page.screenshot({
          path: `.qa/site-${lang}-${theme}-${width}.png`,
          fullPage: true,
        });
      }
    }
  check("Portfolio RTL/LTR and light/dark at 1440, 768 and 390 pixels");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(base + "noc/");
  await page.locator("h1").waitFor();
  await click("language");
  for (const id of [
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
    await click(id);
    assert.ok((await page.locator("h1").innerText()).length);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: `.qa/noc-en-dark-${id}.png`,
      fullPage: true,
    });
  }
  await page.reload();
  assert.match(await page.locator("h1").innerText(), /About NEXUS/);
  check("All 18 NOC views and fragment-route reload");
  await click("lab");
  await click("scenario2");
  await click("run");
  await click("overview");
  assert.equal(
    await page.locator("[data-metric=tunnels]").innerText(),
    "2 / 3",
  );
  await click("topology");
  assert.equal(
    await page
      .locator("[aria-label=QRQ-R1]")
      .first()
      .getAttribute("data-status"),
    "1",
  );
  await click("security");
  await page.locator("tbody tr").first().locator("button").first().click();
  await page.locator("dialog textarea").fill("Review simulated branch tunnel");
  await page.locator("dialog select").selectOption("2");
  await click("saveIncident");
  await page.locator("dialog").waitFor({ state: "hidden" });
  await page.reload();
  assert.match(await page.locator("tbody").innerText(), /Investigating/);
  await click("lab");
  await click("restore");
  await click("overview");
  assert.equal(
    await page.locator("[data-metric=tunnels]").innerText(),
    "3 / 3",
  );
  check(
    "VPN fault, affected topology, incident update, persistence and recovery",
  );
  await click("reports");
  for (const lang of ["en", "ar"]) {
    await page.locator(".formgrid select").nth(1).selectOption(lang);
    await click("preview");
    await page.locator(".sheet").first().waitFor();
    const jf = await download("JSON", `report-${lang}.json`),
      xf = await download("XLSX", `report-${lang}.xlsx`);
    const s = JSON.parse(fs.readFileSync(jf, "utf8")),
      w = new Excel.Workbook();
    await w.xlsx.readFile(xf);
    assert.equal(s.reportId, w.getWorksheet("Overview").getCell("B2").value);
    for (const [name, table] of Object.entries(s.records)) {
      const ws = w.getWorksheet(name);
      assert.equal(ws.rowCount, table.rows.length + 1);
      table.rows.forEach((r, i) =>
        assert.deepEqual(ws.getRow(i + 2).values.slice(1), r),
      );
    }
    await click("PDF");
    await page.locator("#browser-report").waitFor();
    await page.evaluate(() => {
      window.print = () => {
        window.__printed = true;
      };
    });
    await click("print-pdf");
    assert.equal(await page.evaluate(() => window.__printed), true);
    await page.emulateMedia({ media: "print" });
    await page.evaluate(() => document.fonts.ready);
    assert.ok(
      await page
        .locator(".sheet")
        .evaluateAll((ns) =>
          ns.every(
            (n) =>
              n.querySelector(".pagebody").scrollHeight <=
              n.querySelector(".pagebody").clientHeight + 2,
          ),
        ),
      "report page overflow " + lang,
    );
    await page.pdf({
      path: `.qa/report-${lang}.pdf`,
      preferCSSPageSize: true,
      printBackground: true,
    });
    await page.emulateMedia({ media: "screen" });
    await click("close-print");
  }
  check("Arabic/English JSON-XLSX row parity and browser PDF print flow");
  await click("users");
  const template = await download("template", "NEXUS-template.xlsx");
  const upload = (f) => page.locator("input[type=file]").setInputFiles(f);
  await upload({
    name: "bad.xlsx",
    mimeType: "application/octet-stream",
    buffer: Buffer.from("bad"),
  });
  await page.locator("p[role=status]").waitFor();
  await upload(template);
  await click("confirmUsers");
  await page.locator("[data-id=confirmUsers]").waitFor({ state: "hidden" });
  assert.match(await page.locator("table").innerText(), /U-101/);
  await upload(template);
  await page.locator("[data-id=confirmUsers]").waitFor();
  assert.ok(await page.locator("[data-id=confirmUsers]").isDisabled());
  await page.getByText("Cancel", { exact: true }).click();
  const csv =
    "id,name,department,role,site,vlan,ip,mac,host,type,profile,status,notes\nU-102,Demo CSV,OPS,Demo,FAR,10,10.20.10.999,02:AA:11:22:33:02,DEMO-PC-02,PC,Standard,Active,Demo";
  await upload({
    name: "users.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(csv),
  });
  await page.locator("[data-id=confirmUsers]").waitFor();
  assert.ok(await page.locator("[data-id=confirmUsers]").isDisabled());
  await page.locator("input[aria-label=ip]").fill("10.20.10.4");
  await click("confirmUsers");
  await page.locator("[data-id=confirmUsers]").waitFor({ state: "hidden" });
  await page.reload();
  assert.match(await page.locator("table").innerText(), /U-102/);
  check(
    "XLSX/CSV import, invalid-file rejection, duplicate prevention, correction and persistence",
  );
  await click("settings");
  page.once("dialog", (d) => d.accept());
  await page.getByText("Reset demo data", { exact: true }).click();
  await click("users");
  assert.doesNotMatch(await page.locator("table").innerText(), /U-10[12]/);
  await click("reports");
  assert.equal(await page.locator("tbody").last().locator("tr").count(), 0);
  assert.match(
    await page.locator(".empty").last().innerText(),
    /No matching records/,
  );
  check("Demo reset clears user changes and report history");
  for (const lang of ["en", "ar"])
    for (const theme of ["dark", "light"]) {
      if ((await page.locator("html").getAttribute("lang")) !== lang)
        await click("language");
      if (
        ((await page.locator("html").getAttribute("class")) === "light") !==
        (theme === "light")
      )
        await click("theme");
      for (const width of [1440, 768, 390]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.goto(base + "noc/#overview");
        await page.locator("[data-metric=tunnels]").waitFor();
        await page.evaluate(() => document.fonts.ready);
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          `NOC ${lang}/${theme}/${width} overflow`,
        );
        await page.screenshot({
          path: `.qa/noc-${lang}-${theme}-${width}.png`,
          fullPage: true,
        });
      }
    }
  check("NOC overview RTL/LTR and light/dark at 1440, 768 and 390 pixels");
  assert.deepEqual(errors, []);
  assert.deepEqual(failed, []);
  assert.ok(requests.every((u) => u.startsWith(base)));
  check(
    "No browser console errors, HTTP failures or off-origin runtime requests",
  );
  fs.writeFileSync(
    ".qa/browser-results.json",
    JSON.stringify(
      {
        base,
        checks,
        errors,
        failed,
        requests: requests.length,
        network: "Only served project origin requested",
      },
      null,
      2,
    ),
  );
} catch (e) {
  await page.screenshot({ path: ".qa/failure.png", fullPage: true });
  fs.writeFileSync(
    ".qa/browser-failure.json",
    JSON.stringify({ message: e.message, checks, errors, failed }, null, 2),
  );
  throw e;
} finally {
  await browser.close();
}

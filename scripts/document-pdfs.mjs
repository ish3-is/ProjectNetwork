import { chromium } from "playwright-core";
import fs from "node:fs";
const base = "http://127.0.0.1:4173/ProjectNetwork/";
const browser = await chromium.launch(
  process.platform === "win32" ? { channel: "msedge" } : {},
);
fs.mkdirSync(".qa", { recursive: true });
const results = [];
try {
  for (const doc of [
    "engineering",
    "presentation",
    "security-review",
    "update-guide",
  ])
    for (const lang of ["ar", "en"]) {
      const page = await browser.newPage();
      await page.goto(`${base}docs/${doc}.html?lang=${lang}`);
      await page.evaluate(() => document.fonts.ready);
      await page.emulateMedia({ media: "print" });
      const overflow = await page
        .locator(`.language.${lang} .page`)
        .evaluateAll((nodes) =>
          nodes
            .map((n, i) => ({
              page: i + 1,
              overflow: n.scrollHeight > n.clientHeight + 2,
              footerOverlap: [...n.children]
                .filter((c) => c.tagName !== "FOOTER")
                .some(
                  (c) =>
                    c.getBoundingClientRect().bottom >
                    n.querySelector("footer").getBoundingClientRect().top - 8,
                ),
            }))
            .filter((x) => x.overflow || x.footerOverlap),
        );
      if (overflow.length)
        throw Error(`${doc} ${lang}: ${JSON.stringify(overflow)}`);
      const path = `public/docs/${doc}-${lang.toUpperCase()}.pdf`;
      await page.pdf({
        path,
        preferCSSPageSize: true,
        printBackground: true,
        tagged: true,
        displayHeaderFooter: false,
      });
      results.push({
        path,
        pages: await page.locator(`.language.${lang} .page`).count(),
        overflow,
      });
      await page.close();
    }
  fs.writeFileSync(".qa/pdf-layout.json", JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}

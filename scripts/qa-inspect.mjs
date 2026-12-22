import { chromium } from "playwright-core";
const b = await chromium.launch(
  process.platform === "win32" ? { channel: "msedge" } : {},
);
const p = await b.newPage({ viewport: { width: 390, height: 1000 } });
await p.goto("http://127.0.0.1:4173/ProjectNetwork/");
await p.locator("h1").waitFor();
await p.evaluate(() => document.fonts.ready);
console.log(
  await p.locator("p,span,a,small,bdi,label").evaluateAll((ns) =>
    ns
      .filter(
        (n) =>
          n.textContent.trim() &&
          getComputedStyle(n).fontSize.replace("px", "") < 13 &&
          !n.closest("table"),
      )
      .map((n) => ({
        text: n.textContent.trim().slice(0, 80),
        class: n.className,
        size: getComputedStyle(n).fontSize,
      }))
      .slice(0, 30),
  ),
);
await b.close();

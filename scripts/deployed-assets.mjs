import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const base =
  process.env.NEXUS_TEST_URL || "https://ish3-is.github.io/ProjectNetwork/";
const files = fs
  .readdirSync("dist", { recursive: true })
  .filter((f) => fs.statSync(path.join("dist", f)).isFile());
const results = [];
const hash = (value) => createHash("sha256").update(value).digest("hex");
for (let start = 0; start < files.length; start += 6) {
  await Promise.all(
    files.slice(start, start + 6).map(async (file) => {
      const relative = file.replaceAll("\\", "/");
      const response = await fetch(
        base + relative.split("/").map(encodeURIComponent).join("/"),
        { signal: AbortSignal.timeout(60000) },
      );
      const bytes = Buffer.from(await response.arrayBuffer());
      const target = path.join(".qa/deployed-assets", file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, bytes);
      results.push({
        file: relative,
        status: response.status,
        bytes: bytes.length,
        sha256: hash(bytes),
        matchesBuild:
          hash(bytes) === hash(fs.readFileSync(path.join("dist", file))),
      });
    }),
  );
}
results.sort((a, b) => a.file.localeCompare(b.file));
const report = {
  base,
  observedAt: new Date().toISOString(),
  files: results,
  failures: results.filter((x) => x.status !== 200 || !x.matchesBuild),
};
fs.writeFileSync(
  ".qa/deployed-assets.json",
  JSON.stringify(report, null, 2) + "\n",
);
assert.deepEqual(report.failures, []);
console.log(
  `PASS ${results.length} deployed files: HTTP 200 and SHA-256 match to production build.`,
);

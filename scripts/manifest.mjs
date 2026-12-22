import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
const files = [];
const skip = new Set([".git", "node_modules", ".qa", ".taste-skill", "dist"]);
function walk(d) {
  for (const x of fs.readdirSync(d, { withFileTypes: true })) {
    if (skip.has(x.name)) continue;
    const f = path.join(d, x.name).replaceAll("\\", "/");
    if (x.isDirectory()) walk(f);
    else if (f !== "RELEASE-MANIFEST.json")
      files.push({
        path: f,
        bytes: fs.statSync(f).size,
        sha256: createHash("sha256").update(fs.readFileSync(f)).digest("hex"),
      });
  }
}
walk(".");
files.sort((a, b) => a.path.localeCompare(b.path));
fs.writeFileSync(
  "RELEASE-MANIFEST.json",
  JSON.stringify(
    {
      version: "1.0.0",
      status: "candidate-awaiting-publication-approval",
      files,
    },
    null,
    2,
  ) + "\n",
);
console.log(`${files.length} files hashed.`);

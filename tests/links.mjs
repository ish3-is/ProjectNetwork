import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const failures = [];
let checked = 0;
function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walk(file);
      continue;
    }
    if (!/\.(html|css)$/.test(file)) continue;
    const s = fs.readFileSync(file, "utf8");
    const refs = [
      ...s.matchAll(/(?:href|src)="([^"]+)"|url\(['"]?([^)'"\s]+)['"]?\)/g),
    ].map((m) => m[1] || m[2]);
    for (let ref of refs) {
      ref = ref.replace(
        "https://ish3-is.github.io/ProjectNetwork/",
        "/ProjectNetwork/",
      );
      if (/^(?:https?:|data:|blob:|#)/.test(ref)) continue;
      ref = ref.split(/[?#]/)[0];
      if (!ref) continue;
      const target = ref.startsWith("/ProjectNetwork/")
        ? path.join("dist", ref.slice("/ProjectNetwork/".length))
        : path.resolve(path.dirname(file), ref);
      checked++;
      if (!fs.existsSync(target)) failures.push({ file, ref });
    }
  }
}
walk("dist");
assert.deepEqual(failures, []);
console.log(`PASS ${checked} built HTML/CSS asset and document references.`);

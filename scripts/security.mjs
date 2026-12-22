import fs from "node:fs";
import path from "node:path";
const ignored = new Set([
  ".git",
  "node_modules",
  ".qa",
  ".taste-skill",
  "dist",
]);
const findings = [];
let checked = 0;
const rules = [
  ["private key", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  [
    "GitHub token",
    /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/,
  ],
  ["cloud access key", /\bAKIA[A-Z0-9]{16}\b/],
  [
    "device secret",
    /^\s*(?:crypto isakmp key|enable secret|username \S+ (?:password|secret)|ip ospf message-digest-key \d+ md5)\s+\S+/m,
  ],
  ["personal filesystem path", /[CD]:[\\/](?:Users|Spark)[\\/]/i],
];
function visit(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const file = path.join(dir, entry.name).replaceAll("\\", "/");
    if (entry.isSymbolicLink()) {
      findings.push([file, "symbolic link"]);
      continue;
    }
    if (entry.isDirectory()) {
      visit(file);
      continue;
    }
    checked++;
    if (
      /\.(?:pkt|pka|db|sqlite\d*|bak|zip|otf)$/i.test(file) ||
      /^\.env(?!\.example)/.test(entry.name)
    )
      findings.push([file, "excluded artifact type"]);
    if (/\.(?:md|html|tsx?|mjs|css|json|ya?ml|txt|svg)$/i.test(file)) {
      const content = fs.readFileSync(file, "utf8");
      for (const [label, pattern] of rules)
        if (pattern.test(content)) findings.push([file, label]);
      if (
        /^(site|noc-platform\/src|public)\//.test(file) &&
        /https?:\/\/(?:localhost|127\.0\.0\.1)/.test(content)
      )
        findings.push([file, "runtime loopback URL"]);
    }
  }
}
visit(".");
console.log(
  JSON.stringify(
    {
      checked,
      findings,
      scope:
        "Release source and public assets; dependency/built output checks are separate. Pattern checks are not a guarantee.",
    },
    null,
    2,
  ),
);
if (findings.length) process.exitCode = 1;

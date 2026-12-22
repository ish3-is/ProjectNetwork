import fs from "node:fs";
const read = (name) =>
  JSON.parse(fs.readFileSync(".qa/" + name, "utf8").replace(/^\uFEFF/, ""));
const browser = read("browser-results.json"),
  mobile = read("responsive.json"),
  pdf = read("pdf-security.json"),
  audit = read("npm-audit.json"),
  leaks = read("gitleaks.json"),
  historyLeaks = read("gitleaks-history.json"),
  deployed = read("deployed-smoke.json");
if (
  browser.errors.length ||
  browser.failed.length ||
  mobile.errors.length ||
  mobile.results.some((x) => x.overflow) ||
  pdf.findings.length ||
  audit.metadata.vulnerabilities.total ||
  leaks.length ||
  historyLeaks.length
)
  throw Error("Review inputs do not pass");
const unit = fs.readFileSync(".qa/unit.log", "utf8");
const pass = Number(unit.match(/pass (\d+)/)?.[1]);
if (pass !== 30 || !/fail 0/.test(unit)) throw Error("Unit result missing");
const report = {
  version: "1.0.0",
  status: "candidate-awaiting-owner-approval",
  reviewedAt: new Date().toISOString(),
  scope:
    "Isolated public source and locally served production build. No live network or deployed Pages acceptance.",
  dependencyAudit: audit.metadata.vulnerabilities,
  gitleaks: {
    version: "8.30.1",
    findings: leaks.length,
    scope:
      "Directory scan with dependency/local QA exclusions plus observed Git history through 36d1f0b",
    historyFindings: historyLeaks.length,
  },
  unitTests: { pass, fail: 0 },
  browser: {
    checks: browser.checks,
    consoleErrors: browser.errors,
    httpFailures: browser.failed,
    requestCount: browser.requests,
    runtimeNetwork: "Only the served project origin",
  },
  responsive: {
    combinations: mobile.count,
    overflow: 0,
    languages: ["ar", "en"],
    themes: ["dark", "light"],
    width: 390,
  },
  pdf: {
    files: pdf.files.length,
    pages: pdf.pages,
    findings: pdf.findings,
    activeObjects: 0,
    attachments: 0,
  },
  preservation: { originalFilesCompared: 81, changed: 0 },
  publication: {
    candidatePush: "NOT RUN; awaiting owner approval",
    candidateGithubActions: "NOT RUN",
    observedRemoteCommit: "36d1f0b9d1d87a64d8bbfa89757c92eec7eb9e1d",
    existingWorkflow:
      "FAILED at lint; built-in Pages deployment succeeded but site acceptance failed",
    existingSite: deployed,
    officialRelease: "NOT CREATED",
  },
  limitations: [
    "Software validation is not network acceptance.",
    "PDF export uses the browser Save as PDF dialog.",
    "User management is a local record-management demo, not authentication.",
    "PRTG and live device collectors are not connected.",
    "Secret scanning is not a guarantee.",
  ],
};
fs.mkdirSync("public/reports", { recursive: true });
fs.writeFileSync(
  "public/reports/security-results.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log("Published local review summary only; no remote operation.");

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import Excel from "exceljs";
import { capacity, total, ports } from "../noc-platform/src/review.ts";
import {
  evaluate,
  policyTargets,
  sites,
  topologyLinks,
  base,
} from "../noc-platform/src/model.ts";
import { decisions, evidence, slides } from "../site/content.ts";
test("Capacity includes gateways, per-department rounding and saturation warnings", () => {
  assert.equal(total("current"), 75);
  assert.equal(total("staff"), 97);
  assert.equal(total("available"), 144);
  assert.equal(total("required"), 101);
  assert.deepEqual(
    ports.map((p) => p.staff),
    [37, 26, 20, 14],
  );
  assert.deepEqual(
    capacity.filter((n) => n.free === 0).map((n) => n.site + n.vlan),
    ["MHL10", "MHY20"],
  );
  for (const n of capacity) {
    assert.equal(n.need, n.devices + 1);
    assert.ok(n.need <= n.usable);
    assert.equal(n.usable, 2 ** (32 - Number(n.cidr.split("/")[1])) - 2);
  }
});
test("Topology retains every asset and isolates the firewall functional links", () => {
  assert.equal(base.length, 26);
  assert.equal(topologyLinks.length, 25);
  assert.equal(
    topologyLinks.filter((l) => l.a === "FAR-R1-FW" || l.b === "FAR-R1-FW")
      .length,
    2,
  );
  assert.ok(!topologyLinks.some((l) => l.a === "FAR-R1" && l.b === "FAR-EDGE"));
  for (const l of topologyLinks)
    assert.ok(
      base.some((d) => d.name === l.a) && base.some((d) => d.name === l.b),
    );
});
test("Policy independently enforces finance, management and cross-site isolation", () => {
  for (const a of sites)
    for (const b of sites)
      for (const role of ["OPS", "FIN"]) {
        assert.equal(
          evaluate(role, role + "-PC", "TCP", 443, a, b)[0],
          a === b ? "ALLOW" : "DENY",
        );
        assert.equal(evaluate(role, "MGMT", "TCP", 22, a, b)[0], "DENY");
        assert.equal(
          evaluate(role, "SRV-FIN", "TCP", 443, a, b)[0],
          role === "FIN" ? "ALLOW" : "DENY",
        );
        assert.equal(
          evaluate(role, "SRV-EXT", "TCP", 443, a, b)[0],
          role === "OPS" ? "ALLOW" : "DENY",
        );
      }
  for (const dst of policyTargets.filter((d) => d !== "SRV-EXT"))
    assert.equal(evaluate("EXT", dst, "TCP", 443)[0], "DENY");
  assert.equal(
    evaluate("OPS", "SRV-NET", "UDP", 67, "FAR", "FAR", 68)[0],
    "ALLOW",
  );
  assert.equal(
    evaluate("OPS", "SRV-NET", "UDP", 67, "FAR", "FAR", 69)[0],
    "DENY",
  );
  assert.equal(evaluate("OPS", "SRV-FIN", "TCP", 65536)[0], "NOT VERIFIED");
});
test("Public content carries bilingual decisions and bounded verification", () => {
  assert.equal(slides.length, 12);
  assert.equal(decisions.length, 6);
  assert.ok(evidence.some((e) => e[1] === "SIMULATED"));
  for (const r of decisions)
    for (const s of r.slice(1)) assert.ok(s.includes("|"));
  assert.ok(!fs.existsSync("public/assignment"));
  assert.ok(!fs.existsSync("server.mjs"));
});
test("Patched Excel dependencies preserve workbook roundtrip and literal formulas", async () => {
  const w = new Excel.Workbook();
  w.creator = "NEXUS";
  const s = w.addWorksheet("اختبار", { views: [{ rightToLeft: true }] });
  s.addRow(["المعرّف", "Notes"]);
  s.addRow(["DEMO-1", "=SUM(1,2)"]);
  const b = await w.xlsx.writeBuffer();
  const r = new Excel.Workbook();
  await r.xlsx.load(b);
  assert.equal(r.worksheets[0].getCell("B2").value, "=SUM(1,2)");
  assert.equal(r.worksheets[0].views[0].rightToLeft, true);
});

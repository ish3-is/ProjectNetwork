import { test } from "node:test";
import assert from "node:assert/strict";
import {
  base,
  inv,
  scenarios,
  simulate,
  event,
  evaluate,
} from "../src/model.ts";
test("Inventory contract", () => {
  assert.equal(base.length, 26);
  assert.equal(inv.links.length, 24);
  assert.equal(inv.subnets.length, 13);
  assert.equal(
    inv.dhcp_pools.reduce((n, r) => n + r.max_users, 0),
    97,
  );
  assert.equal(new Set(base.map((d) => d.ip)).size, 26);
});
for (const [kind, [title]] of scenarios.entries())
  test(title, () => {
    const e = event(kind, "MHL", 100, "TEST"),
      run = { kind, branch: "MHL", seed: 0, started: 100 },
      a = simulate(run, 100, [], [e]);
    assert.deepEqual(a, simulate(run, 100, [], [e]));
    assert.equal(a.metrics.incidents, [0, 17].includes(kind) ? 0 : 1);
    assert.equal(a.wan[0].ok, true);
    assert.equal(a.wan[2].ok, true);
    assert.equal(a.wan[1].link, kind !== 1);
    assert.equal(a.wan[1].ospf, ![1, 3].includes(kind));
    assert.equal(a.wan[1].vpn, ![1, 2].includes(kind));
    assert.equal(a.metrics.available, [1, 2, 3].includes(kind) ? 3 : 4);
    assert.equal(
      a.metrics.up,
      kind === 7 ? 5 : [8, 9].includes(kind) || kind >= 18 ? 6 : 7,
    );
    if (kind === 4) assert.ok(a.metrics.latency > 60);
    if (kind === 5) assert.equal(a.metrics.loss, 4);
    if (kind === 6) assert.equal(a.metrics.cpu, 96);
    if ([11, 12].includes(kind))
      assert.equal(a.devices.find((d) => d.name === "MHL-OPS-PC").status, 2);
    if ([0, 17].includes(kind)) assert.equal(a.metrics.health, 100);
    if (kind >= 10 && kind < 17) assert.ok(a.metrics.security < 100);
  });
test("Policy outcomes", () => {
  for (const [src, dst, p, port, result] of [
    ["OPS", "SRV-EXT", "TCP", 443, "ALLOW"],
    ["FIN", "SRV-EXT", "TCP", 443, "DENY"],
    ["ADMIN-PC", "MGMT", "TCP", 22, "ALLOW"],
    ["FIN", "MGMT", "TCP", 22, "DENY"],
    ["ADMIN-PC", "SRV-EXT", "TCP", 22, "DENY"],
    ["EXT", "SRV-EXT", "TCP", 443, "NOT CONFIGURED IN MODEL"],
  ])
    assert.equal(evaluate(src, dst, p, port)[0], result);
});

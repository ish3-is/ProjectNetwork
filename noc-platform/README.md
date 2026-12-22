# Public NOC architecture

This directory is an isolated public fork of the local React/TypeScript NOC. It preserves the simulation, access-policy, capacity and reporting models. It does not replace the original local application.

| Function | Original dependency | Public implementation |
| --- | --- | --- |
| UI, topology, telemetry, scenarios | React browser model | Reused, explicitly SIMULATED |
| Incidents, assets, users, reports | IndexedDB | Dedicated `nexus-projectnetwork-v1` database |
| Preferences and report history | IndexedDB | Same namespaced browser database |
| JSON/XLSX export | Browser / ExcelJS | Local Blob download; no upload |
| PDF | POST `/pdf`, local Node server and Edge | Printable React report + browser Save as PDF |
| CSV/XLSX import | PapaParse / ExcelJS | Local validation, preview and confirmation |
| Evidence reads | Root-relative local files | Base-path-aware public excerpts/summaries |
| Original assignment images | Local photos | Replaced by public requirement summary links |
| PRTG | Planned adapter interface | Still planned; no nonfunctional connect button |
| User management | Local endpoint records | Demo records only; no authentication |

All public UI and fonts are served from the Pages origin. The browser performs no polling of lab IPs. Health/latency/traffic/VPN counters are synthetic outputs of `model.ts`; they are not derived from Packet Tracer or GNS3. Hash routes support reload without a Pages rewrite.

IndexedDB is namespaced because GitHub project sites share an origin. Demo reset clears workspace/report data belonging to this demo and preserves preferences except filters. No `.env` is needed. Storage may be unavailable in restrictive/private browser modes; the UI reports save failures and supports local exports.

XLSX is loaded lazily; the large ExcelJS browser bundle is intentionally excluded from the initial portfolio load. Upstream ExcelJS ships a prebuilt browser bundle. Dependency overrides patch its installed Node dependency graph; they do not rewrite vendored browser code. The upstream source uses UUID v4, while the cited UUID advisory concerns buffered v3/v5/v6. Browser workbook import/export is separately tested. A future update should evaluate a maintained smaller workbook library.

For real monitoring, add a separately deployed, authenticated backend/collector. Never place PRTG/device credentials in browser code or Pages secrets exposed at build time. GitHub Pages does not provide an API server, TCP/UDP collector, shared database or enforced RBAC.

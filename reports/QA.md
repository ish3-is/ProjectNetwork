# NEXUS public release QA

Release candidate reviewed on 2026-12-22. All observations below concern the public software/document package unless explicitly labeled historical network evidence.

This records the preparation-stage results. The owner subsequently approved publication: see [deployed acceptance](POST-DEPLOYMENT.md) for the current publication outcome and resolution of the initial failures.

| Check | Result and scope |
| --- | --- |
| Clean dependency install | PASS with `npm ci` and Node.js 24.13.1. An initial Windows run encountered a native-module lock while preview was active; stopping only the owned preview and rerunning succeeded. |
| Formatting / TypeScript | PASS with Prettier and `tsc --noEmit`. |
| Unit/model tests | 30/30 PASS: inventory, 23 scenarios, policies, capacity/growth, topology, content boundaries and workbook roundtrip. |
| Production build | PASS with Vite. ExcelJS remains a lazily loaded large chunk; size warning is informational. |
| End-to-end browser suite | PASS: portfolio controls; all 18 NOC views; route reload; VPN fault, incident persistence and recovery; AR/EN JSON-XLSX row parity; browser PDF flow; CSV/XLSX validation/import; reset. |
| Responsive testing | 72 NOC combinations: 18 views × 2 languages × 2 themes at 390 px; no page-level horizontal overflow. Actual mobile menu navigation tested. |
| Desktop/tablet/mobile | Portfolio and NOC overview at 1440, 768 and 390 px, both languages and themes. |
| Runtime requests/console | No browser exceptions, console errors or HTTP failures in the full flow; only the served project origin was requested. |
| Static references | Built HTML/CSS asset and document targets checked; no missing local reference. |
| Documents | 8 public PDFs, 50 pages total: 9-page handbook × 2, 12-slide presentation × 2, 2-page security review × 2, 2-page update guide × 2. Print layout overflow checks passed. Rendered pages reviewed. |
| Security | Scoped Gitleaks and disclosure-pattern checks pass; `npm audit` reports zero advisories. See the dedicated security report for limitations and bundled-dependency qualification. |
| Original preservation | 81 original NOC source/Packet Tracer files compared by SHA-256; zero changes. |
| Candidate GitHub Actions / deployment | NOT RUN. Reviewed update requires owner publication approval. |
| Existing public snapshot | FAILED browser smoke: no rendered heading, two source-path 404s. Existing custom workflow failed at lint; built-in Pages job succeeded without a working app. See remote inspection. |
| Production network / real monitoring | NOT TESTED / not connected. NOC data is SIMULATED. |

Browser validation used installed Microsoft Edge through Playwright. The public deployment workflow uses Chromium on Linux; its hosted execution is pending. Firefox, Safari, physical printers and room projectors were not exercised. Browser Save as PDF requires the user to select the destination; the demo does not silently create a PDF through a backend.

The public presentation is HTML/PDF, with a separate interactive website presentation. It is a concise 12-slide public walkthrough, not a replacement for the private institutional presentation or its speaker notes.

Raw development screenshots and test workspaces stay in ignored local QA storage. Public summaries remove local-machine URLs. [Machine-readable results](../public/reports/security-results.json) record the reviewed outcome.

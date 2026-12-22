# NEXUS

Multi-site network and security architecture laboratory, with an interactive engineering portfolio and a browser-only simulated network operations center.

[العربية](README.ar.md) · [Engineering handbook](public/docs/engineering.html) · [Public security review](NEXUS-Public-Release-Security-Check.md) · [Release notes](RELEASE-NOTES.md)

**Live website:** [ish3-is.github.io/ProjectNetwork](https://ish3-is.github.io/ProjectNetwork/) · [Try NEXUS NOC](https://ish3-is.github.io/ProjectNetwork/noc/) · [NEXUS v1.0.0](https://github.com/ish3-is/ProjectNetwork/releases/tag/v1.0.0)

The owner approved this public release. See [post-deployment acceptance and remaining limits](reports/POST-DEPLOYMENT.md). This is an independent training model; all NOC monitoring is simulated and PRTG integration is future work.

![NEXUS portfolio captured from the deployed website](public/screenshots/portfolio.png)

![NEXUS simulated operations center](public/screenshots/noc-preview.png)

## Engineering scope

FAR is the headquarters hub; QRQ, MHL and MHY are branches. The baseline inventory contains 25 devices. The public functional model adds the operator-confirmed FAR-R1-FW role, for 26 modeled devices. Nine client icons represent 75 planned users; 25% growth rounded independently per department gives 97 users. There are 13 VLAN subnets.

```text
QRQ / MHL / MHY → FAR-R1 → FAR-R1-FW → FAR-EDGE → ISP-R1
                 Routing    ZBF        PAT / IPS
                 Branch VPN
```

This is functional order. The final firewall transit IPs/interfaces require new sanitized evidence; the former direct /30 is not reused as proof of either boundary link.

Technologies include 802.1Q/VLANs, OSPF, site-to-site IPsec, service ACLs, DHCP Snooping, Port Security, BPDU Guard, ZBF, PAT, IPS, DHCP, DNS, HTTPS, SSH, NTP and Syslog. Inclusion does **not** mean final operational acceptance.

## Evidence boundaries

| Scope | Public classification |
| --- | --- |
| Five historical WAN links, 5/5 replies each | VERIFIED for archived baseline only |
| Historical OSPF FULL neighbors and default routes | VERIFIED for earlier topology only |
| Final integrated firewall/services/security acceptance | NOT TESTED in the public evidence set |
| NOC monitoring, incidents, faults and recovery | SIMULATED |
| Real collectors / PRTG | Planned; no live integration |

Packet Tracer is the enterprise laboratory. GNS3 is an independent VPCS connectivity proof, with no claimed Cisco implementation or platform integration. Group 5 is a simulation-only compatibility deviation; the assignment requires Group 14+. Formal stakeholder acceptance is not evidenced. The firewall split is documented without attributing it to an unproven simulator defect. Two subnets have no spare address after planned growth.

## Try the public application locally

Node.js 24 is required. No environment secrets or backend are required.

```sh
npm ci
npm run build
npm run preview
```

Open the preview URL printed by Vite, including `/ProjectNetwork/`. The NOC is under `/ProjectNetwork/noc/`; its internal views use fragments such as `#topology`, which survive refresh without server rewrites.

The demo includes interactive topology, device health, VPN views, security events, incident progression, deterministic scenarios, user/endpoint records, validated CSV/XLSX import, a report center, XLSX/JSON export and reset. **PDF uses the browser's Print / Save as PDF dialog**, with A4 and the report's orientation. There is no server-side PDF endpoint. User management demonstrates records, not authentication or enforced permissions. IndexedDB persists only this demo's data in a namespaced database. Use fictional records only.

The original local NOC/server and Packet Tracer projects are separate and unchanged. See [the public platform architecture](noc-platform/README.md).

## Public library

- [Engineering handbook: Arabic PDF](public/docs/engineering-AR.pdf) · [English PDF](public/docs/engineering-EN.pdf)
- [Presentation: Arabic PDF](public/docs/presentation-AR.pdf) · [English PDF](public/docs/presentation-EN.pdf) · [Bilingual HTML](public/docs/presentation.html)
- [Security review](public/docs/security-review.html) · [Update guide](public/docs/update-guide.html)
- [Historical sanitized excerpts and editorial summaries](public/evidence/)
- [Architecture decisions](decisions/README.md) · [Addressing data](noc-platform/src/inventory.json)
- [QA results](reports/QA.md) · [Source manifest](RELEASE-MANIFEST.json)

The website has its own bilingual 12-slide presentation and printable public documents. Original institutional decks/reports were not republished. PDF/HTML sources are editable; this public release does not include an editable PowerPoint deck.

## Checks and deployment

```sh
npm run lint
npm run typecheck
npm test
npm run security
npm audit --audit-level=moderate
npm run build
# While preview is running:
npm run test:e2e
```

On Linux, install the test browser with `npx playwright-core install --with-deps chromium`. On Windows the tests use installed Microsoft Edge. `NEXUS_TEST_URL` can target the deployed site for final acceptance. Browser tests use synthetic data and their own browser context.

[GitHub Actions](.github/workflows/pages.yml) checks installation, formatting, types, unit tests, disclosure rules, dependency advisories, Gitleaks and production-browser behavior before deploying `main`. Pages uses the built `dist` artifact under `/ProjectNetwork/`. The earlier source-path 404 failure and its correction are recorded in [remote inspection](reports/REMOTE-INSPECTION.md) and [deployed acceptance](reports/POST-DEPLOYMENT.md). Existing history is preserved; no force-push was used. See [publication/update instructions](docs/UPDATING.md).

## Disclosure and ownership

No `.pkt`, Cisco image, raw configuration, credential, local database, original assignment photograph, institutional logo or unlicensed supplied font is included. `.pkt` files were excluded because text scans cannot certify embedded device/server secrets. Public documentation was authored from reviewed facts. Acknowledgments are generic; only the supplied contributors are named.

No open-source license is assigned to project code pending ownership approval. Third-party licenses remain applicable; see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). This independent training portfolio does not represent the university's production network or institutional endorsement.

Prepared by **مشعل الجذمي — Meshal Al-Jathmi** and **محمد العسيري — Mohammed Al-Asiri**.

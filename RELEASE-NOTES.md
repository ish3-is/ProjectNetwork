# NEXUS v1.0.0

Multi-site enterprise network and security architecture laboratory featuring segmentation, dynamic routing, site-to-site VPN design, layered controls and a simulated network operations center.

This first public release presents the engineering decisions and evidence boundaries behind the FAR, QRQ, MHL and MHY laboratory. The bilingual portfolio includes an interactive topology, growth calculator, policy explorer, reviewed public documents and a 12-slide presentation.

The browser-only NOC demonstrates device and VPN monitoring, incidents, deterministic faults/recovery, endpoint records, CSV/XLSX import and a report center. XLSX and JSON download locally; PDF uses the browser print dialog. No backend, account authentication, PRTG connection or university device connection is configured.

## Engineering qualification

- Historical WAN and OSPF evidence is retained with its original scope. It does not accept the later integrated firewall topology.
- Group 5 was selected only for simulator pilots. The original Group 14+ requirement and formal stakeholder acceptance remain unresolved.
- FAR-R1-FW separates the ZBF role from routing and PAT/IPS. Its final transit addressing and integrated behavior need new evidence; no unproven simulator fault is asserted as the cause.
- All branch-user encryption coverage, final service/ACL acceptance, redundancy and production readiness are not claimed.
- GNS3 remains an independent VPCS POC; Packet Tracer remains the enterprise laboratory.

## Public release boundary

The release excludes Packet Tracer binaries, raw configurations, secrets, local databases, original assignment photos, institutional branding and supplied fonts with unestablished redistribution rights. Only named project contributors, synthetic lab data, sanitized historical excerpts and new public documents are included. Project-code licensing remains pending ownership approval; bundled third-party notices are retained.

See [QA results](reports/QA.md), [security review](NEXUS-Public-Release-Security-Check.md) and [manifest](RELEASE-MANIFEST.json). The browser application and automated tests are not network-device acceptance evidence.

The owner explicitly approved public publication. Release creation follows successful deployed-site acceptance, documented in [post-deployment results](reports/POST-DEPLOYMENT.md). The initial source-path 404 problem was corrected by deploying the Vite build through GitHub Actions. Incident updates now await IndexedDB completion before closing the save dialog.

Prepared by **مشعل الجذمي — Meshal Al-Jathmi** and **محمد العسيري — Mohammed Al-Asiri**.

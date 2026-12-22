# Release reconciliation record

Recorded during the public-release preparation, before any network design/configuration change. No network design or Packet Tracer file was changed by this release task.

| Conflict | Evidence consulted | Public treatment |
| --- | --- | --- |
| Root AGENTS.md stops at Stage 03 prepared/NOT TESTED; later archived OSPF outputs and delivery audits exist | Stage 03 sanitized excerpts, archived 2026-12-16; 2026-12-20 delivery QA | Historical OSPF observations are described with their older topology scope. No final-topology acceptance is inferred. The root instructions are preserved. |
| Original 25-device inventory versus later FAR-R1-FW role | Existing NOC model adds the firewall; delivery QA calls it operator-confirmed | 25 baseline devices; 26 functional modeled devices. Nine client symbols represent 75 planned users. |
| Original FAR-R1 → FAR-EDGE transit versus firewall split | Original inventory and later delivery review | Display functional FAR-R1 → FAR-R1-FW → FAR-EDGE path. Unknown final addresses/interfaces remain unaccepted; no new addresses are invented. |
| Required DH14+ versus simulator offering groups 1, 2, 5 | ADR-012, tested 2911 capability notes | Group 5 is simulation-only; requirement remains unmet. Formal acceptance is not evidenced. No cryptographic equivalence or universal Cisco limitation is asserted. |
| Pilot success and checkpoint names versus final all-user encryption requirement | Pilot editorial summary and later QA | No all-branch/all-user pass claim without paired counters and traffic evidence. |
| Original brief requests institutional branding; public-publication brief restricts its use | Latest owner instruction | Independent NEXUS mark only; no institutional logo or original branded documents copied. |
| Local PDF server versus static Pages | Source inspection: POST /pdf invokes local Node/Edge | Public fork uses browser Print / Save as PDF. Original local server remains unchanged. |
| Supplied OTF fonts lack proven redistribution permission | Available asset/license inspection | Excluded; self-hosted Inter/Noto Sans Arabic with OFL notices used instead. |

The five original assignment photographs remain the private authoritative source. The public summary is editorial and does not republish those photographs. Calculations and simulations are not network tests.

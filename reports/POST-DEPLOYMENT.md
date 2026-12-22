# NEXUS v1.0.0 — deployed acceptance

**PASS — 22 December 2026.** Tests opened the actual HTTPS website in Microsoft Edge through Playwright, using isolated browser contexts with fictional data. This is software acceptance, not acceptance of a live university network.

- [Live portfolio](https://ish3-is.github.io/ProjectNetwork/) · [NOC](https://ish3-is.github.io/ProjectNetwork/noc/)
- Tested application revision: `5c4f9196eec3e63474af19581b8ec3d69d4e2458`.
- [Successful verification and Pages deployment](https://github.com/ish3-is/ProjectNetwork/actions/runs/51153132793).
- Later release documentation and screenshots describe this tested application. Final release validation is also attached to the GitHub Release as `FINAL-VALIDATION.json`.

## Deployed browser results

| Check | Observed result |
| --- | --- |
| Portfolio | Topology/site selection, growth calculations, access-policy explorer, presentation dialog, language/theme persistence and document links pass. |
| NOC navigation | All 18 views opened; fragment-route reload passes. |
| Incident persistence | VPN fault gives 2/3 tunnels; investigation state survives reload; recovery returns 3/3. The save dialog now waits for IndexedDB completion. |
| Simulation | All 18 selectable scenarios run in the deployed browser; each recovery returns 3/3 tunnels. Separately, 30 unit/model tests pass in CI. |
| Excel/CSV import | Valid workbook/template and CSV imports pass; invalid input, duplicate prevention and corrected-row persistence pass. |
| JSON/XLSX export | Both languages pass row-by-row data parity checks. |
| PDF | Both languages open the report print view and invoke browser printing. Automated Chromium PDF rendering checks the resulting layout. Saving the operating-system print dialog remains a user action. |
| Reset | User changes and report history clear correctly. |
| Language/theme/layout | Arabic RTL and English LTR, light/dark, desktop/tablet/mobile widths 1440/768/390. IP identifiers remain isolated LTR. |
| Mobile views | 72 combinations: 18 views × two languages × two themes; actual mobile menu navigation; no page-level horizontal overflow. Wide tables scroll inside their container. |
| Runtime console/network | Zero browser exceptions, console errors or failed HTTP requests in the full acceptance flow; requests remain on the project origin. |
| Published files | 68 files of the initial accepted deployment returned HTTP 200 and matched the local production build by SHA-256. The final release attachment records the subsequent documentation/screenshot deployment. |
| Public library | Eight downloadable PDFs, 50 pages, plus bilingual HTML documents and the interactive 12-slide deck. |

## Security and publication controls

The remotely fetched source was extracted into a separate audit directory and passed the disclosure-pattern scanner and PDF review. Gitleaks found no leaks in the observed Git history or downloaded deployed assets. Dependency auditing reported zero advisories. These scoped results are not a guarantee; dependency qualifications and excluded content are recorded in the [security review](../NEXUS-Public-Release-Security-Check.md).

Pages is configured with `build_type: workflow`. The pipeline deploys only the Vite `dist` artifact under `/ProjectNetwork/`. This corrects the earlier deployment of source entry paths that returned 404. Existing commit history was retained, without force-push. Repository description, homepage and topics were configured. Authentication credentials remained in the existing credential store and memory, outside the release.

The [portfolio](../public/screenshots/portfolio.png), [NOC overview](../public/screenshots/noc-preview.png), [topology](../public/screenshots/topology.png) and [security center](../public/screenshots/security.png) screenshots were captured from the deployed HTTPS website using synthetic data. Team names are **مشعل الجذمي — Meshal Al-Jathmi** and **محمد العسيري — Mohammed Al-Asiri**.

## Remaining limits

- NOC data, incidents and scenarios are simulated. There is no live collector or university connection; PRTG integration is future work.
- User management is local record management, not authentication or enforced authorization. Browser data may be cleared by the user/browser.
- PDF export uses Print / Save as PDF. The public presentation is HTML/PDF; no editable PPTX is supplied.
- Historical network evidence does not certify the final integrated firewall topology, every branch-user encryption path or production readiness. The original Group 14+ requirement remains unresolved in the simulator evidence.
- Safari, Firefox, physical devices, screen readers, printers and projectors were not independently accepted. Desktop/mobile widths were exercised in Edge and CI Chromium.
- Project-code open-source licensing awaits ownership approval; third-party license notices remain included.

## ملخص عربي

اجتاز الرابط المنشور الاختبارات الفعلية للصفحات الثماني عشرة، والاستيراد والتصدير، وحفظ الحوادث، وإعادة الضبط، و18 سيناريو محاكاة، و72 حالة عرض للجوال. لم تُرصد أخطاء متصفح أو ملفات مفقودة في المسار المختبر. الصور مأخوذة من الموقع المنشور، وليست المعاينة المحلية. المشروع تدريبي وبياناته محاكاة؛ لا يتصل بأجهزة الجامعة، وPRTG ضمن التطوير المستقبلي. النسخة العامة منفصلة عن ملفات التسليم الخاصة. راجع القيود أعلاه وتعليمات التحديث قبل أي إصدار لاحق.

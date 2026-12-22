# NEXUS public release security review

**Disposition: owner-approved public publication; deployed review passed.** See [post-deployment acceptance](reports/POST-DEPLOYMENT.md) and the final release validation attachment. The preparation findings below remain as an audit trail. This is a scoped review, not a guarantee that no defect can exist.

## Public disclosure boundary

The release was prepared in an isolated clone of the selected repository, which was empty at initial inspection. An earlier snapshot subsequently appeared publicly during preparation; see [remote inspection](reports/REMOTE-INSPECTION.md). Only the manifest-listed candidate files are proposed for the reviewed update. The source workspace, original local NOC, original documents and Packet Tracer files are excluded.

Public content includes:

- Bilingual engineering portfolio and public NOC source, tests and build/deployment instructions.
- Fictional laboratory site codes, internal lab addressing, planned capacity, modeled inventory and policy intent.
- Two sanitized historical WAN/OSPF excerpts and four deliberately rewritten editorial summaries. These are not final-topology acceptance.
- Six public decisions, remaining risks, a future PRTG roadmap, new bilingual HTML/PDF handbook and presentation.
- Independent NEXUS SVG, self-hosted OFL fonts and license notices, and screenshots of synthetic demo data.
- Supplied contributor names: Meshal Al-Jathmi / مشعل الجذمي and Mohammed Al-Asiri / محمد العسيري. Acknowledgment is generic.
- Release notes, third-party notices, QA/security results and SHA-256 file manifest.

## Excluded material

| Material | Reason |
| --- | --- |
| All original `.pkt` / `.pka` files | Embedded router/switch/server secrets cannot be certified by text-only scanning. |
| Cisco images and GNS3 credentials/configuration | Licensing, credentials and platform boundaries. |
| `evidence/raw`, raw running configs, keyed CLI files | May contain secrets; never copied. |
| `.env`, local databases, workspaces, backups and logs | Private state and credential risk. |
| Original five assignment photographs | Internal source; public redistribution not established. |
| Existing institutional PDFs, DOCX, PPTX and handbook archives | Not automatically suitable for public redistribution; branding/metadata not assumed cleared. |
| Institutional logos and supplied OTF files | Public-use/redistribution rights not established. |
| Named supervisors, signatures and personal contact details | Public naming/title permission not established; generic acknowledgment used. |
| `node_modules`, `.git`, `.qa`, local tools and developer preview state | Not part of the source release archive. |

## Review and controls

The preparation used an allowlist copy rather than publishing the working directory. Gitleaks 8.30.1 was downloaded from its official release and its archive SHA-256 checked against the release checksums. A redacted directory scan found no leaks. A separate project scanner checks private-key/token patterns, device-secret commands, personal filesystem paths, disallowed file extensions and runtime loopback URLs. Scanner output contains findings/paths only, not secret values.

`npm audit` returned zero advisories after tested overrides of ExcelJS's installed `unzipper` dependency to 0.12.5 and `uuid` to 11.1.1. See [unzipper advisory](https://github.com/advisories/GHSA-2756-j7rr-9464) and [uuid advisory](https://github.com/advisories/GHSA-w5hq-g745-h8pq). ExcelJS's prebuilt browser bundle is upstream-vendored; the overrides do not rewrite that bundle. Its source uses UUID v4; the cited UUID advisory concerns buffered v3/v5/v6. Browser and Node workbook roundtrips pass. Deprecated transitive packages remain a maintenance concern even when the current advisory count is zero.

Browser state uses a dedicated IndexedDB database. No runtime backend, collector, analytics, remote font CDN, PRTG token or university connection is configured. HTML CSP limits resources to the origin (plus image blobs/data); Pages cannot enforce `frame-ancestors` through a meta tag. Hosting still receives ordinary web requests. User records are a demo, not authentication or enforced authorization.

CSV/XLSX imports are limited to 2 MB and 500 data rows, with schema/duplicate validation and rejection of spreadsheet formula objects. Reports are produced locally. Compressed documents may still consume browser memory; this is not an untrusted enterprise ingestion service. Only fictional data should be used.

New PDF text, metadata, links and attachments were reviewed separately. No private filesystem path, active script or embedded source attachment is intended for publication. Screenshots were captured from a clean test context using synthetic data. Fonts retain their redistribution notices. No project-code open-source license is granted without ownership approval.

## Evidence and residual limits

- Read [QA results](reports/QA.md) and [machine-readable review results](public/reports/security-results.json).
- Gitleaks and pattern scans do not prove semantic privacy or inspect every possible binary encoding.
- The subsequently observed one-commit history was also scanned with Gitleaks: zero findings. Recheck the remote before publishing.
- The initial snapshot failed a browser smoke check with source-path 404s. After owner approval, Pages was switched to Actions and the actual deployed site passed acceptance. Downloaded deployed assets and the remotely fetched source were reviewed separately; no leaks were found. Final release creation follows deployed acceptance.
- Network test claims remain historical/scoped. This review does not certify the laboratory for production.

## ملخص الاعتماد

الحزمة المقترحة تحتوي الموقع والمنصة العامة والوثائق الجديدة المنقحة والأدلة التاريخية المحدودة والبيانات التجريبية وأسماء معدّي المشروع فقط. استُبعدت ملفات Packet Tracer والأسرار والإعدادات الخام والمستندات المؤسسية الأصلية والشعارات والخطوط غير المثبتة الترخيص وأسماء المشرفين.

لم يجد Gitleaks أسراراً في النطاق المفحوص من الحزمة والسجل والأصول المنشورة، وأظهر تدقيق التبعيات صفر تنبيهات. هذه نتيجة محددة وليست ضماناً مطلقاً. بعد اعتماد المالك، رُفع التحديث مع حفظ السجل السابق، وضُبط Pages عبر Actions، وصُححت مشكلة 404، واجتاز الرابط الفعلي اختبارات المتصفح. تفاصيل التحقق والقيود في تقرير ما بعد النشر، وتُرفق نتائج المراجعة النهائية بالإصدار الرسمي.

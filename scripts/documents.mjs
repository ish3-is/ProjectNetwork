import fs from "node:fs";
import { slideVisual } from "./slide-visuals.mjs";
import {
  decisions,
  evidence,
  protocols,
  roadmap,
  slides,
  text,
} from "../site/content.ts";
import { capacity, total } from "../noc-platform/src/review.ts";
const dir = "public/docs";
fs.mkdirSync(dir, { recursive: true });
fs.mkdirSync("public/licenses", { recursive: true });
fs.mkdirSync("public/fonts", { recursive: true });
for (const [pack, name] of [
  ["@fontsource/noto-sans-arabic", "Noto-Sans-Arabic"],
  ["@fontsource-variable/inter", "Inter"],
])
  fs.copyFileSync(
    `node_modules/${pack}/LICENSE`,
    `public/licenses/${name}.txt`,
  );
for (const weight of [400, 600])
  fs.copyFileSync(
    `node_modules/@fontsource/noto-sans-arabic/files/noto-sans-arabic-arabic-${weight}-normal.woff2`,
    `public/fonts/arabic-${weight}.woff2`,
  );
fs.copyFileSync(
  "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  "public/fonts/inter.woff2",
);
const e = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const site = "https://ish3-is.github.io/ProjectNetwork/";
const para = (s, ar) => `<p>${e(text(s, ar))}</p>`;
const table = (heads, rows, ar) =>
  `<div class="table-wrap"><table><thead><tr>${heads.map((h) => `<th>${e(text(h, ar))}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td><bdi>${e(text(String(c), ar))}</bdi></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const section = (title, body, ar, id = "") =>
  `<section class="page" ${id ? `id="${id}"` : ""}><div class="mast">NEXUS <span>v1.0.0 · ${ar ? "نسخة عامة" : "Public release"}</span></div><h1>${e(text(title, ar))}</h1>${body}<footer>NEXUS · ${ar ? "مختبر تدريبي مستقل · لا اعتماد إنتاجي" : "Independent training laboratory · No production acceptance"}</footer></section>`;
function write(name, title, render, deck = false) {
  const body = [false, true]
    .map(
      (ar) =>
        `<main class="language ${ar ? "ar" : "en"}" lang="${ar ? "ar" : "en"}" dir="${ar ? "rtl" : "ltr"}">${render(ar)}</main>`,
    )
    .join("");
  fs.writeFileSync(
    `${dir}/${name}.html`,
    `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="NEXUS public engineering documentation"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'"><title>${e(title)} · NEXUS</title><link rel="icon" href="../n.svg"><link rel="stylesheet" href="document.css"><link rel="stylesheet" href="slides.css"></head><body ${deck ? 'class="deck"' : ""}><nav><a href="${site}">NEXUS</a><button id="language">English / العربية</button><button id="print">Print / حفظ PDF</button></nav>${body}<script src="document.js"></script></body></html>`,
  );
}
const exclusions = [
  [
    "Packet Tracer checkpoints (*.pkt)|نقاط حفظ Packet Tracer",
    "Embedded device/server secrets cannot be certified by text scanning.|لا يثبت الفحص النصي خلو إعدادات الأجهزة والخوادم المضمّنة من الأسرار.",
  ],
  [
    "Raw configurations, evidence/raw, local databases|الإعدادات الخام والأدلة الخاصة وقواعد البيانات المحلية",
    "Secrets and private operational material; never copied.|أسرار ومادة تشغيل خاصة؛ لم تُنسخ.",
  ],
  [
    "Original assignment scans and institutional reports|صور التكليف الأصلية والتقارير المؤسسية",
    "Public redistribution/branding permission not established.|لم يثبت إذن إعادة التوزيع والهوية للعامة.",
  ],
  [
    "Institutional logos, supplied OTF fonts|الشعارات المؤسسية وخطوط OTF المرفقة",
    "Rights not established. Independent NEXUS mark and licensed OFL fonts used.|لم تثبت الحقوق. استُخدمت علامة NEXUS المستقلة وخطوط OFL المرخصة.",
  ],
  [
    "Named supervisors, signatures, personal contacts|أسماء المشرفين والتوقيعات والاتصالات الشخصية",
    "Only supplied project contributors are named; acknowledgment is generic.|تُنشر أسماء معدّي المشروع المقدمة فقط، والشكر بصياغة عامة.",
  ],
  [
    "node_modules, local tools, screenshots of original applications|التبعيات والأدوات المحلية وصور التطبيقات الأصلية",
    "Reproducible dependencies; no personal machine state.|تبعيات قابلة لإعادة البناء دون حالة الجهاز الشخصي.",
  ],
];
write("engineering", "Engineering handbook", (ar) => {
  const t = (s) => text(s, ar);
  return (
    section(
      "NEXUS engineering handbook|دليل NEXUS الهندسي",
      para(
        "Multi-site network & security architecture. Prepared by Meshal Al-Jathmi and Mohammed Al-Asiri. This public portfolio describes a training laboratory, not the university production network.|معمارية الشبكات والأمن متعددة المواقع. إعداد مشعل الجذمي ومحمد العسيري. يصف هذا الملف العام مختبراً تدريبياً وليس شبكة الجامعة الإنتاجية.",
        ar,
      ) +
        `<div class="big">4 <small>${t("sites|مواقع")}</small> · 75 <small>${t("planned users|مستخدماً مخططاً")}</small></div>` +
        para(
          "The baseline has 25 devices; the functional public model adds FAR-R1-FW for 26. Nine client icons stand for the planned users. Thirteen VLAN subnets and per-department growth calculations are design facts, not observed telemetry.|الجرد الأساسي 25 جهازاً؛ يضيف النموذج الوظيفي العام FAR-R1-FW ليصبح 26. تمثل تسعة أجهزة عميلة المستخدمين المخططين. شبكات VLAN الثلاث عشرة وحسابات النمو لكل قسم حقائق تصميم وليست قراءات مرصودة.",
          ar,
        ) +
        `<p><a href="${site}noc/">${t("Open the browser-only NOC|افتح NOC داخل المتصفح")}</a></p><h2>${t("How to read verification|كيفية قراءة التحقق")}</h2>` +
        table(
          ["Label|الوسم", "Meaning|المعنى"],
          [
            [
              "VERIFIED",
              "Only the cited historical observation or calculation.|الملاحظة التاريخية أو الحسبة المذكورة فقط.",
            ],
            [
              "SIMULATED",
              "Browser-generated data, not network measurements.|بيانات مولّدة بالمتصفح وليست قياسات شبكة.",
            ],
            [
              "NOT TESTED",
              "Final-scope acceptance has not been established.|لم يثبت القبول للنطاق النهائي.",
            ],
            [
              "UNSUPPORTED",
              "A tested platform does not offer a requested capability.|المنصة المختبَرة لا تقدم الإمكانية المطلوبة.",
            ],
            [
              "LIVE",
              "Reserved for a real collector; never used for this demo.|محجوز لمجمّع فعلي؛ لا يُستخدم لهذه التجربة.",
            ],
          ],
          ar,
        ),
      ar,
    ) +
    section(
      "Architecture and responsibilities|المعمارية والمسؤوليات",
      `<div class="flow" dir="ltr">QRQ / MHL / MHY → FAR-R1<br>↓<br>FAR-R1-FW → FAR-EDGE → ISP-R1</div>` +
        para(
          "The hub routes and terminates branch VPNs. The separate firewall represents ZBF. The edge represents PAT and IPS. The split is operator-confirmed; a specific simulator fault is not evidenced as its cause. Its final IP/interface configuration needs sanitized recapture.|يوجه المقر حركة الفروع وينهي VPN. يمثل الجدار المنفصل ZBF، وتمثل الحافة PAT وIPS. أكد المشغّل الفصل، ولم يثبت عيب محدد بالمحاكي سبباً له. يلزم جمع منقح للعناوين والمنافذ النهائية.",
          ar,
        ) +
        table(
          ["Site|الموقع", "Block|النطاق", "OPS|العمليات", "FIN|المالية"],
          [
            ["FAR", "10.20.10.0/24", 18, 11],
            ["QRQ", "10.20.20.0/24", 14, 6],
            ["MHL", "10.20.30.0/24", 10, 5],
            ["MHY", "10.20.40.0/24", 7, 4],
          ],
          ar,
        ) +
        para(
          "Actual serial pairs: FAR S0/2/0 ↔ QRQ S0/0/0; FAR S0/2/1 ↔ MHL S0/0/0; FAR S0/3/0 ↔ MHY S0/1/0. Branch ends are DCE at 2,000,000; FAR ends are DTE. No recabling was performed for this release.|الأزواج الفعلية: FAR S0/2/0 ↔ QRQ S0/0/0، وFAR S0/2/1 ↔ MHL S0/0/0، وFAR S0/3/0 ↔ MHY S0/1/0. الفروع DCE بتوقيت 2,000,000 وFAR هو DTE. لم تُغير التوصيلات لهذا الإصدار.",
          ar,
        ),
      ar,
    ) +
    section(
      "IPv4 and VLSM|IPv4 وVLSM",
      table(
        [
          "Site/VLAN|الموقع/VLAN",
          "CIDR",
          "Gateway|البوابة",
          "Required¹|المطلوب¹",
          "Spare|الفائض",
        ],
        capacity.map((n) => [
          n.site + "/" + n.vlan,
          n.cidr,
          n.gateway,
          n.need,
          n.free,
        ]),
        ar,
      ) +
        para(
          "¹ At 25% growth, round up each department separately, then add one gateway. 75 users become 97. Usable = 2^(32 − prefix) − 2. MHL OPS and MHY FIN have zero spare addresses. This is arithmetic validation, not a network test.|¹ عند نمو 25٪ يُقرب كل قسم للأعلى ثم تُضاف بوابة واحدة. يصبح 75 مستخدماً 97. المتاح = 2^(32 − طول البادئة) − 2. لا فائض في عمليات المحالة ومالية محايل. هذا تحقق حسابي وليس اختبار شبكة.",
          ar,
        ) +
        para(
          `There are ${total("available")} planned access ports and ${total("required")} required after growth. Reserve: 10.20.50.0/24 for a fifth site. Final firewall transit addressing is not inferred from the historical /30.|توجد ${total("available")} منافذ وصول مخططة، والمطلوب بعد النمو ${total("required")}. الحجز: 10.20.50.0/24 لموقع خامس. لا تُستنتج عنونة عبور الجدار النهائية من /30 التاريخي.`,
          ar,
        ),
      ar,
    ) +
    section(
      "Controls and access intent|الضوابط وهدف الوصول",
      table(["Technology|التقنية", "Purpose|الغرض"], protocols, ar) +
        table(
          [
            "Source|المصدر",
            "Destination|الوجهة",
            "Service|الخدمة",
            "Intent|الهدف",
          ],
          [
            ["OPS / FIN", "SRV-NET", "DNS / DHCP", "ALLOW|سماح"],
            ["OPS / FIN", "SRV-PORTAL", "TCP 80 / 443", "ALLOW|سماح"],
            ["FIN", "SRV-FIN", "TCP 443", "ALLOW|سماح"],
            ["OPS", "SRV-EXT", "TCP 80 / 443", "ALLOW|سماح"],
            ["ADMIN-PC", "MGMT", "TCP 22", "ALLOW|سماح"],
            ["FIN", "SRV-EXT", "TCP 443", "DENY|منع"],
            [
              "Other / cross-site peers|نظراء آخرون أو مواقع مختلفة",
              "Client|عميل",
              "Any|أي خدمة",
              "DENY|منع",
            ],
          ],
          ar,
        ) +
        para(
          "The public evaluator describes intent. It does not prove interface ACL bindings or firewall sessions. All branch user traffic must be encrypted to headquarters while OSPF control traffic remains operable. Negative tests are required as well as positive tests.|يصف المقيّم العام الهدف ولا يثبت ربط ACL بالمنافذ أو جلسات الجدار. يجب تشفير جميع حركة المستخدمين من الفروع إلى المقر مع استمرار تحكم OSPF. اختبارات المنع مطلوبة إلى جانب السماح.",
          ar,
        ),
      ar,
      "requirements",
    ) +
    [decisions.slice(0, 3), decisions.slice(3)]
      .map((group, i) =>
        section(
          i
            ? "Engineering decisions: constraints|القرارات الهندسية: القيود"
            : "Engineering decisions: architecture|القرارات الهندسية: المعمارية",
          group
            .map(
              ([id, title, body, alt]) =>
                `<h2>${id} · ${e(t(title))}</h2>${para(body, ar)}${para(alt, ar)}`,
            )
            .join(""),
          ar,
        ),
      )
      .join("") +
    section(
      "DH compatibility and compliance|توافق DH والامتثال",
      para(
        "Diffie–Hellman contributes key-agreement material to IKE. This is a parameter and implementation comparison, not a cryptanalytic assessment.|يساهم Diffie–Hellman بمادة اتفاق المفاتيح في IKE. هذه مقارنة معلمات وتنفيذ وليست تقييماً تحليلياً للتشفير.",
        ar,
      ) +
        table(
          ["Property|الخاصية", "Group 5", "Group 14"],
          [
            ["MODP parameter|معلمة MODP", "1536-bit", "2048-bit"],
            [
              "Tested Packet Tracer 2911|Packet Tracer 2911 المختبَر",
              "Offered|متاح",
              "Not offered|غير متاح",
            ],
            [
              "Assignment|التكليف",
              "Does not meet requirement|لا يطابق المتطلب",
              "Minimum required|الحد الأدنى المطلوب",
            ],
            ["RFC 8247 (IKEv2)", "SHOULD NOT", "MUST"],
          ],
          ar,
        ) +
        para(
          "The actual pilot uses IKEv1. RFC 8247 is an IKEv2 interoperability reference and does not certify this lab. Simulation-only selection of Group 5 is not formal stakeholder acceptance and not security equivalence. No claim is made about all Cisco platforms. Use supported implementations and an approved profile in production.|تستخدم التجربة الفعلية IKEv1. مرجع RFC 8247 خاص بتوافق IKEv2 ولا يمنح المختبر اعتماداً. اختيار Group 5 للمحاكاة ليس قبولاً رسمياً ولا تكافؤاً أمنياً. لا يُعمم القيد على كل منصات Cisco. يستخدم الإنتاج تنفيذاً مدعوماً وملفاً معتمداً.",
          ar,
        ) +
        `<p><a href="https://www.rfc-editor.org/rfc/rfc8247.html#section-2.4">RFC 8247 §2.4</a></p>`,
      ar,
    ) +
    section(
      "Validation and remaining risks|التحقق والمخاطر المتبقية",
      evidence
        .map(
          ([name, state, scope, body, file]) =>
            `<h2>${name} · ${state}</h2><b>${e(t(scope))}</b>${para(body, ar)}${file ? `<a href="${site}evidence/${file}">${t("Public evidence|الدليل العام")}</a>` : ""}`,
        )
        .join("") +
        para(
          "Remaining risks: single hub and perimeter, unaccepted final transit addressing, incomplete all-user VPN coverage proof, capacity saturation and no real monitoring adapter. Software tests never count as network acceptance.|المخاطر المتبقية: مقر وحافة منفردان وعنونة عبور نهائية غير معتمدة ونقص إثبات شمول VPN لجميع المستخدمين وتشبع السعة وغياب المراقبة الفعلية. لا تُحسب اختبارات البرمجيات قبولاً للشبكة.",
          ar,
        ),
      ar,
    ) +
    section(
      "Operations and development roadmap|التشغيل وخارطة التطوير",
      `<ol>${["Open NOC and select a branch-offline scenario.|افتح NOC واختر سيناريو انقطاع فرع.", "Inspect topology, VPN state and affected devices.|افحص التوبولوجي وحالة VPN والأجهزة المتأثرة.", "Acknowledge or investigate an incident; add a demo note.|استلم الحادثة أو حقق فيها وأضف ملاحظة تجريبية.", "Restore normal operation; create a report.|استعد التشغيل الطبيعي وأنشئ تقريراً.", "Export XLSX / JSON, or print and save PDF. Reset from Settings.|صدّر XLSX أو JSON، أو اطبع واحفظ PDF. أعد الضبط من الإعدادات."].map((s) => `<li>${e(t(s))}</li>`).join("")}</ol>` +
        roadmap.map(([h, b]) => `<h2>${e(t(h))}</h2>${para(b, ar)}`).join(""),
      ar,
    )
  );
});
write(
  "presentation",
  "Project presentation",
  (ar) =>
    slides
      .map(([h, b], i) =>
        section(
          h,
          `<div class="slide-number">${i + 1} / ${slides.length}</div>${para(b, ar)}${slideVisual(i, ar)}`,
          ar,
        ),
      )
      .join(""),
  true,
);
write(
  "security-review",
  "Public release security review",
  (ar) =>
    section(
      "Public release security review|مراجعة أمن الإصدار العام",
      para(
        "Release boundary: only this isolated repository and its built public assets. Source originals are preserved. The owner approved public publication. Final deployed acceptance is recorded in the repository's POST-DEPLOYMENT report. A passing secret scan is not a guarantee.|حدود الإصدار: المستودع المعزول وأصوله العامة المبنية فقط. حُفظت الأصول. اعتمد المالك النشر العام. تُوثق نتائج الموقع المنشور في تقرير POST-DEPLOYMENT بالمستودع. اجتياز فحص الأسرار ليس ضماناً.",
        ar,
      ) +
        table(["Excluded|المستبعد", "Reason|السبب"], exclusions, ar) +
        para(
          "Published content: project source, synthetic lab inventory/private address ranges, two sanitized historical WAN/OSPF excerpts, editorial summaries, independent NEXUS branding, supplied contributor names, OFL font files and notices, new public documents and synthetic demo screenshots.|المحتوى العام: المصدر وجرد المختبر وعناوينه الخاصة ومقتطفا WAN وOSPF التاريخيان المنقحان وملخصات تحريرية وهوية NEXUS المستقلة وأسماء المعدّين المقدمة وخطوط OFL وتراخيصها ووثائق عامة جديدة وصور تجربة محاكاة.",
          ar,
        ),
      ar,
    ) +
    section(
      "Controls and residual limits|الضوابط والحدود المتبقية",
      para(
        "No runtime backend, telemetry upload, analytics or third-party font CDN. A self-only CSP is supplied in HTML; frame-ancestors cannot be enforced by a meta tag on GitHub Pages. Browser storage is local but is not encrypted user authentication. GitHub hosting still receives ordinary page requests. Do not enter real personal or secret data.|لا خلفية تشغيل أو رفع قراءات أو تحليلات أو CDN خطوط خارجية. توجد CSP تقيد المصادر بالأصل في HTML؛ ولا يمكن فرض frame-ancestors عبر وسم meta في Pages. تخزين المتصفح محلي لكنه ليس نظام دخول مشفراً. تتلقى استضافة GitHub طلبات الصفحات المعتادة. لا تُدخل بيانات شخصية أو أسراراً حقيقية.",
        ar,
      ) +
        para(
          "CSV/XLSX imports are restricted to 2 MB and 500 data rows, schema validation, duplicate checks and object/formula rejection. Parsing runs locally; unusually complex compressed documents can still consume memory. Use the supplied template only for synthetic records.|يُقيد استيراد CSV/XLSX بحجم 2 ميغابايت و500 صف بيانات، مع تحقق المخطط والتكرار ورفض الكائنات والصيغ. المعالجة محلية، وقد تستهلك المستندات المضغوطة المعقدة ذاكرة. استخدم القالب لسجلات وهمية فقط.",
          ar,
        ) +
        para(
          "Dependencies: ExcelJS transitive unzipper is pinned to 0.12.5 and uuid to 11.1.1 to address published advisories. Browser and Node workbook roundtrips are acceptance checks for this override. Re-run audit with each update.|التبعيات: ثُبت unzipper التابع لـ ExcelJS على 0.12.5 وuuid على 11.1.1 لمعالجة التنبيهات المنشورة. يُختبر تدوير المصنف بالمتصفح وNode للتحقق من التوافق. يُعاد التدقيق عند كل تحديث.",
          ar,
        ) +
        `<p><a href="https://github.com/advisories/GHSA-2756-j7rr-9464">unzipper advisory</a> · <a href="https://github.com/advisories/GHSA-w5hq-g745-h8pq">uuid advisory</a></p><p><a href="${site}reports/security-results.json">${text("Machine-readable review results|نتائج المراجعة المقروءة آلياً", ar)}</a></p>` +
        para(
          "No open-source license is assigned to project code pending ownership approval. Third-party package licenses remain in force. PDF metadata and screenshots are reviewed separately from text scanners.|لم يُمنح كود المشروع ترخيصاً مفتوحاً بانتظار اعتماد الملكية. تبقى تراخيص التبعيات سارية. تُراجع بيانات PDF الوصفية والصور مستقلة عن فاحص النصوص.",
          ar,
        ),
      ar,
    ),
);
write(
  "update-guide",
  "Build and update guide",
  (ar) =>
    section(
      "Build and update NEXUS|بناء NEXUS وتحديثه",
      para(
        "Use Node.js 24 and a fresh clone. Preserve the lockfile and run the commands below. The base path is /ProjectNetwork/ and NOC navigation uses URL fragments, so refresh needs no server rewrite.|استخدم Node.js 24 ونسخة مستودع جديدة. حافظ على ملف القفل ونفذ الأوامر أدناه. المسار الأساسي /ProjectNetwork/ وتنقل NOC يستخدم أجزاء URL، فلا يحتاج التحديث إعادة كتابة من الخادم.",
        ar,
      ) +
        `<pre dir="ltr">npm ci
npm run lint
npm run typecheck
npm test
npm run security
npm audit --audit-level=moderate
npm run build
npm run preview
# separate terminal:
npm run test:e2e</pre>` +
        para(
          "Edit site/content.ts and site/main.tsx for the portfolio; noc-platform/src for the public NOC. Regenerate public documents using npm run docs and npm run docs:pdf after preview is running. Review every PDF page, rerun tests, then regenerate RELEASE-MANIFEST.json.|عدّل site/content.ts وsite/main.tsx للملف الهندسي، وnoc-platform/src للمنصة العامة. أعد توليد الوثائق عبر npm run docs وnpm run docs:pdf بعد تشغيل المعاينة. راجع صفحات PDF وأعد الفحوص ثم أنشئ RELEASE-MANIFEST.json مجدداً.",
          ar,
        ),
      ar,
    ) +
    section(
      "Publication and rollback|النشر والتراجع",
      para(
        "Before any push: inspect the remote again, compare the approved manifest and check that existing files and branches are preserved. Do not force-push. Owner approval is required for the first release. After approval, push to main, enable Pages with GitHub Actions and wait for the verified build and deployment.|قبل أي رفع: افحص المستودع البعيد مجدداً وقارن القائمة المعتمدة وتحقق من الحفاظ على الملفات والفروع السابقة. لا تستخدم Force Push. يلزم اعتماد المالك للإصدار الأول. بعده يُرفع main وتُفعل Pages عبر Actions ويُنتظر نجاح التحقق والنشر.",
        ar,
      ) +
        para(
          "The workflow installs dependencies, checks formatting/types/tests, runs disclosure checks, npm audit and Gitleaks, builds, tests the production site in Chromium and deploys only main. Configure Pages to use GitHub Actions. Environment protection can require approval for later deployments.|يثبت المسار التبعيات ويفحص التنسيق والأنواع والاختبارات، ثم الإفصاح وnpm audit وGitleaks، ويبني ويفحص الموقع الإنتاجي في Chromium وينشر main فقط. اختر GitHub Actions مصدراً لـ Pages. يمكن حماية البيئة باعتماد للنشر اللاحق.",
          ar,
        ) +
        para(
          "After deployment, open the final HTTPS URL, test language/theme, NOC scenario and recovery, imports and exports, mobile navigation and console/network errors. Only then publish tag v1.0.0 and a release titled NEXUS v1.0.0 with RELEASE-NOTES.md and the approved archive/manifest. If a deploy fails, keep the prior site and use a normal revert commit.|بعد النشر، افتح رابط HTTPS النهائي واختبر اللغة والمظهر وسيناريو NOC والاستعادة والاستيراد والتصدير وتنقل الجوال وأخطاء المتصفح. بعد ذلك فقط انشر الوسم v1.0.0 وإصدار NEXUS v1.0.0 بملاحظاته والأرشيف والقائمة المعتمدة. عند فشل نشر، احتفظ بالموقع السابق واستخدم التراجع بالتزام عادي.",
          ar,
        ) +
        `<p><a href="https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages">GitHub Pages workflow documentation</a></p>`,
      ar,
    ),
);
fs.writeFileSync(
  `${dir}/document.js`,
  `let ar=new URLSearchParams(location.search).get('lang')!=='en';function apply(){document.documentElement.lang=ar?'ar':'en';document.documentElement.dir=ar?'rtl':'ltr';document.querySelectorAll('.language').forEach(el=>el.hidden=!(el.classList.contains(ar?'ar':'en')))}document.querySelector('#language').onclick=()=>{ar=!ar;apply()};document.querySelector('#print').onclick=()=>window.print();apply();`,
);
fs.writeFileSync(
  `${dir}/document.css`,
  `@font-face{font-family:Noto;src:url('../fonts/arabic-400.woff2')}@font-face{font-family:Noto;src:url('../fonts/arabic-600.woff2');font-weight:600}@font-face{font-family:Inter;src:url('../fonts/inter.woff2');font-weight:100 900}*{box-sizing:border-box}body{margin:0;background:#e8eef1;color:#142b39;font-family:Inter,Noto,sans-serif}nav{display:flex;gap:24px;padding:18px 25px;background:#0a1723;color:#fff;align-items:center;position:sticky;top:0;z-index:5}nav button{font:inherit;background:none;color:inherit;border:1px solid #85949e;padding:8px 14px;cursor:pointer}nav a{margin-inline-end:auto;color:inherit;text-decoration:none;font-weight:600;letter-spacing:2px}.page{position:relative;max-width:900px;min-height:900px;background:white;margin:25px auto;padding:50px 60px 75px;break-after:page}.page:last-child{break-after:auto}.mast{display:flex;justify-content:space-between;gap:20px;font-size:13px;font-weight:600;color:#00776c;margin-bottom:35px;direction:ltr}.mast span{font-size:10px;font-weight:400}h1{font-size:32px;line-height:1.5;margin:0 0 26px;font-weight:600}h2{font-size:17px;line-height:1.7;margin:24px 0 10px}p,li{font-size:13px;line-height:1.95;margin:12px 0;color:#364d5a}li{margin:14px 0}a{color:#006e65;text-underline-offset:3px;font-size:12px}table{width:100%;border-collapse:collapse;text-align:start;font-size:11px;line-height:1.8;margin:20px 0}th,td{padding:10px;border-bottom:1px solid #d8e1e5;text-align:start}th{font-weight:600;background:#eaf1f3}tr{break-inside:avoid}thead{display:table-header-group}bdi{unicode-bidi:isolate}footer{position:absolute;bottom:28px;inset-inline:60px;font-size:9px;color:#54707b}.big{font-size:48px;margin:35px 0;color:#00776c}.big small{font-size:18px}.flow{background:#0d2232;color:#e6f4f3;text-align:center;padding:26px;font-size:22px;line-height:2;margin:25px 0}.deck .page{min-height:560px}.deck h1{font-size:42px;max-width:90%}.deck p{font-size:23px;line-height:1.9}.slide-number{color:#00776c;font-size:13px;margin-bottom:25px}pre{background:#edf2f4;padding:22px;font-size:12px;line-height:1.8;overflow:auto}.table-wrap{overflow:auto}[hidden]{display:none!important}@media(max-width:650px){.page{margin:15px 12px;padding:30px 22px 65px;min-height:0}h1{font-size:26px}footer{inset-inline:22px;font-size:8px}.mast{font-size:11px;flex-wrap:wrap}.big{font-size:36px}.deck h1{font-size:29px}.deck p{font-size:18px}.deck .page{min-height:520px}.flow{font-size:16px}.table-wrap{max-width:100%}table{min-width:550px}nav{gap:10px;font-size:12px}nav button{padding:10px}}@page{size:A4;margin:0}@page slides{size:297mm 210mm;margin:0}@media print{nav{display:none}body{background:white}.page{width:210mm;height:297mm;max-width:none;min-height:0;margin:0;padding:15mm 16mm 20mm;overflow:visible}h1{font-size:26px;margin-bottom:18px}.mast{margin-bottom:22px}h2{font-size:15px;margin-top:17px}p,li{font-size:11.5px;line-height:1.85;margin:10px 0}table{font-size:9px;margin:14px 0}th,td{padding:7px}.flow{font-size:19px;padding:20px}.big{font-size:40px}.deck .page{page:slides;width:297mm;height:210mm;min-height:0;padding:20mm 23mm}.deck h1{font-size:38px;margin-top:25px}.deck p{font-size:24px;line-height:1.9}.deck .flow{font-size:20px;padding:14px}.table-wrap{overflow:visible}footer{inset-inline:16mm;bottom:10mm}}
`,
);
console.log(
  "Generated public bilingual handbook, presentation, security review and update guide; OFL fonts/notices copied.",
);

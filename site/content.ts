export const text = (value: string, ar: boolean) =>
  value.split("|")[ar ? 1 : 0] || value;
export const siteNames = [
  "Al-Fara’a headquarters|مقر الفرعاء",
  "Quraiqir branch|فرع قرقر",
  "Al-Mahalah branch|فرع المحالة",
  "Muhayil branch|فرع محايل عسير",
];
export const decisions = [
  [
    "ADR-001",
    "Two independent environments|بيئتان مستقلتان",
    "Packet Tracer is the enterprise laboratory. GNS3 is a separate, two-VPCS connectivity proof. Licensed Cisco images were unavailable; no integration is claimed.|Packet Tracer هو مختبر المؤسسة، وGNS3 تجربة اتصال مستقلة بين عقدتي VPCS. لم تتوفر صور Cisco مرخصة، ولا يُدّعى تكامل البيئتين.",
    "Alternative: licensed hardware or an approved virtualization platform, after capability checks.|البديل: عتاد مرخص أو منصة افتراضية معتمدة بعد فحص الإمكانات.",
  ],
  [
    "ADR-006",
    "One default-route origin|مصدر واحد للمسار الافتراضي",
    "FAR-EDGE originates the OSPF default. ISP-R1 does not run OSPF. Historical FULL adjacency and external defaults were archived; the firewall split requires fresh route evidence.|يعلن FAR-EDGE المسار الافتراضي في OSPF، ولا يعمل ISP-R1 ضمنه. أُرشفت حالات FULL والمسارات الخارجية تاريخياً، ويلزم دليل جديد بعد فصل الجدار.",
    "Alternative: multiple exits with explicit preference and failure tests when redundancy is introduced.|البديل: مخارج متعددة بأولوية واضحة واختبارات فشل عند إضافة التكرار.",
  ],
  [
    "ADR-011",
    "Traffic coverage is a separate gate|شمول المرور شرط مستقل",
    "The assignment requires all branch user traffic to be encrypted to headquarters while OSPF remains operable. A named-host pilot does not prove full coverage.|يشترط التكليف تشفير جميع حركة مستخدمي الفروع إلى المقر مع استمرار OSPF. نجاح تجربة لمضيفين محددين لا يثبت الشمول.",
    "Acceptance: test every user subnet, both directions and matching encrypt/decrypt counters. Keep ACL permissions separate from VPN selection.|القبول: اختبار كل شبكة مستخدمين والاتجاهين وعدادات التشفير وفكه المتطابقة. تُراجع صلاحيات ACL مستقلة عن اختيار حركة VPN.",
  ],
  [
    "ADR-012",
    "DH compatibility deviation|اختلاف توافق DH",
    "The tested Packet Tracer 2911 offered groups 1, 2 and 5. Group 5 was selected for a simulation pilot; the original Group 14+ requirement remains unmet. Formal stakeholder approval is not evidenced.|عرض 2911 المختبَر في Packet Tracer المجموعات 1 و2 و5. اختيرت المجموعة 5 لتجربة محاكاة، ويبقى شرط المجموعة 14 فأعلى غير متحقق. لا يوجد دليل اعتماد رسمي من صاحب المتطلب.",
    "Use a supported, licensed platform and an approved cryptographic profile for production. This is not a claim about all Cisco devices.|للإنتاج: منصة مدعومة ومرخصة وملف تشفير معتمد. لا يُعمم هذا القيد على أجهزة Cisco كلها.",
  ],
  [
    "PUB-001",
    "Separate firewall responsibility|فصل مسؤولية الجدار",
    "FAR-R1 routes and terminates branch tunnels; FAR-R1-FW represents ZBF; FAR-EDGE represents PAT and IPS. This functional split is operator-confirmed. A specific simulator defect has not been proven as its cause.|يتولى FAR-R1 التوجيه وأنفاق الفروع، ويمثل FAR-R1-FW جدار ZBF، ويمثل FAR-EDGE وظائف PAT وIPS. أكد المشغّل هذا الفصل الوظيفي، ولم يثبت عيب محدد في المحاكي سبباً له.",
    "Benefits: clearer policy boundaries and troubleshooting. Costs: an extra device, transit networks and failure point. The assignment places perimeter functions on FAR-EDGE; approval and final interface/IP evidence remain pending.|الفوائد: حدود سياسات وتشخيص أوضح. الكلفة: جهاز وشبكات عبور ونقطة فشل إضافية. يضع التكليف وظائف الحافة على FAR-EDGE؛ يلزم الاعتماد ودليل العناوين والمنافذ النهائية.",
  ],
  [
    "PUB-002",
    "A browser-only public demo|تجربة عامة داخل المتصفح",
    "The public fork reuses the simulation and policy models. IndexedDB stores demo state in its own database. No backend, collectors, accounts, credentials or university connections are configured.|تعيد النسخة العامة استخدام نموذجي المحاكاة والسياسة. تحفظ IndexedDB الحالة في قاعدة خاصة بالتجربة. لا توجد خلفية خادم أو مجمّعات أو حسابات دخول أو اتصالات بالجامعة.",
    "PDF uses the browser print dialog; XLSX and JSON are local downloads. Real PRTG monitoring needs a protected backend and remains future work.|يستخدم PDF نافذة طباعة المتصفح، وتُنزّل ملفات XLSX وJSON محلياً. تتطلب مراقبة PRTG الفعلية خلفية محمية، وهي عمل مستقبلي.",
  ],
];
export const evidence = [
  [
    "WAN",
    "VERIFIED",
    "Historical laboratory|مختبر تاريخي",
    "Five direct routed links: 5/5 replies each. Two Ethernet links reached 5/5 on repeat. This does not validate the later firewall paths.|خمسة روابط موجهة مباشرة: 5/5 ردود لكل رابط. وصل رابطا Ethernet إلى 5/5 عند التكرار. لا يشمل ذلك المسارات اللاحقة للجدار.",
    "stage01-direct-pings-2026-12-16.txt",
  ],
  [
    "OSPF",
    "VERIFIED",
    "Historical laboratory|مختبر تاريخي",
    "Four FULL neighbors at the earlier hub and four external default routes in archived excerpts. Archive time is known; original collection time was not recorded.|أربعة جيران FULL بالمقر السابق وأربعة مسارات افتراضية خارجية في المقتطفات. وقت الأرشفة معروف، ولم يُسجل وقت الجمع الأصلي.",
    "stage03-ospf-cli-excerpts-2026-12-16.md",
  ],
  [
    "VLAN / SSH",
    "NOT TESTED",
    "Final model acceptance|قبول النموذج النهائي",
    "Historical configuration outputs and operator summaries exist. Final management retests and DTP-Off confirmations lack complete raw per-interface CLI. Do not elevate these to final acceptance.|توجد مخرجات إعداد تاريخية وملخصات مشغّل. إعادة اختبارات الإدارة وتأكيدات DTP-Off تفتقر إلى مخرجات خام كاملة لكل منفذ. لا تُرفع إلى قبول نهائي.",
    "stage02-validation-summary.json",
  ],
  [
    "IPsec / ZBF / IPS",
    "NOT TESTED",
    "Final end-to-end scope|النطاق النهائي من طرف إلى طرف",
    "Pilot summaries and checkpoint names do not prove all-user encryption, final firewall enforcement or a matched IPS prevention/log pair.|لا تثبت ملخصات التجارب وأسماء نقاط الحفظ تشفير جميع المستخدمين أو تطبيق الجدار النهائي أو تطابق منع IPS مع السجل.",
    "stage07-qrq-pilot-operator-summary-2026-12-17.json",
  ],
  [
    "NEXUS NOC",
    "SIMULATED",
    "Software demonstration|استعراض برمجي",
    "Faults, telemetry, incidents and recovery are generated by the browser model. Software test results are separate from network-device verification.|يُولّد نموذج المتصفح الأعطال والقراءات والحوادث والاستعادة. نتائج الاختبارات البرمجية مستقلة عن التحقق من أجهزة الشبكة.",
    "",
  ],
];
export const protocols = [
  [
    "802.1Q · VLAN",
    "Segment OPS, FIN, SRV and MGMT; isolate unused ports.|تقسيم العمليات والمالية والخوادم والإدارة وعزل المنافذ غير المستخدمة.",
  ],
  [
    "OSPFv2",
    "Exchange routes between sites, with one default origin.|تبادل مسارات المواقع مع مصدر واحد للمسار الافتراضي.",
  ],
  [
    "IPsec · IKE",
    "Protect branch user traffic to headquarters; acceptance remains scoped.|حماية حركة مستخدمي الفروع إلى المقر؛ القبول مرتبط بنطاق الدليل.",
  ],
  [
    "ACL · ZBF · IPS",
    "Explicit service permissions, stateful boundaries and intrusion prevention roles.|صلاحيات خدمات صريحة وحدود حماية ذات حالة وأدوار منع التسلل.",
  ],
  [
    "DHCP · DNS · HTTPS",
    "Central address assignment, name resolution and application access.|توزيع مركزي للعناوين وحل الأسماء والوصول للتطبيقات.",
  ],
  [
    "SSH · NTP · Syslog",
    "Restricted administration, synchronized time and centralized logs.|إدارة مقيدة وتوقيت متزامن وسجلات مركزية.",
  ],
];
export const roadmap = [
  [
    "Evidence closure|إغلاق فجوات الإثبات",
    "Recapture the final model: interfaces, routes, bidirectional user traffic, positive and negative service tests.|إعادة جمع أدلة النموذج النهائي: المنافذ والمسارات وحركة المستخدمين بالاتجاهين واختبارات السماح والمنع للخدمات.",
  ],
  [
    "Supported security platform|منصة أمن مدعومة",
    "Validate a licensed platform against the assignment, approved cryptographic policy and firewall responsibilities.|التحقق من منصة مرخصة وفق التكليف وسياسة التشفير المعتمدة ومسؤوليات الجدار.",
  ],
  [
    "Capacity and resilience|السعة والاستمرارية",
    "Add subnet headroom, redundant paths and a fifth-branch acceptance plan. Test failure and rollback.|إضافة هامش سعة ومسارات احتياطية وخطة قبول للفرع الخامس واختبار الفشل والتراجع.",
  ],
  [
    "PRTG integration|التكامل مع PRTG",
    "Devices → protected collector → authenticated backend → NEXUS adapter. Keep monitoring credentials server-side; define retention, authorization and audit trails.|الأجهزة ← مجمّع محمي ← خلفية موثقة ← موصل NEXUS. تبقى بيانات اعتماد المراقبة بالخادم مع تحديد الاحتفاظ والصلاحيات وسجل التدقيق.",
  ],
];
export const slides = [
  [
    "NEXUS",
    "Multi-site network & security architecture. A training laboratory, an evidence-led portfolio and a simulated operations center.|معمارية الشبكات والأمن متعددة المواقع. مختبر تدريبي وملف هندسي مرتبط بالأدلة ومركز عمليات محاكاة.",
  ],
  [
    "Four sites. One design.|أربعة مواقع وتصميم واحد.",
    "FAR is the hub. QRQ, MHL and MHY are branches. 75 planned users grow to 97 when each department is rounded up independently at 25%.|الفرعاء هي المقر، وقرقر والمحالة ومحايل فروع. ينمو 75 مستخدماً مخططاً إلى 97 بعد تقريب نمو 25٪ لكل قسم مستقلاً.",
  ],
  [
    "Addressing & capacity|العنونة والسعة",
    "13 VLAN subnets. 10.20.50.0/24 is reserved for a fifth site. MHL OPS and MHY FIN have no spare usable address after planned growth and gateway allocation.|13 شبكة VLAN. النطاق 10.20.50.0/24 محجوز لموقع خامس. لا يتبقى عنوان متاح في عمليات المحالة ومالية محايل بعد النمو وحجز البوابة.",
  ],
  [
    "The perimeter path|مسار الحافة",
    "FAR-R1 → FAR-R1-FW → FAR-EDGE → ISP-R1. Routing and VPN, then ZBF, then PAT/IPS. Functional order is documented; final transit addressing needs evidence.|FAR-R1 → FAR-R1-FW → FAR-EDGE → ISP-R1. التوجيه وVPN ثم ZBF ثم PAT وIPS. ترتيب الأدوار موثق، وعنونة العبور النهائية تحتاج دليلاً.",
  ],
  [
    "Layered controls|ضوابط متعددة الطبقات",
    "Access-port protection, VLAN segmentation, service ACLs, branch encryption, firewall zones and administrative restrictions work at different boundaries.|حماية منافذ الوصول وتقسيم VLAN وقوائم الخدمات وتشفير الفروع ومناطق الجدار وقيود الإدارة تعمل عند حدود مختلفة.",
  ],
  [
    "Permissions are explicit|صلاحيات صريحة",
    "FIN reaches finance HTTPS. OPS reaches external HTTP/HTTPS. ADMIN-PC is the management origin. The policy evaluator is a design model, not a live packet test.|تصل المالية إلى HTTPS المالي، والعمليات إلى HTTP/HTTPS الخارجي، وADMIN-PC مصدر الإدارة. مقيّم السياسة نموذج تصميم وليس اختبار حزم فعلياً.",
  ],
  [
    "Compatibility ≠ acceptance|التوافق لا يثبت القبول",
    "The tested simulator offered DH Group 5, while the assignment requires Group 14+. A working simulation pilot does not close that requirement.|عرض المحاكي المختبَر DH Group 5 بينما يطلب التكليف Group 14 فأعلى. نجاح تجربة المحاكاة لا يغلق هذا المتطلب.",
  ],
  [
    "Evidence has boundaries|للأدلة حدود",
    "Historical WAN and OSPF evidence is retained. Operator reports are labeled. The final firewall topology requires renewed end-to-end acceptance.|تُحفظ أدلة WAN وOSPF التاريخية وتُوسم تقارير المشغّل بوضوح. تتطلب توبولوجي الجدار النهائية قبولاً جديداً من طرف إلى طرف.",
  ],
  [
    "Operate the model|جرّب نموذج التشغيل",
    "Open NOC, choose a branch outage, inspect affected devices and incidents, restore normal operation, then generate a report.|افتح NOC واختر انقطاع فرع، وافحص الأجهزة والحوادث المتأثرة، واستعد التشغيل الطبيعي ثم أنشئ تقريراً.",
  ],
  [
    "Public by design|مصمم للنشر العام",
    "No Packet Tracer binaries, raw configurations, secrets, internal assignment scans or institutional logos. Demo storage remains in the visitor’s browser.|لا ملفات Packet Tracer أو إعدادات خام أو أسرار أو صور تكليف داخلية أو شعارات مؤسسية. تبقى بيانات التجربة في متصفح الزائر.",
  ],
  [
    "Next engineering gates|الخطوات الهندسية التالية",
    "Close evidence gaps, resolve deviations, add capacity and redundancy, then build a protected PRTG adapter. Production readiness is not claimed.|إغلاق فجوات الأدلة وحسم الاختلافات وإضافة السعة والتكرار ثم بناء موصل PRTG محمي. لا يُدّعى الجاهزية للإنتاج.",
  ],
  [
    "The project team|فريق المشروع",
    "Meshal Al-Jathmi · Mohammed Al-Asiri. Thank you to the training and infrastructure teams for their guidance. This independent portfolio implies no institutional endorsement.|مشعل الجذمي · محمد العسيري. الشكر لفرق التدريب والبنية التقنية على التوجيه. لا يعني هذا الملف المستقل اعتماداً مؤسسياً.",
  ],
];

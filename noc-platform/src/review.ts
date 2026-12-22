import { inv, base, sites } from "./model.ts";
import planning from "./planning.json" with { type: "json" };

export const status = [
  "Verified|متحقق",
  "Partially Verified|متحقق جزئياً",
  "Not Verified|غير متحقق",
  "Planned|مخطط",
  "Documented Deviation|اختلاف موثّق",
];
export const sources: Record<string, [string, string?]> = {
  WAN: ["PT · CLI · 16 Dec · WAN", "stage01-direct-pings-2026-12-16.txt"],
  VLAN: [
    "PT · Operator summary · VLAN|Packet Tracer · ملخص المشغّل · VLAN",
    "stage02-validation-summary.json",
  ],
  OSPF: ["PT · CLI · 16 Dec · OSPF", "stage03-ospf-cli-excerpts-2026-12-16.md"],
  SRV: [
    "PT · Preparation only|Packet Tracer · إعداد الخدمات فقط",
    "stage04-operator-summary.json",
  ],
  SSH: [
    "PT · Operator summary · SSH|Packet Tracer · ملخص المشغّل · SSH",
    "stage05-revalidation-operator-summary-2026-12-17.json",
  ],
  VPN: [
    "PT · QRQ pilot summary|Packet Tracer · ملخص تجربة قريقر",
    "stage07-qrq-pilot-operator-summary-2026-12-17.json",
  ],
  DES: ["inventory/sites.yaml · networks.yaml · switch-ports.yaml"],
  MAP: ["inventory/connections.yaml · interfaces.yaml"],
  ACL: ["configs/stage06/ready · reports/stage06-acl-static-validation.md"],
  L2: ["configs/staged/*/08-layer2-security.candidate.txt"],
  SEC: ["reports/stage05-stage06-readiness.md"],
  IKE: ["ADR-011 / ADR-012 · reports/stage07-ipsec-static-validation.md"],
  KIT: ["reports/hardware-inventory.md · tests/definitions.json"],
  FW: [
    "Final model confirmed by operator · approval pending|تأكيد المشغّل للنموذج النهائي · الاعتماد معلق",
  ],
};
const hubs = sites.map((s) => s + "-R1"),
  sw = base.filter((d) => d.type === "Switch").map((d) => d.name),
  web = ["SRV-NET", "SRV-PORTAL", "SRV-FIN"],
  edge = ["FAR-R1-FW", "FAR-EDGE"],
  network = [...hubs, ...edge, ...sw];
export type Entry = {
  id: string;
  page: number;
  title: string;
  goal: string;
  tech: string;
  devices: string[];
  state: number;
  refs: string[];
  finding: string;
  related: string;
};
const entry = (
  n: number,
  title: string,
  goal: string,
  tech: string,
  devices: string[],
  state: number,
  refs: string,
  finding: string,
  related = "",
): Entry => ({
  id: n < 0 ? "م-0" + -n : "T" + String(n).padStart(2, "0"),
  page: n < 0 ? 2 : n < 7 ? 4 : 5,
  title,
  goal,
  tech,
  devices,
  state,
  refs: refs.split(" "),
  finding,
  related,
});
export const localId = (id: string) =>
  id.includes("م-") ? id.replace("م-", "M-") + "|" + id : id;
export const trace = [
  entry(
    -1,
    "Connectivity and routing|الاتصال والتوجيه",
    "Central addressing and automatic distribution of new branch networks.|عنونة مركزية وتبادل تلقائي للمسارات يشمل أي شبكة فرع جديدة.",
    "DHCP relay · 802.1Q · OSPFv2",
    [...hubs, "FAR-EDGE", "SRV-NET"],
    1,
    "WAN OSPF SRV",
    "FULL and defaults archived. Need branch leases and new route propagation.|وُثّق التجاور والمسار الافتراضي. يلزم تأجير العناوين ونشر شبكة جديدة.",
  ),
  entry(
    -2,
    "HQ services|خدمات المقر",
    "Portal by name for everyone. Finance HTTPS only for FIN at all sites.|البوابة بالاسم للجميع والنظام المالي عبر HTTPS للمالية وحدها في المواقع الأربعة.",
    "DNS · HTTP · HTTPS · ACL",
    web,
    2,
    "SRV ACL",
    "Prepared records only. Need name resolution and positive and negative web tests.|السجلات مجهّزة فقط. يلزم إثبات حل الأسماء والسماح والمنع عبر الويب.",
  ),
  entry(
    -3,
    "Isolation|العزل",
    "Only local department peers may communicate directly. Apply approved services.|الاتصال المباشر داخل القسم والموقع نفسيهما فقط، والخدمات حسب المصفوفة.",
    "VLAN · Trunk · ACL",
    [...hubs, ...sw],
    1,
    "VLAN ACL",
    "Segmentation documented. No final ACL bindings or peer traffic tests.|التقسيم موثق. ينقص إثبات ربط القوائم واختبار التواصل بين الأجهزة.",
  ),
  entry(
    -4,
    "Administration and monitoring|الإدارة والمراقبة",
    "Encrypted credentials, SSH only from ADMIN-PC, centrally timed device logs.|حماية بيانات الاعتماد وإدارة مشفرة من محطة المسؤول فقط مع سجلات مركزية متزامنة.",
    "SSH v2 · RSA 2048 · NTP · Syslog",
    ["ADMIN-PC", "SRV-NET", ...network],
    1,
    "SSH SEC",
    "11 SSH successes reported. Missing full VTY audit, time sync and log receipt.|أبلغ المشغّل عن نجاح SSH على 11 جهازاً. ينقص تدقيق الإدارة والتزامن واستلام السجلات.",
  ),
  entry(
    -5,
    "Site encryption|التشفير بين المواقع",
    "Encrypt all branch network traffic to HQ and authenticate routing updates.|تشفير حركة شبكات كل فرع على رابط المقر وتوثيق رسائل التوجيه.",
    "IPsec · IKE · ESP · OSPF MD5",
    hubs,
    4,
    "OSPF VPN IKE",
    "DH5 and host selectors differ from DH14+ and branch-to-any. No three-tunnel proof.|المجموعة 5 ومحددات المضيف تخالف شرط 14 فأعلى وشمول الوجهات. ينقص إثبات الأنفاق الثلاثة.",
  ),
  entry(
    -6,
    "Access-layer security|أمن طبقة الوصول",
    "One registered client, unused ports shut, rogue offers dropped and switch attachment disabled.|جهاز مسجل واحد، تعطيل المنافذ الخالية، منع العروض المزيفة وإيقاف منفذ المحول الدخيل.",
    "Sticky MAC · DHCP Snooping · BPDU Guard",
    sw,
    1,
    "VLAN L2",
    "Parking documented. No archived violation, drop or err-disable output.|العزل في 999 موثق. لا توجد مخرجات مؤرشفة للمخالفة والإسقاط وتعطيل المنفذ.",
  ),
  entry(
    -7,
    "Internet and protection|الإنترنت والحماية",
    "OPS alone may reach the external site. Block unsolicited inbound, detect, stop and log intrusions.|الموقع الخارجي للعمليات وحدها. منع الاتصالات الواردة وكشف التسلل ومنعه وتسجيله.",
    "PAT · ZPF · IOS IPS · Syslog",
    [...edge, "SRV-NET", "SRV-EXT"],
    4,
    "FW ACL",
    "ZPF moved off FAR-EDGE. Need approval plus PAT, inspection and IPS logs.|نُقل الجدار عن الحافة. يلزم الاعتماد وإثبات الترجمة والفحص وسجلات المنع.",
  ),
  entry(
    1,
    "Capacity calculations|حساب السعة",
    "Calculate growth, gateway demand, smallest fitting prefix and access ports.|احسب النمو والبوابة وأصغر قناع كافٍ ومنافذ الوصول لكل قسم.",
    "VLSM · 25%",
    sw,
    0,
    "DES",
    "Design arithmetic only. 75 to 97 employees, 101 of 144 ports.|تحقق حسابي للتصميم فقط. من 75 إلى 97 موظفاً و101 من 144 منفذاً.",
    "01,03,06",
  ),
  entry(
    2,
    "Address plan|خطة العناوين",
    "Largest-first VLSM, masks, gateways, leases, statics, reserves and /30 links.|العنونة بالأكبر أولاً مع الأقنعة والبوابات والنطاقات والثوابت والاحتياط وروابط /30.",
    "IPv4 · VLSM · DHCP",
    [...hubs, ...edge],
    1,
    "DES MAP",
    "13 VLANs documented. Final firewall transit addressing is missing.|وُثّقت 13 شبكة. ينقص توثيق عنونة وصلات الجدار النهائية.",
    "01,03,07",
  ),
  entry(
    3,
    "Network diagrams|مخطط الشبكة",
    "Physical and logical diagrams, names, ports, cables, VLANs, IPs and tunnels.|مخططان مادي ومنطقي بالأسماء والمنافذ والكوابل والشبكات والعناوين ومسارات الأنفاق.",
    "WAN · VLAN · IPsec",
    network,
    1,
    "MAP FW",
    "Earlier map predates the firewall. Final port map needed.|المخطط المبكر يسبق الجدار. يلزم مخطط نهائي للمنافذ.",
    "01,03,05,07",
  ),
  entry(
    4,
    "Access rules|قواعد الوصول",
    "Translate each source, target, protocol and port into a decision, ACL location and direction.|حدد المصدر والوجهة والبروتوكول والمنفذ والقرار ومكان واتجاه تطبيق القائمة.",
    "Extended ACL · VTY",
    hubs,
    1,
    "ACL",
    "Eight inbound user ACLs prepared. ADMIN DHCP intent differs from the static station design.|ثماني قوائم واردة للمستخدمين. عمومية DHCP تختلف عن إعداد محطة الإدارة الثابت.",
    "01,02,03,04,07",
  ),
  entry(
    5,
    "Security plan|خطة الأمن والتشفير",
    "Specify VPN selectors, routing authentication, admin, access ports, firewall and IPS.|حدد معاملات الأنفاق والحركة والتوجيه الموثق والإدارة والمنافذ والجدار والمنع.",
    "IKE · MD5 · SSH · ZPF · IPS",
    network,
    4,
    "IKE L2 FW",
    "Crypto scope, DH group and firewall placement need reconciliation.|تلزم تسوية نطاق التشفير والمجموعة وموضع الجدار.",
    "04,05,06,07",
  ),
  entry(
    6,
    "Equipment and test plan|التجهيزات والاختبار",
    "List models, counts, cables and trainer needs. Specify method and expected result for all seven requirements.|حدد الكميات والطرازات والتوصيلات واحتياجات المدرب وطريقة ونتيجة اختبار لكل متطلب.",
    "BOM · Acceptance",
    network,
    1,
    "KIT MAP",
    "Baseline list and test definitions exist. Reconcile final hardware and trainer needs.|تتوفر قائمة أولية وتعريفات الاختبار. يلزم تحديث العتاد واحتياجات المدرب.",
    "01–07",
  ),
  entry(
    7,
    "Secure setup|التهيئة والإدارة الآمنة",
    "Names, local login, protected credentials, banner, SSH v2 only, NTP and Syslog per device.|الأسماء والدخول المحلي وحماية بيانات الاعتماد والتحذير والإدارة المشفرة وضبط الوقت والسجلات.",
    "SSH v2 · NTP · Syslog",
    network,
    1,
    "SSH SEC",
    "Need sanitized per-device checks including the final firewall.|يلزم فحص منقح لكل جهاز يشمل الجدار النهائي.",
    "04",
  ),
  entry(
    8,
    "Access layer|طبقة الوصول",
    "VLANs, trunks, port security, PortFast, BPDU Guard, snooping and shutdown.|الشبكات والجذوع وأمن المنافذ والتشغيل الفوري وحماية BPDU وفحص DHCP والإغلاق.",
    "802.1Q · DTP · L2",
    sw,
    1,
    "VLAN L2",
    "Trunks summarized. Need final port-security, snooping and BPDU outputs.|الجذوع موثقة بملخص. يلزم إثبات إجراءات حماية المنافذ والفحص وBPDU.",
    "03,06",
  ),
  entry(
    9,
    "Routing|التوجيه",
    "Subinterfaces, authenticated FULL neighbors, all routes and edge default.|واجهات فرعية وتجاور كامل موثق وكامل المسارات والافتراضي من الحافة.",
    "ROAS · OSPFv2 · MD5",
    [...hubs, "FAR-EDGE"],
    1,
    "OSPF VLAN",
    "Earlier default and peers proven. Missing final user routes and passive interfaces.|ثبت الافتراضي والجوار سابقاً. تنقص مسارات المستخدمين النهائية والواجهات الخاملة.",
    "01,05",
  ),
  entry(
    10,
    "Services|الخدمات",
    "Central pools, relays, DNS and web servers. Each branch leases an IP and opens the portal by name.|نطاقات مركزية وترحيل وأسماء وخوادم ويب مع تأجير وفتح البوابة بالاسم من كل فرع.",
    "DHCP · DNS · HTTP/S",
    web,
    1,
    "SRV",
    "Eight pools and relays reported. Need leases, name tests and default pool check.|أُبلغ عن ثمانية نطاقات وترحيلات. يلزم فحص التأجير والاسم والنطاق الافتراضي.",
    "01,02",
  ),
  entry(
    11,
    "Site tunnels|التشفير بين المواقع",
    "Verify three SAs in QM_IDLE and growing encapsulation and decapsulation counters.|تحقق من حالة QM_IDLE للأنفاق الثلاثة وزيادة عدادات التغليف وفك التغليف.",
    "IKE · IPsec",
    hubs,
    4,
    "VPN IKE",
    "QRQ management pilot summary only. Bidirectional user counters missing.|ملخص تجربة إدارة قريقر فقط. تنقص عدادات المستخدمين بالاتجاهين.",
    "05",
  ),
  entry(
    12,
    "Isolation and perimeter|العزل والحافة",
    "Enforce ACL, PAT, firewall and IPS. Verify matrix outcomes and IPS messages at Syslog.|تطبيق القوائم والترجمة والجدار والمنع مع نتائج المصفوفة وتنبيهات المنع في السجل.",
    "ACL · PAT · ZPF · IPS",
    [...edge, "SRV-NET"],
    4,
    "FW ACL",
    "Split placement pending approval. No archived end-to-end results.|فصل الوظائف ينتظر الاعتماد. لا توجد نتائج شاملة مؤرشفة.",
    "03,07",
  ),
  entry(
    13,
    "Testing and records|الاختبار والتوثيق",
    "Execute the complete test plan and retain output or a screenshot per result.|نفذ الخطة كاملة واحفظ مخرجات أو لقطة لكل نتيجة.",
    "Acceptance · CLI",
    network,
    2,
    "KIT WAN OSPF",
    "Partial archive only. Complete acceptance evidence unavailable.|الأرشيف جزئي ولا تتوفر أدلة قبول لكامل الخطة.",
    "01–07",
  ),
];
export const requirements = trace.slice(0, 7);
export const tally = (rows: Entry[]) =>
  status.map((_, i) => rows.filter((r) => r.state === i).length);
export const controls: [string, number, string, string][] = [
  [
    "OSPF MD5",
    0,
    "OSPF",
    "Eight authenticated endpoints, four FULL peers at FAR-R1 and four O*E2 routes in the Stage 03 archive.|ثمانية أطراف موثقة وأربعة جيران كاملين في المقر وأربعة مسارات افتراضية في أرشيف المرحلة 03.",
  ],
  [
    "OSPF area 0 · passive",
    1,
    "OSPF",
    "Reported. Need final passive list and full user routes.|إفادة مشغّل. تلزم قائمة الواجهات الخاملة وكامل مسارات المستخدمين.",
  ],
  [
    "IPsec · IKE / ESP",
    4,
    "VPN IKE",
    "AES-256 and SHA / ESP SHA-HMAC planned. DH5 and narrow selectors. Only QRQ management summarized.|خطة AES-256 وSHA وESP SHA-HMAC. مجموعة 5 ومحددات ضيقة. ملخص إدارة قريقر فقط.",
  ],
  [
    "SSH v2 · RSA 2048",
    1,
    "SSH SEC",
    "11 devices reported. Need VTY restrictions, key sizes and credential protection on every device.|إفادة عن 11 جهازاً. يلزم إثبات قيود VTY وأطوال المفاتيح وحماية بيانات الاعتماد لكل جهاز.",
  ],
  [
    "VLAN · 802.1Q · DTP",
    1,
    "VLAN",
    "Six switches, eight restricted trunk ends and native 900 summarized. DTP off by operator confirmation.|ملخص لستة محولات وثمانية أطراف جذوع مقيدة وأصلية 900. تعطيل DTP بتأكيد المشغّل.",
  ],
  [
    "VLAN 999 · shutdown",
    1,
    "VLAN",
    "Parking and shutdown summarized for six switches. Final outputs pending.|ملخص العزل والإغلاق لستة محولات. تنقص المخرجات النهائية.",
  ],
  [
    "DHCP Snooping",
    2,
    "L2",
    "Candidate for VLANs 10 and 20. Only upstream trusted. Need drop and binding evidence.|مرشح للشبكتين 10 و20 بثقة المنفذ الصاعد فقط. يلزم إثبات الإسقاط والارتباطات.",
  ],
  [
    "Port Security",
    2,
    "L2",
    "Sticky, maximum one and shutdown specified. Need violation counters.|التعلم الثابت بحد واحد وإغلاق عند المخالفة. تنقص العدادات.",
  ],
  [
    "PortFast · BPDU Guard",
    2,
    "L2",
    "Candidate access settings. Need port state and err-disable event.|إعداد مرشح. تنقص حالة المنفذ وحدث التعطيل.",
  ],
  [
    "NTP",
    2,
    "SEC",
    "Configured per operator. Last recorded reach zero. Need synchronized associations.|أُبلغ عن الضبط. آخر وصول مسجل صفر. يلزم إثبات التزامن.",
  ],
  [
    "Syslog",
    2,
    "SEC",
    "Earlier event table empty. Need timestamped receipt including IPS alerts.|جدول الأحداث السابق فارغ. يلزم إثبات الاستلام بطابع زمني يشمل تنبيهات المنع.",
  ],
  [
    "PAT · IPS",
    2,
    "ACL FW",
    "Need OPS translation, negative tests and IPS detection, drop and logging.|يلزم إثبات ترجمة العمليات والمنع والكشف والإسقاط والتسجيل.",
  ],
  [
    "ZPF",
    4,
    "FW",
    "FAR-R1-FW in final model per operator. Approval and stateful return test pending.|الجدار على FAR-R1-FW بتأكيد المشغّل. يلزم الاعتماد واختبار حركة الرد.",
  ],
  [
    "Final acceptance|القبول النهائي",
    3,
    "KIT",
    "Repeat the test plan on the approved final topology with sanitized evidence.|إعادة خطة الاختبار على البنية النهائية المعتمدة بأدلة منقحة.",
  ],
];
export const decisions = [
  [
    "ZPF · M-07|ZPF · م-07",
    "FAR-EDGE · PAT + ZPF + IPS",
    "FAR-R1-FW · ZPF / FAR-EDGE · PAT + IPS",
    "Confirm boundary ports, return inspection and instructor approval.|توثيق المنافذ وفحص الردود واعتماد المدرب.",
  ],
  [
    "IKE · M-05|IKE · م-05",
    "DH ≥ 14",
    "DH 5 · Stage 07",
    "Obtain a compliant platform or record an authorized exception. Approval pending.|استخدام منصة متوافقة أو استثناء موثق. الاعتماد معلق.",
  ],
  [
    "IPsec · M-05|IPsec · م-05",
    "Branch block to any destination|كتلة الفرع إلى أي وجهة",
    "Named hosts only · ADR-011|مضيفون محددون فقط · ADR-011",
    "Prove full user coverage without breaking OSPF. Review selector scope separately from ACL.|إثبات شمول المستخدمين مع استمرار التوجيه ومراجعة نطاق التشفير مستقلاً عن السماح.",
  ],
];
export const capacity = inv.subnets.map((net) => {
  const staff = planning.sites.find((s) => s.code === net.site)!;
  const count =
    net.vlan === 10 ? staff.operations : net.vlan === 20 ? staff.finance : 0;
  const switches = base.filter(
    (d) => d.site === net.site && d.type === "Switch",
  ).length;
  const devices = count
    ? Math.ceil(count * (1 + planning.growth_percent / 100))
    : net.vlan === 50
      ? 3
      : switches + Number(net.site === "FAR");
  const need = devices + 1,
    usable = 2 ** (32 - Number(net.cidr.split("/")[1])) - 2;
  const pool = inv.dhcp_pools.find((p) => p.network === net.cidr);
  return {
    ...net,
    department:
      net.vlan +
      " · " +
      (net.vlan === 10
        ? "OPS"
        : net.vlan === 20
          ? "FIN"
          : net.vlan === 50
            ? "SRV"
            : "MGMT"),
    count,
    devices,
    need,
    usable,
    free: usable - need,
    percent: Math.round((need / usable) * 1000) / 10,
    min: 32 - Math.ceil(Math.log2(need + 2)),
    range: pool
      ? pool.start + " – ." + (+pool.start.split(".")[3] + pool.max_users - 1)
      : "Static|ثابت",
  };
});
export const ports = sites.map((site) => {
  const nets = capacity.filter((n) => n.site === site);
  const total = (field: "count" | "devices") =>
    nets.filter((n) => n.count).reduce((sum, n) => sum + n[field], 0);
  const available = planning.plans
    .filter((p) => p.device.startsWith(site + "-"))
    .reduce((a, p) => a + p.ranges.reduce((b, r) => b + r.count, 0), 0);
  const required = total("devices") + (site === "FAR" ? 4 : 0);
  return {
    site,
    block: planning.sites.find((s) => s.code === site)!.block,
    current: total("count"),
    staff: total("devices"),
    required,
    available,
    free: available - required,
  };
});
export const total = (
  key: "current" | "staff" | "available" | "required" | "free",
) => ports.reduce((n, p) => n + p[key], 0);
export const future = planning.future_branch,
  transit = "10.20.255.0/24";
export const clients = base.filter((d) => d.type === "Client").length;
export const projected = base.length - clients + 1 + total("staff");

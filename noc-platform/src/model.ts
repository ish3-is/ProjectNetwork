import inv from "./inventory.json" with { type: "json" };
export { inv };
export const sites = ["FAR", "QRQ", "MHL", "MHY"],
  branches = sites.slice(1),
  allSites = [...sites, "EXT"];
export const names = [
  "Al-Fara’a|الفرعاء",
  "Quraiqir|قريقر",
  "Al-Mahalah|المحالة",
  "Muhayil|محايل عسير",
  "ISP",
];
export const base = [
  ...inv.assets,
  {
    name: "FAR-R1-FW",
    type: "Router",
    model: "—",
    vendor: "—",
    mgmt: "—",
    ip: "",
    tags: "Packet Tracer · Zone-Based Firewall",
    site: "FAR",
    notes: "",
  },
];
// Functional order only. The earlier direct transit cannot identify the two boundary links.
export const topologyLinks = inv.links.flatMap((l) =>
  l.b !== "FAR-EDGE"
    ? [l]
    : [
        { ...l, b: "FAR-R1-FW", a_if: "—", b_if: "—", purpose: "ZPF" },
        { ...l, a: "FAR-R1-FW", a_if: "—", b_if: "—", purpose: "ZPF" },
      ],
);
export type Asset = (typeof base)[number];
export const services = [
  "DNS",
  "DHCP",
  "NTP",
  "Syslog",
  "SSH",
  "HTTP",
  "HTTPS",
];
export const levels = [
  "Info|معلومات",
  "Low|منخفضة",
  "Medium|متوسطة",
  "High|عالية",
  "Critical|حرجة",
];
export const stages = [
  "Open|مفتوحة",
  "Acknowledged|تم الاستلام",
  "Investigating|قيد التحقيق",
  "Resolved|محلولة",
  "Closed|مغلقة",
];
export const scenarios = [
  [
    "Normal operations|تشغيل طبيعي",
    "Establish the reference load and all links.|تشغيل كافة الروابط بالحمل المرجعي.",
    "Baseline",
    0,
    "FAR-R1",
    "Check site counters.|راجع مؤشرات المواقع.",
  ],
  [
    "Branch offline|انقطاع فرع",
    "WAN, adjacency and tunnel go down. Branch assets become unreachable.|ينقطع الرابط والتجاور والنفق ويتعذر الوصول إلى أجهزة الفرع.",
    "WAN",
    4,
    "*-R1",
    "Review serial link and clock.|راجع الرابط التسلسلي والتوقيت.",
  ],
  [
    "IPsec tunnel down|توقف نفق IPsec",
    "Block branch user traffic while keeping OSPF and WAN up.|يتوقف مرور المستخدمين مع بقاء التوجيه والرابط.",
    "IPsec",
    4,
    "*-R1",
    "Compare SA peers and selectors.|راجع أطراف النفق ومحددات التشفير.",
  ],
  [
    "OSPF neighbor lost|فقدان تجاور OSPF",
    "Withdraw learned routes while carrier remains up.|تُسحب المسارات مع بقاء الرابط الفيزيائي.",
    "OSPF",
    3,
    "*-R1",
    "Check the area, timers and interface state.|افحص المنطقة والمؤقتات وحالة المنفذ.",
  ],
  [
    "High latency|ارتفاع زمن الاستجابة",
    "Add 185 ms to the selected path.|زيادة زمن المسار بمقدار 185 مللي ثانية.",
    "RTT",
    2,
    "*-R1",
    "Inspect queues and utilization.|راجع الطوابير والاستخدام.",
  ],
  [
    "Packet loss|فقد الحزم",
    "Drop 12% of packets and reduce throughput.|فقد 12٪ من الحزم وانخفاض معدل النقل.",
    "WAN",
    3,
    "*-R1",
    "Review interface errors.|راجع أخطاء المنفذ.",
  ],
  [
    "CPU pressure|ارتفاع استهلاك المعالج",
    "Raise hub CPU load to 96%.|يرتفع استخدام معالج المقر إلى 96٪.",
    "CPU",
    3,
    "FAR-R1",
    "Review CPU-intensive processes.|راجع العمليات الأكثر استهلاكاً.",
  ],
  [
    "Server unavailable|توقف الخادم",
    "Stop portal and both web checks.|تعطل البوابة وفحوصات الويب.",
    "HTTP",
    3,
    "SRV-PORTAL",
    "Inspect server and local gateway.|افحص الخادم والبوابة.",
  ],
  [
    "DNS failure|تعطل DNS",
    "Name resolution fails across sites.|تتعذر ترجمة أسماء النطاقات بالمواقع.",
    "DNS",
    3,
    "SRV-NET",
    "Check zone records.|افحص سجلات النطاق.",
  ],
  [
    "DHCP failure|تعطل DHCP",
    "New leases fail at all sites.|يتوقف تخصيص العناوين الجديدة.",
    "DHCP",
    3,
    "SRV-NET",
    "Inspect pools and relay.|افحص نطاقات التوزيع والترحيل.",
  ],
  [
    "Rogue DHCP|خادم DHCP غير مصرح",
    "Discard an untrusted offer.|إسقاط عرض من منفذ غير موثوق.",
    "DHCP Snooping",
    3,
    "*-SW1",
    "Verify trusted ports.|تحقق من المنافذ الموثوقة.",
  ],
  [
    "Port security violation|مخالفة أمن المنفذ",
    "Isolate the OPS client after a MAC mismatch.|عزل عميل العمليات عند اختلاف العنوان الفيزيائي.",
    "Sticky MAC",
    3,
    "*-SW1",
    "Validate endpoint ownership.|تحقق من هوية الجهاز.",
  ],
  [
    "BPDU Guard violation|مخالفة BPDU Guard",
    "Disable OPS access port after a BPDU.|إيقاف منفذ العمليات عند تلقي رسالة BPDU.",
    "BPDU Guard",
    3,
    "*-SW1",
    "Inspect cabling before restoring the port.|افحص التوصيلات قبل إعادة المنفذ.",
  ],
  [
    "ICMP signature 2004|توقيع ICMP رقم 2004",
    "Drop a simulated ICMP event at the edge.|إسقاط حدث ICMP تجريبي عند الحافة.",
    "IOS IPS",
    2,
    "FAR-EDGE",
    "Correlate IPS and firewall logs.|قارن سجلات المنع والجدار الناري.",
  ],
  [
    "Finance egress denied|منع اتصال المالية الخارجي",
    "Deny outbound HTTPS from FIN.|رفض اتصال المالية الخارجي المشفر.",
    "ACL",
    2,
    "*-R1",
    "Check user access profile.|راجع ملف صلاحيات المستخدم.",
  ],
  [
    "Inbound session rejected|رفض جلسة واردة",
    "Reject an unsolicited external connection.|رفض اتصال خارجي غير مطلوب.",
    "ZBF",
    3,
    "FAR-R1-FW",
    "Review zone policy and session state.|راجع سياسة المناطق وحالة الجلسة.",
  ],
  [
    "Unauthorized SSH|إدارة غير مصرح بها",
    "Refuse SSH outside ADMIN-PC.|حظر الإدارة من غير جهاز الإدارة.",
    "VTY ACL",
    2,
    "FAR-R1",
    "Audit management sources.|راجع مصادر الإدارة.",
  ],
  [
    "Network recovery|استعادة الشبكة",
    "Restore baseline and retain incident records.|إعادة التشغيل الطبيعي مع حفظ سجل الحوادث.",
    "Recovery",
    0,
    "FAR-R1",
    "Recheck services and paths.|أعد فحص الخدمات والمسارات.",
  ],
  ...services
    .slice(2)
    .map((s) => [
      s + " unavailable|تعطل " + s,
      "Stop service checks across sites.|فشل فحص الخدمة في جميع المواقع.",
      s,
      3,
      s === "SSH" ? "FAR-R1" : s.startsWith("HTTP") ? "SRV-PORTAL" : "SRV-NET",
      "Check the service and dependencies.|راجع الخدمة واعتمادياتها.",
    ]),
] as [string, string, string, number, string, string][];
export type EventRow = {
  id: string;
  time: number;
  kind: number;
  site: string;
  device: string;
  level: number;
  phase: number;
  initialPhase?: number;
  history: { time: number; phase: number; note: string }[];
  session: string;
  action: string;
};
export type Session = {
  seed?: number;
  id: string;
  time: number;
  kind: number;
  site: string;
  end: number;
  before: number;
  during: number;
};
export type Run = {
  kind: number;
  branch: string;
  started: number;
  seed: number;
};
export function event(
  kind: number,
  branch: string,
  time: number,
  session: string,
  action = "",
) {
  const [, info, , level, dev] = scenarios[kind],
    device = dev.replace("*", branch),
    site = base.find((d) => d.name === device)!.site;
  return {
    id: "NX-" + time.toString(36).toUpperCase(),
    time,
    kind,
    site,
    device,
    level: action ? 0 : level,
    phase: action || !level ? 4 : 0,
    history: [],
    session,
    action: action || info,
  } as EventRow;
}
export function simulate(
  run: Run,
  time: number,
  extras: Asset[] = [],
  events: EventRow[] = [],
) {
  const { kind: k, branch, started, seed } = run,
    step = (time - started) / 1500 + seed;
  const wan = branches.map((site, i) => {
    const f = site === branch ? k : 0,
      link = f !== 1,
      ospf = link && f !== 3,
      vpn = link && f !== 2,
      ok = ospf && vpn;
    return {
      site,
      link,
      ospf,
      vpn,
      ok,
      latency: ok
        ? Math.round(10 + i * 4 + 2 * Math.sin(step + i) + (f === 4 ? 185 : 0))
        : 0,
      loss: !ok ? 100 : f === 5 ? 12 : 0,
      uptime: vpn
        ? Math.max(0, Math.floor((time - started) / 1000)) + 7200 * (i + 1)
        : 0,
    };
  });
  const bad = wan.find((w) => !w.ok),
    isolated = k === 11 || k === 12;
  const devices = [...base, ...extras].map((d) => {
    const down =
      (k === 1 && d.site === branch) ||
      (k === 7 && d.name === "SRV-PORTAL") ||
      (isolated && d.name === branch + "-OPS-PC");
    const warn =
      (k > 1 && k < 6 && d.name === branch + "-R1") ||
      (k === 6 && d.name === "FAR-R1") ||
      ((k === 8 || k === 9 || k >= 18) && d.name === scenarios[k][4]) ||
      (isolated && d.name === branch + "-SW1");
    return { ...d, status: down ? 2 : warn ? 1 : 0 };
  });
  const svc = services.map((name, i) => {
    const host = i < 4 ? "SRV-NET" : i === 4 ? "FAR-R1" : "SRV-PORTAL",
      ok = !(
        (k === 7 && i > 4) ||
        (k === i + 8 && i < 2) ||
        (i >= 2 && k === i + 16)
      );
    return {
      name,
      host,
      ok,
      ms: ok ? Math.round(5 + i * 3 + 2 * Math.cos(step + i)) : 0,
      access: ok ? (bad ? 75 : 100) : 0,
    };
  });
  const online = devices.filter((d) => d.status !== 2).length,
    tunnels = wan.filter((w) => w.vpn).length,
    available = bad ? 3 : 4,
    up = svc.filter((s) => s.ok).length;
  const open = events.filter((e) => e.level && e.phase < 3),
    critical = open.filter((e) => e.level === 4).length;
  const loss = +(wan.reduce((s, w) => s + w.loss, 0) / 3).toFixed(2),
    latency = Math.round(
      wan.reduce((s, w) => s + w.latency, 0) / (available - 1),
    ),
    cpu = k === 6 ? 96 : Math.round(32 + 5 * Math.sin(step / 3)),
    memory = Math.round(54 + 3 * Math.sin(step / 6) + (k === 6 ? 20 : 0));
  const health = Math.max(
    0,
    Math.round(
      100 -
        25 * (4 - available) -
        35 * (1 - online / devices.length) -
        30 * (1 - up / 7) -
        Math.min(14, loss * 2) -
        Math.max(0, (latency - 30) / 4) -
        Math.max(0, (cpu - 70) / 2),
    ),
  );
  const security = Math.max(
    0,
    100 - 16 * (3 - tunnels) - open.reduce((s, e) => s + e.level * 2, 0),
  );
  const rate = (x: number) =>
    Math.round(
      x *
        (1 - loss / 100) *
        (k === 4 ? 0.72 : k === 6 ? 0.82 : 1) *
        (0.5 + up / 14),
    );
  const wave = (time - started) / 1000 + seed;
  const rx = rate(
    335 +
      64 * Math.sin(wave * 0.39) +
      34 * Math.cos(wave * 1.38) +
      22 * Math.sin(wave * 2.31) +
      46 * Math.sin(wave * 0.18),
  );
  const tx = rate(
    152 +
      37 * Math.sin(wave * 0.39 - 1) +
      23 * Math.cos(wave * 1.8) +
      16 * Math.sin(wave * 2.51),
  );
  return {
    devices,
    svc,
    wan,
    open,
    metrics: {
      health,
      security,
      available,
      online,
      tunnels,
      up,
      critical,
      incidents: open.length,
      availability: (100 * available) / 4,
      latency,
      loss,
      cpu,
      memory,
      rx,
      tx,
    },
  };
}
export const policies = [
  ["OPS / FIN / ADMIN-PC", "SRV-NET", "UDP", 67, "ALLOW", "DHCP · 68 → 67"],
  ["OPS / FIN / ADMIN-PC", "SRV-NET", "TCP / UDP", 53, "ALLOW", "DNS"],
  ["OPS / FIN / ADMIN-PC", "SRV-PORTAL", "TCP", 80, "ALLOW", "HTTP"],
  ["OPS / FIN / ADMIN-PC", "SRV-PORTAL", "TCP", 443, "ALLOW", "HTTPS"],
  ["FIN", "SRV-FIN", "TCP", 443, "ALLOW", "Finance HTTPS|بوابة المالية"],
  ["OPS", "SRV-EXT", "TCP", 80, "ALLOW", "PAT · HTTP"],
  ["OPS", "SRV-EXT", "TCP", 443, "ALLOW", "PAT · HTTPS"],
  ["ADMIN-PC", "MGMT", "TCP", 22, "ALLOW", "SSH v2 · 10.20.10.74"],
  [
    "OPS / FIN",
    "Local peer|نظير محلي",
    "*",
    0,
    "ALLOW",
    "Same site and department|الموقع والقسم نفسيهما",
  ],
  [
    "OPS / FIN / ADMIN-PC",
    "Other peer|نظير آخر",
    "*",
    0,
    "DENY",
    "Peer isolation|عزل الأجهزة",
  ],
  [
    "OPS / ADMIN-PC",
    "SRV-FIN",
    "*",
    0,
    "DENY",
    "Finance isolation|عزل المالية",
  ],
  ["FIN / ADMIN-PC", "SRV-EXT", "*", 0, "DENY", "OPS only|للعمليات فقط"],
  ["OPS / FIN", "MGMT", "*", 0, "DENY", "ADMIN-PC only|لمحطة الإدارة فقط"],
  [
    "EXT",
    "Internal|داخلي",
    "*",
    0,
    "DENY",
    "Unsolicited inbound|اتصال وارد غير مطلوب",
  ],
  [
    "OPS / FIN / ADMIN-PC",
    "Other traffic|باقي الحركة",
    "*",
    0,
    "DENY",
    "Default deny|المنع الافتراضي",
  ],
] as [string, string, string, number, string, string][];
export const policyTargets = [
  "SRV-EXT",
  "MGMT",
  "SRV-PORTAL",
  "SRV-NET",
  "SRV-FIN",
  "OPS-PC",
  "FIN-PC",
  "ADMIN-PC",
];
export function evaluate(
  src: string,
  dst: string,
  proto: string,
  port: number,
  from = "FAR",
  to = "FAR",
  sourcePort = 68,
) {
  const outside = ["NOT CONFIGURED IN MODEL", "Outside scope|خارج النطاق"];
  if (
    !["OPS", "FIN", "ADMIN-PC", "EXT"].includes(src) ||
    !policyTargets.includes(dst) ||
    !["TCP", "UDP"].includes(proto)
  )
    return outside;
  if (
    dst === "SRV-NET" &&
    proto === "UDP" &&
    port === 67 &&
    (!Number.isInteger(sourcePort) || sourcePort < 1 || sourcePort > 65535)
  )
    return ["NOT VERIFIED", "Invalid source port|منفذ مصدر غير صالح"];
  if (
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !sites.includes(from) ||
    !sites.includes(to)
  )
    return ["NOT VERIFIED", "Invalid input|قيمة غير صالحة"];
  if (src === "EXT")
    return dst === "SRV-EXT"
      ? outside
      : ["DENY", "Unsolicited inbound|اتصال وارد غير مطلوب"];
  if (dst.endsWith("-PC")) {
    const same = src !== "ADMIN-PC" && dst === src + "-PC" && from === to;
    return same
      ? [
          "ALLOW",
          "Same site and department · L2|القسم والموقع نفسيهما · طبقة الوصول",
        ]
      : ["DENY", "Peer isolation|عزل الأجهزة بين الأقسام والمواقع"];
  }
  if (dst === "SRV-NET" && proto === "UDP" && port === 67 && sourcePort !== 68)
    return ["DENY", "DHCP client uses UDP 68|يستخدم عميل DHCP منفذ UDP 68"];
  const rule = policies.find(
    ([s, d, p, n]) =>
      s.split(" / ").includes(src) &&
      d === dst &&
      (p === "*" || p.split(" / ").includes(proto)) &&
      (!n || n === port),
  );
  return rule ? [rule[4], rule[5]] : ["DENY", "Default deny|المنع الافتراضي"];
}

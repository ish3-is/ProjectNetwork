import {
  localId,
  trace,
  requirements,
  status,
  tally,
  capacity,
  ports,
  total,
  clients,
  projected,
  future,
  transit,
  controls,
  decisions,
  sources,
} from "./review.ts";
import { inv } from "./model.ts";
export const reviewTitles: Record<string, string> = {
  Requirements: "Requirements · pages 2–3|المتطلبات · الصفحتان 2 و3",
  Tasks: "Tasks · pages 4–5|المهام · الصفحتان 4 و5",
  Findings: "Findings and evidence needed|النتائج والأدلة المطلوبة",
  Controls: "Technical controls|الضوابط التقنية",
  Decisions: "Approval pending|بانتظار الاعتماد",
  Sources: "Evidence index|فهرس الأدلة",
  Staff: "Staff and access ports|الموظفون ومنافذ الوصول",
  Demand: "Address demand|الاحتياج للعناوين",
  Addressing: "Address plan|خطة العناوين",
  Transit: "Routed links and reserves|روابط التوجيه والاحتياط",
};
export const labels: Record<string, string> = {
  mapped: "Mapped requirements|متطلبات مفهرسة",
  verified: "Verified requirements|متطلبات متحققة",
  partial: "Partially verified|متحققة جزئياً",
  unverified: "Not verified|غير متحققة",
  planned: "Planned|مخطط",
  deviations: "Documented deviations|اختلافات موثّقة",
  tasks: "Tasks mapped|مهام مفهرسة",
  design: "Verified design tasks|مهام تصميم متحققة",
  coverage: "Verified share %|نسبة التحقق %",
  current: "Current staff|الموظفون حالياً",
  growth: "Growth %|النمو %",
  staff: "Projected employees|الموظفون بعد النمو",
  clients: "Representative PCs|عملاء النموذج",
  devices: "Projected lab devices|أجهزة المختبر بعد النمو",
  required: "Required ports|المنافذ المطلوبة",
  available: "Access ports|منافذ الوصول",
  free: "Spare ports|منافذ احتياطية",
  vlans: "Routed VLANs|شبكات موجهة",
};
export type Sheet = { headers: string[]; rows: (string | number)[][] };
export function reviewData(compliance: boolean, t: (s: string) => string) {
  const sheets: Record<string, Sheet> = {};
  const add = (key: string, headers: string[], rows: Sheet["rows"]) => {
    sheets[key] = { headers: headers.map(t), rows };
  };
  const metrics: Record<string, number> = {};
  if (compliance) {
    const [verified, partial, unverified, planned, deviations] =
      tally(requirements);
    Object.assign(metrics, {
      mapped: requirements.length,
      verified,
      partial,
      unverified,
      planned,
      deviations,
      tasks: trace.length - 7,
      design: tally(trace.slice(7))[0],
      coverage: Math.round((verified * 100) / 7),
    });
    for (const [key, rows] of [
      ["Requirements", requirements],
      ["Tasks", trace.slice(7)],
    ] as const) {
      add(
        key,
        [
          "ID",
          "Scope|المطلوب",
          "Technology|التقنية",
          "Devices|الأجهزة",
          "Status|التصنيف",
        ],
        rows.map((r) => [
          t(localId(r.id)),
          t(r.title) + " · " + t(r.goal),
          r.tech,
          r.devices.join(", "),
          t(status[r.state]),
        ]),
      );
    }
    add(
      "Findings",
      [
        "ID",
        "Page|الصفحة",
        "Related|الارتباط",
        "Source|الدليل",
        "Finding and gap|النتيجة والفجوة",
      ],
      trace.map((r) => [
        t(localId(r.id)),
        r.page,
        r.related || t(localId(r.id)),
        r.refs.join(", "),
        t(r.finding),
      ]),
    );
    add(
      "Controls",
      [
        "Control|الضابط",
        "State|التصنيف",
        "Source|المرجع",
        "Assessment|التقييم",
      ],
      controls.map(([k, n, s, x]) => [t(k), t(status[n]), s, t(x)]),
    );
    add(
      "Decisions",
      [
        "Control|الضابط",
        "Required|المطلوب",
        "Recorded|الموثق",
        "Action|الإجراء",
      ],
      decisions.map((r) => r.map(t)),
    );
    add(
      "Sources",
      ["ID", "Evidence or reference|الدليل أو المرجع", "File|الملف"],
      Object.entries(sources).map(([k, [title, file]]) => [
        k,
        t(title),
        file || "–",
      ]),
    );
  } else {
    Object.assign(metrics, {
      current: total("current"),
      growth: 25,
      staff: total("staff"),
      clients,
      devices: projected,
      required: total("required"),
      available: total("available"),
      free: total("free"),
      vlans: capacity.length,
    });
    add(
      "Staff",
      [
        "Site|الموقع",
        "Block|الكتلة",
        "Now|الحالي",
        "Staff +25%|بعد النمو",
        "Required|مطلوب",
        "Ports|المنافذ",
        "Spare|متبقٍ",
      ],
      ports.map((p) => [
        p.site,
        p.block,
        p.current,
        p.staff,
        p.required,
        p.available,
        p.free,
      ]),
    );
    add(
      "Demand",
      [
        "Site|الموقع",
        "VLAN",
        "Staff|الموظفون",
        "Devices|الأجهزة",
        "With GW|مع البوابة",
        "Usable|صالح",
        "Spare|متبقٍ",
        "Usage %|استهلاك %",
      ],
      capacity.map((n) => [
        n.site,
        n.department,
        n.count,
        n.devices,
        n.need,
        n.usable,
        n.free,
        n.percent,
      ]),
    );
    add(
      "Addressing",
      [
        "Site|الموقع",
        "VLAN",
        "Min.|أصغر قناع",
        "Subnet|الشبكة",
        "Gateway|البوابة",
        "DHCP",
      ],
      capacity.map((n) => [
        n.site,
        n.department,
        "/" + n.min,
        n.cidr,
        n.gateway,
        t(n.range),
      ]),
    );
    add(
      "Transit",
      ["Scope|النطاق", "Network|الشبكة", "Purpose|الغرض"],
      [
        [t("Future branch|فرع مستقبلي"), future, t("Reserved|محجوز")],
        [t("Router links|روابط الموجهات"), transit, "/30"],
        ...inv.wan.map((w) => [
          w.a + " / " + w.b,
          w.cidr,
          w.b === "FAR-EDGE"
            ? t(
                "Earlier link. Reconcile final firewall ports.|وصلة سابقة. راجع منافذ الجدار النهائية.",
              )
            : "WAN",
        ]),
      ],
    );
  }
  return { sheets, metrics };
}

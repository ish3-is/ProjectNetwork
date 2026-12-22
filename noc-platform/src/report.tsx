import React, { useState } from "react";
import { safeData } from "./privacy";
import { Download, Eye, Trash, RefreshCw } from "lucide-react";
import {
  tr,
  prefs,
  fmt,
  model,
  data,
  saveReports,
  reports,
  download,
  json,
  filter,
  setFilter,
  alertMsg,
} from "./store";
import { scenarios, levels, stages, allSites, policies } from "./model";
import { metricNames } from "./Operations";
import { Panel, Btn, Table, Select } from "./ui";
import { labels, reviewData, reviewTitles } from "./review-report";
const types = [
  "Executive operations|العمليات التنفيذية",
  "Network health|صحة الشبكة",
  "Device inventory|جرد الأجهزة",
  "Security incidents|الحوادث الأمنية",
  "WAN & VPN|الشبكة الواسعة والأنفاق",
  "Network availability|إتاحة الشبكة",
  "Access policies|سياسات الوصول",
  "Simulation results|نتائج المحاكاة",
  "Network users|مستخدمو الشبكة",
  "Custom report|تقرير مخصص",
  "Requirements Compliance Report|تقرير امتثال المتطلبات",
  "Capacity & Addressing Report|تقرير السعة والعنونة",
];
const titles: Record<string, string> = {
  Devices: "Devices|الأجهزة",
  Events: "Events|الأحداث",
  Incidents: "Incidents|الحوادث",
  WAN: "WAN & VPN|الاتصالات والأنفاق",
  Services: "Services|الخدمات",
  Policies: "Access policies|سياسات الوصول",
  Sessions: "Simulations|المحاكاة",
  Users: "Network users|المستخدمون",
  Actions: "Incident history|تسلسل الحوادث",
  ...reviewTitles,
};
const sections = Object.keys(titles);
const preset = [
  [0, 1, 2, 3, 4],
  [0, 4],
  [0],
  [2, 1, 8],
  [3],
  [3, 4],
  [5],
  [6, 1, 2],
  [7],
  [0, 2],
  [9, 10, 11, 12, 13, 14],
  [15, 16, 17, 18],
];
type Sheet = { headers: string[]; rows: (string | number)[][] };
function defaults() {
  const target = Number(filter("reviewReport"));
  const review = target === 10 || target === 11;
  const session = review ? "" : filter("session");
  const type = review ? target : session ? 7 : 0;
  return {
    type,
    session,
    site: "",
    device: "",
    control: "",
    level: "",
    from: "",
    to: "",
    ar: prefs.ar,
    charts: prefs.charts,
    notes: "",
    sections: preset[type],
    landscape: false,
  };
}
type Filters = ReturnType<typeof defaults>;
export function build(f: Filters) {
  const t = (s: string) => tr(s, f.ar),
    date = (n: number) => fmt(n, true, f.ar);
  const inRange = (n: number) => {
    const day = new Date(n + (prefs.zone === "UTC" ? 0 : 10800000))
      .toISOString()
      .slice(0, 10);
    return (!f.from || day >= f.from) && (!f.to || day <= f.to);
  };
  const matches = (v: string, name: string) =>
    !v || v.split(",").includes(name);
  const ok = (site: string, name: string) =>
    matches(f.site, site) && matches(f.device, name);
  const devices = model.devices.filter((d) => ok(d.site, d.name));
  const events = data.events.filter(
    (e) =>
      ok(e.site, e.device) &&
      inRange(e.time) &&
      matches(f.level, levels[e.level]) &&
      matches(f.control, scenarios[e.kind][2]) &&
      (!f.session || f.session === e.session),
  );
  const incidents = events.filter((e) => e.level > 0);
  const sheets: Record<string, Sheet> = {
    Actions: {
      headers: ["ID", "Time|الوقت", "State|الحالة", "Notes|الملاحظات"],
      rows: incidents.flatMap((e) =>
        e.history.flatMap((h) =>
          Array.from(
            { length: Math.max(1, Math.ceil(h.note.length / 120)) },
            (_, i) => [
              e.id,
              date(h.time),
              t(stages[h.phase]),
              h.note.slice(i * 120, i * 120 + 120) || "—",
            ],
          ),
        ),
      ),
    },
    Devices: {
      headers: [
        "Device|الجهاز",
        "Site|الموقع",
        "Type|النوع",
        "IP",
        "Model|الطراز",
        "State|الحالة",
      ],
      rows: devices.map((d) => [
        d.name,
        d.site,
        d.type,
        d.ip || "—",
        d.model,
        t(["Online|متصل", "Warning|تحذير", "Offline|غير متصل"][d.status]),
      ]),
    },
    Events: {
      headers: [
        "Time|الوقت",
        "Device|الجهاز",
        "Control|الضابط",
        "Action|الإجراء",
        "Severity|الخطورة",
      ],
      rows: events.map((e) => [
        date(e.time),
        e.device,
        scenarios[e.kind][2],
        t(e.action),
        t(levels[e.level]),
      ]),
    },
    Incidents: {
      headers: [
        "ID",
        "Device|الجهاز",
        "Incident|الحادثة",
        "Severity|الخطورة",
        "State|الحالة",
        "Response|الاستجابة",
      ],
      rows: incidents.map((e) => [
        e.id,
        e.device,
        t(scenarios[e.kind][0]),
        t(levels[e.level]),
        t(stages[e.phase]),
        t(scenarios[e.kind][5]),
      ]),
    },
    WAN: {
      headers: [
        "Hub|المقر",
        "Site|الموقع",
        "WAN",
        "OSPF",
        "IPsec",
        "RTT ms",
        "Loss %|الفقد %",
      ],
      rows: model.wan
        .filter(
          (w) =>
            (matches(f.site, "FAR") || matches(f.site, w.site)) &&
            (matches(f.device, "FAR-R1") || matches(f.device, w.site + "-R1")),
        )
        .map((w) => [
          "FAR",
          w.site,
          w.link ? "UP" : "DOWN",
          w.ospf ? "FULL" : "DOWN",
          w.vpn ? "ACTIVE" : "DOWN",
          w.ok ? w.latency : "—",
          w.loss,
        ]),
    },
    Services: {
      headers: [
        "Service|الخدمة",
        "Host|المضيف",
        "State|الحالة",
        "RTT ms",
        "Availability %|الإتاحة %",
      ],
      rows: model.svc
        .filter((s) => ok("FAR", s.host))
        .map((s) => [
          s.name,
          s.host,
          s.ok ? "UP" : "DOWN",
          s.ms || "—",
          s.access,
        ]),
    },
    Policies: {
      headers: [
        "Zone|المنطقة",
        "Target|الهدف",
        "Protocol|البروتوكول",
        "Port|المنفذ",
        "Decision|القرار",
        "Design|التصميم",
      ],
      rows: policies.map(([s, d, p, n, a, w]) => [
        s,
        t(d),
        p,
        n || "*",
        a,
        t(w),
      ]),
    },
    Sessions: {
      headers: [
        "Session|الجلسة",
        "Start|البداية",
        "Site|الموقع",
        "Scenario|السيناريو",
        "Before %|قبل %",
        "During %|أثناء %",
      ],
      rows: data.sessions
        .filter(
          (s) =>
            inRange(s.time) &&
            (!f.session || s.id === f.session) &&
            ok(s.site, scenarios[s.kind][4].replace("*", s.site)),
        )
        .map((s) => [
          s.id,
          date(s.time),
          s.site,
          t(scenarios[s.kind][0]),
          s.before,
          s.during,
        ]),
    },
    Users: {
      headers: [
        "ID",
        "Name|الاسم",
        "Department|القسم",
        "Site|الموقع",
        "VLAN",
        "Host|الجهاز",
        "IP",
      ],
      rows: data.users
        .filter((u) => ok(u.site, u.host))
        .map((u) => [u.id, u.name, u.department, u.site, u.vlan, u.host, u.ip]),
    },
  };
  const review = f.type >= 10 ? reviewData(f.type === 10, t) : undefined;
  if (review) Object.assign(sheets, review.sheets);
  const records: Record<string, Sheet> = {};
  for (const i of f.sections) {
    const key = sections[i];
    records[key] = {
      headers: sheets[key].headers.map(t),
      rows: sheets[key].rows,
    };
  }
  const metrics: Record<string, number> = review?.metrics || {
    ...model.metrics,
  };
  const summary = {
    totalDevices: model.devices.length,
    devices: devices.length,
    events: events.length,
    incidents: incidents.length,
    open: incidents.filter((e) => e.phase < 3).length,
  };
  const stamp = Date.now();
  return {
    schemaVersion: "1.0",
    reportId: "NX-" + stamp.toString(36).toUpperCase(),
    reportType: types[f.type].split("|")[0],
    title: t(types[f.type]),
    generatedAt: new Date(stamp).toISOString(),
    displayDate: date(stamp),
    zone: prefs.zone,
    dataSource: review
      ? f.type === 10
        ? "ASSIGNMENT · PT ARCHIVES · DESIGN"
        : "ASSIGNMENT · INVENTORY · DESIGN"
      : "SIMULATED TELEMETRY · LOCAL WORKSPACE",
    filters: f,
    summary: review ? { ...metrics } : summary,
    metrics,
    records,
    simulationSessionId: review
      ? undefined
      : f.session || data.sessions[0]?.id || "DEMO",
    authors: "Meshal Al-Jathmi  /  Mohammed Al-Asiri",
    recommendation: review
      ? f.type === 10
        ? t(
            "Mapping covers all seven requirements and thirteen tasks. No complete operational requirement has sufficient evidence. Resolve DH, selector scope and firewall approval before acceptance.|شملت الفهرسة سبعة متطلبات وثلاث عشرة مهمة. لا تكفي الأدلة لقبول أي متطلب تشغيلي بالكامل. يلزم حسم مجموعة التشفير والنطاق واعتماد فصل الجدار.",
          )
        : t(
            "Round up by department. Nine PCs represent eight employees and one administrator. Retain four servers, six switches and seven routers including the ISP. MHL OPS and MHY FIN have no spare addresses.|يُقرّب النمو لكل قسم. تمثل الأجهزة التسعة ثمانية موظفين ومسؤولاً. تبقى أربعة خوادم وستة محولات وسبعة موجهات تشمل المزود. لا احتياط في عمليات المحالة ومالية محايل.",
          )
      : summary.open
        ? t(
            "Review unresolved incidents and verify affected paths after recovery.|راجع الحوادث المفتوحة وتحقق من المسارات المتأثرة بعد الاستعادة.",
          )
        : t(
            "Retain the baseline and check branch paths after each change.|احتفظ بخط الأساس وافحص مسارات الفروع بعد كل تغيير.",
          ),
  };
}
export type Snapshot = ReturnType<typeof build>;
function scope(s: Snapshot) {
  const f = s.filters;
  if (f.type >= 10)
    return tr(
      f.type === 10
        ? "All sites · Assignment pages 1–5|كافة المواقع · صفحات التكليف 1–5"
        : "All sites · Assignment pages 1 and 4|كافة المواقع · صفحتا التكليف 1 و4",
      f.ar,
    );
  return [
    f.site || tr("All sites|كافة المواقع", f.ar),
    f.device,
    f.from || f.to
      ? [f.from || "…", "→", f.to || "…"].join(" ")
      : tr("All dates|كل التواريخ", f.ar),
    f.control,
    f.level
      .split(",")
      .map((x) => tr(x, f.ar))
      .join(", "),
    f.session,
  ]
    .filter(Boolean)
    .join(" · ");
}
export function Print({ s }: { s: Snapshot }) {
  const f = s.filters,
    t = (v: string) => tr(v, f.ar),
    items = Object.entries(s.metrics);
  const review = f.type >= 10;
  const pages: React.ReactNode[] = [
    <div className="cover">
      <div className="coverArt">
        <svg viewBox="0 0 560 210">
          <g stroke="#50dfc5" fill="none">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <path
                key={i}
                d={"M" + (-40 + i * 18) + " 215l240 -215 215 180 180 -180"}
                opacity={1 - i * 0.09}
                strokeWidth="2"
              />
            ))}
          </g>
        </svg>
      </div>
      <h1>{s.title}</h1>
      <bdi>{s.reportId}</bdi>
      <p>{scope(s)}</p>
      <p>
        {s.displayDate} · {s.zone}
      </p>
      <hr />
      <p>{t("Project team|فريق المشروع")}</p>
      <bdi>{f.ar ? "مشعل الجذمي  /  محمد العسيري" : s.authors}</bdi>
      <p>
        {t(
          review
            ? "Engineering review · No live measurements or acceptance sign-off.|مراجعة هندسية دون قياسات حية أو اعتماد استلام."
            : "Local simulation for demonstration. No live monitoring.|محاكاة محلية للعرض. لا تتضمن مراقبة حية.",
        )}
      </p>
    </div>,
    <div className="summary">
      <h2>{t("Executive summary|الملخص التنفيذي")}</h2>
      <p>
        {review ? (
          s.dataSource
        ) : (
          <>
            {t("Matching records|السجلات المطابقة")} · {s.summary.devices}{" "}
            {t(titles.Devices)} · {s.summary.events} {t(titles.Events)} ·{" "}
            {s.summary.open} {t("open incidents|حوادث مفتوحة")}
          </>
        )}
      </p>
      <p>{s.recommendation}</p>
      <h3>
        {t(
          review
            ? "Review summary|حصيلة المراجعة"
            : "Network-wide metrics at generation|مؤشرات كامل الشبكة وقت الإنشاء",
        )}
      </h3>
      <div className="printgrid">
        {items.map(([k, v]) => (
          <div key={k}>
            {t(labels[k] || metricNames[k])}
            <strong>{v}</strong>
            {f.charts &&
              (!review ||
                [
                  "mapped",
                  "verified",
                  "partial",
                  "deviations",
                  "unverified",
                  "planned",
                  "tasks",
                  "design",
                  "required",
                  "free",
                  "current",
                  "growth",
                  "staff",
                  "coverage",
                ].includes(k)) && (
                <div className="printbar">
                  <div
                    style={{
                      width:
                        Math.min(
                          100,
                          (v /
                            ((
                              {
                                mapped: 7,
                                verified: 7,
                                partial: 7,
                                deviations: 7,
                                unverified: 7,
                                planned: 7,
                                tasks: 13,
                                design: 13,
                                required: 144,
                                free: 144,
                                current: 97,
                                staff: 97,
                                available: 4,
                                online: s.summary.totalDevices,
                                tunnels: 3,
                                up: 7,
                                rx: 600,
                                tx: 600,
                                critical: Math.max(1, s.metrics.incidents),
                                incidents: Math.max(1, s.metrics.incidents),
                              } as Record<string, number>
                            )[k] || 100)) *
                            100,
                        ) + "%",
                    }}
                  />
                </div>
              )}
          </div>
        ))}
      </div>
      <p>
        {t(
          review
            ? f.type === 10
              ? "Historical CLI, operator statements and static configuration reviews are distinguished in the evidence index. Platform tests are excluded.|يفصل الفهرس بين مخرجات الأجهزة التاريخية وإفادات المشغّل وفحص ملفات الإعداد. لا تدخل اختبارات المنصة في التحقق."
              : "Counts include the gateway and exclude network and broadcast addresses. The previous edge transit is historical.|تشمل العناوين المطلوبة البوابة وتستبعد الشبكة والبث. وصلة الحافة المبكرة مرجع تاريخي."
            : "Dates filter events and sessions. Policies are design intent. Service and device status reflect the snapshot.|التواريخ تخص الأحداث والجلسات. السياسات وفق التصميم. حالة الخدمات والأجهزة لحظة إنشاء التقرير.",
        )}
      </p>
      <p>{f.notes}</p>
    </div>,
  ];
  let blocks: React.ReactNode[] = [],
    space = 0;
  const flush = () => {
    if (blocks.length) pages.push(blocks);
    blocks = [];
    space = 0;
  };
  const widths: Record<string, number[]> = {
    Requirements: [8, 35, 17, 23, 17],
    Tasks: [8, 35, 17, 23, 17],
    Findings: [9, 8, 14, 16, 53],
    Controls: [20, 18, 14, 48],
    Sources: [11, 40, 49],
    Decisions: [18, 22, 23, 37],
    Addressing: [9, 15, 11, 21, 19, 25],
    Staff: [10, 22, 12, 16, 14, 13, 13],
  };
  const limit = review ? (f.landscape ? 535 : 838) : f.landscape ? 570 : 878;
  for (const [key, sheet] of Object.entries(s.records)) {
    let group: Sheet["rows"] = [],
      used = 0;
    const emit = () => {
      const rows = group;
      const height = 106 + (used || 90);
      if (space + height > limit) flush();
      blocks.push(
        <div className="reportsection" key={key + "-" + space}>
          <h2>
            {t(titles[key])} · {sheet.rows.length}
          </h2>
          <Table headers={sheet.headers} widths={widths[key]} rows={rows} />
        </div>,
      );
      space += height;
      group = [];
      used = 0;
    };
    for (const row of sheet.rows) {
      const h =
        11 +
        18 *
          Math.max(
            ...row.map((c, col) =>
              Math.ceil(
                String(c).length /
                  (review
                    ? Math.max(
                        3,
                        Math.floor(
                          ((f.landscape ? 150 : 100) *
                            (widths[key]?.[col] ??
                              100 / sheet.headers.length)) /
                            100,
                        ),
                      )
                    : f.landscape
                      ? 19
                      : 13),
              ),
            ),
          );
      const split =
        !f.landscape &&
        ((key === "Findings" && group.length === 10) ||
          (key === "Tasks" && group.length === 7));
      if ((split || used + h > limit - 94) && group.length) emit();
      group.push(row);
      used += h;
    }
    emit();
  }
  flush();
  return (
    <div
      className={"paper " + (f.landscape ? "wide" : "")}
      dir={f.ar ? "rtl" : "ltr"}
    >
      {pages.map((page, i) => (
        <div className="sheet" key={i}>
          <div className="mast">
            <b dir="ltr">
              <img src={import.meta.env.BASE_URL + "n.svg"} alt="NEXUS" /> NEXUS
            </b>
            <span>{i ? s.title : "NETWORK & SECURITY OPERATIONS"}</span>
          </div>
          <div className="pagebody">{page}</div>
          <div className="folio" dir="ltr">
            <span>{s.reportId} · DEMO</span>
            <span>{s.dataSource}</span>
            <b>
              {i + 1} / {pages.length}
            </b>
          </div>
        </div>
      ))}
    </div>
  );
}
export async function workbook(s: Snapshot) {
  const Excel = (await import("exceljs")).default,
    book = new Excel.Workbook();
  const pairs = (o: object) =>
    Object.entries(o).map(([k, v]) => [
      k,
      typeof v === "number" ? v : String(v),
    ]);
  const sheets: Record<string, Sheet> = {
    Overview: {
      headers: ["NEXUS", s.title],
      rows: [
        ["ID", s.reportId],
        ["Scope", scope(s)],
        ...pairs(s.summary),
        ["Notes", s.filters.notes],
        ["Response", s.recommendation],
      ],
    },
    Metrics: { headers: ["Metric", "Value"], rows: pairs(s.metrics) },
    ...s.records,
    Metadata: {
      headers: ["Field", "Value"],
      rows: pairs({
        ...s,
        filters: JSON.stringify(s.filters),
        records: "See sheets",
        summary: "Overview",
        metrics: "Metrics",
      }),
    },
  };
  for (const [name, { headers, rows }] of Object.entries(sheets)) {
    const ws = book.addWorksheet(name, {
      views: [{ state: "frozen", ySplit: 1, rightToLeft: s.filters.ar }],
    });
    ws.columns = headers.map((h, i) => ({
      header: h,
      width: Math.min(
        80,
        Math.max(20, h.length + 5, ...rows.map((r) => String(r[i]).length + 4)),
      ),
    }));
    ws.addRows(rows);
    ws.autoFilter = {
      from: "A1",
      to: { row: Math.max(1, rows.length + 1), column: headers.length },
    };
    ws.eachRow((row, i) => {
      row.height =
        i === 1
          ? 32
          : Math.max(
              24,
              18 *
                Math.ceil(
                  Math.max(
                    ...Array.from(
                      row.values as unknown[],
                      (c) => String(c ?? "").length,
                    ),
                    0,
                  ) / 56,
                ),
            );
      row.eachCell((c) => {
        c.font = {
          name: "Arial",
          size: 11,
          bold: i === 1,
          color: { argb: i === 1 ? "FFFFFFFF" : "FF102D42" },
        };
        c.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: {
            argb: i === 1 ? "FF0C4756" : i % 2 ? "FFF0F7F8" : "FFFFFFFF",
          },
        };
        c.alignment = { vertical: "middle", wrapText: true, indent: 1 };
      });
    });
    if (name === "Metrics" && s.filters.type < 10)
      ws.addConditionalFormatting({
        ref: "B2:B3",
        rules: [
          {
            type: "cellIs",
            operator: "lessThan",
            formulae: [80],
            priority: 1,
            style: { font: { color: { argb: "FFC93548" } } },
          },
        ],
      });
  }
  return new Blob([(await book.xlsx.writeBuffer()) as BlobPart]);
}
export function Reports() {
  const [f, F] = useState(defaults),
    [s, S] = useState<Snapshot>(),
    [busy, W] = useState(false),
    [printing, setPrinting] = useState(false);
  const update = (p: Partial<Filters>) => {
    F({ ...f, ...p });
    S(undefined);
  };
  async function process(fn: () => Promise<void>) {
    W(true);
    try {
      await fn();
    } catch {
      alertMsg(
        "Operation failed. Check browser storage.|تعذرت العملية. تحقق من تخزين المتصفح.",
      );
    } finally {
      W(false);
    }
  }
  const exportFile = (ext: string) =>
    process(async () => {
      if (!s) return;
      const name = "NEXUS-" + s.reportId + "-" + (f.ar ? "AR" : "EN");
      if (ext === "JSON") json(name, s);
      else if (ext === "XLSX") download(name + ".xlsx", await workbook(s));
      else {
        setPrinting(true);
      }
    });
  if (printing && s)
    return (
      <section id="browser-report">
        <div className="print-controls">
          <p>
            {tr(
              "Choose Save as PDF in your browser print dialog. A4, 100% scale, no browser headers; choose the report orientation. No server receives this report.|اختر الحفظ بصيغة PDF في نافذة الطباعة. حجم A4 ومقياس 100٪ ودون ترويسات المتصفح مع اتجاه التقرير. لا يُرسل التقرير إلى خادم.",
            )}
          </p>
          <Btn id="print-pdf" onClick={() => window.print()}>
            {tr("Print / Save PDF|طباعة / حفظ PDF")}
          </Btn>
          <Btn id="close-print" onClick={() => setPrinting(false)}>
            {tr("Back to reports|العودة للتقارير")}
          </Btn>
        </div>
        <Print s={s} />
      </section>
    );
  const selection = (
    k: "site" | "device" | "control" | "level" | "session",
    items: string[],
    label: string,
  ) => {
    if (k === "session")
      return (
        <Select
          v={f[k]}
          options={items}
          all={label}
          set={(v) => update({ [k]: v })}
        />
      );
    const selected = f[k] ? f[k].split(",") : [];
    return (
      <details className="multi">
        <summary>
          {tr(label)} {selected.length ? " · " + selected.length : ""}
        </summary>
        <div>
          {items.map((x) => (
            <label key={x}>
              <input
                type="checkbox"
                checked={selected.includes(x)}
                onChange={(e) =>
                  update({
                    [k]: (e.target.checked
                      ? [...selected, x]
                      : selected.filter((v) => v !== x)
                    ).join(","),
                  })
                }
              />
              {tr(x)}
            </label>
          ))}
        </div>
      </details>
    );
  };
  return (
    <>
      <Panel
        title="Report builder|إنشاء تقرير"
        action={
          <Btn
            cls="primary"
            id="preview"
            disabled={
              busy || !f.sections.length || !!(f.from && f.to && f.from > f.to)
            }
            onClick={() =>
              process(async () => {
                const next = safeData(build(f));
                await saveReports([next, ...reports].slice(0, 50));
                S(next);
                setFilter("session", "");
                setFilter("reviewReport", "");
              })
            }
          >
            <Eye />
            {tr("Generate preview|إنشاء المعاينة")}
          </Btn>
        }
      >
        <div className="formgrid">
          <Select
            options={types.map((_, i) => String(i))}
            labels={types}
            v={String(f.type)}
            set={(v) =>
              update({
                ...(+v >= 10
                  ? {
                      site: "",
                      device: "",
                      level: "",
                      control: "",
                      session: "",
                      from: "",
                      to: "",
                    }
                  : {}),
                type: +v,
                sections: preset[+v],
              })
            }
          />
          <Select
            v={f.ar ? "ar" : "en"}
            options={["ar", "en"]}
            labels={["العربية", "English"]}
            set={(v) => update({ ar: v === "ar" })}
          />
          {f.type < 10 && (
            <>
              {selection("site", allSites, "All sites|كل المواقع")}
              {selection(
                "device",
                model.devices.map((d) => d.name),
                "All devices|كل الأجهزة",
              )}
              {selection(
                "control",
                [...new Set(scenarios.map((c) => c[2]))],
                "All controls|كافة الضوابط",
              )}
              {selection("level", levels, "Severity|الخطورة")}
              {selection(
                "session",
                data.sessions.map((s) => s.id),
                "All sessions|كل الجلسات",
              )}
              {(["from", "to"] as const).map((k, i) => (
                <label key={k}>
                  {tr(i ? "To|إلى" : "From|من")}
                  <input
                    type="date"
                    value={f[k]}
                    onChange={(e) => update({ [k]: e.target.value })}
                  />
                </label>
              ))}
            </>
          )}
        </div>
        <div className="tools">
          {sections.map((k, i) =>
            (f.type >= 10 ? !preset[f.type].includes(i) : i >= 9) ? null : (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={f.sections.includes(i)}
                  onChange={(e) =>
                    update({
                      sections: e.target.checked
                        ? [...f.sections, i]
                        : f.sections.filter((v) => v !== i),
                    })
                  }
                />
                {tr(titles[k])}
              </label>
            ),
          )}
          <label>
            <input
              type="checkbox"
              checked={f.charts}
              onChange={() => update({ charts: !f.charts })}
            />
            {tr("Charts|رسوم")}
          </label>
          <label>
            <input
              type="checkbox"
              checked={f.landscape}
              onChange={() => update({ landscape: !f.landscape })}
            />
            {tr("Landscape|أفقي")}
          </label>
        </div>
        <input
          className="notes"
          maxLength={200}
          value={f.notes}
          onChange={(e) => update({ notes: e.target.value })}
          placeholder={tr("Report notes|ملاحظات التقرير")}
        />
      </Panel>
      {s && (
        <Panel
          title={s.reportId}
          action={
            <div className="row">
              {["PDF", "XLSX", "JSON"].map((x) => (
                <Btn
                  key={x}
                  disabled={busy}
                  id={x}
                  onClick={() => exportFile(x)}
                >
                  <Download />
                  {x === "PDF" ? tr("PDF / Print|PDF / طباعة") : x}
                </Btn>
              ))}
            </div>
          }
        >
          <div className="preview">
            <Print s={s} />
          </div>
        </Panel>
      )}
      <Panel title="Report history|سجل التقارير">
        <Table
          headers={[
            "ID",
            "Report|التقرير",
            "Generated|وقت الإنشاء",
            "Source|المصدر",
            "",
          ]}
          rows={reports.map((r) => [
            r.reportId,
            r.title,
            r.displayDate,
            r.dataSource,
            <div className="row">
              <Btn
                title="Preview|معاينة"
                onClick={() => {
                  F(r.filters);
                  S(r);
                  window.scrollTo(0, 0);
                }}
              >
                <Eye />
              </Btn>
              <Btn
                title="Reuse filters|إعادة إنشاء"
                onClick={() => {
                  F(r.filters);
                  S(undefined);
                  window.scrollTo(0, 0);
                }}
              >
                <RefreshCw />
              </Btn>
              <Btn
                title="Delete|حذف"
                onClick={() => {
                  if (confirm(tr("Delete report?|حذف التقرير؟")))
                    process(async () => {
                      await saveReports(reports.filter((x) => x !== r));
                      if (s === r) S(undefined);
                    });
                }}
              >
                <Trash />
              </Btn>
            </div>,
          ])}
        />
      </Panel>
    </>
  );
}

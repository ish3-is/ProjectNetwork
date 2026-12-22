import { useState } from "react";
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldCheck,
  Server,
  TriangleAlert,
  LockKeyhole,
  Play,
  Pause,
  RotateCcw,
  Square,
  FileText,
  Download,
  Building2,
} from "lucide-react";
import {
  tr,
  data,
  now,
  model,
  show,
  detail,
  prefs,
  pref,
  fmt,
  go,
  run,
  pause,
  paused,
  updateIncident,
  json,
  recordCheck,
  filter,
  setFilter,
} from "./store";
import {
  levels,
  stages,
  scenarios,
  simulate,
  sites,
  branches,
  base,
  policies,
  policyTargets,
  evaluate,
  type EventRow,
} from "./model";
import {
  Table,
  Btn,
  Device,
  Panel,
  Next,
  Modal,
  Status,
  Select,
  Severity,
  SearchBox,
  Bar,
} from "./ui";
import { CampusMap } from "./Map";
export const metricNames: Record<string, string> = {
  health: "Network health|صحة الشبكة",
  security: "Security posture|المستوى الأمني",
  available: "Online sites|المواقع المتاحة",
  online: "Online devices|الأجهزة المتصلة",
  tunnels: "Active tunnels|الأنفاق النشطة",
  up: "Services up|الخدمات المتاحة",
  incidents: "Open incidents|الحوادث المفتوحة",
  critical: "Critical|حرجة",
  availability: "Site availability %|إتاحة المواقع %",
  latency: "Latency · ms|زمن الاستجابة · ms",
  loss: "Loss %|الفقد %",
  cpu: "CPU %|المعالج %",
  memory: "Memory %|الذاكرة %",
  rx: "Inbound Mbps|الوارد Mbps",
  tx: "Outbound Mbps|الصادر Mbps",
};
export function Gauges() {
  const m = model.metrics;
  return (
    <div className="gauges">
      {(
        [
          ["health", 100, Activity, "topology"],
          ["security", 100, ShieldCheck, "security"],
          ["available", 4, Building2, "topology"],
          ["online", model.devices.length, Server, "devices"],
          ["tunnels", 3, LockKeyhole, "wan"],
          ["incidents", m.critical, TriangleAlert, "security"],
        ] as const
      ).map(([key, max, I, to], i) => (
        <Btn cls="gauge" key={key} onClick={() => go(to)}>
          <div>
            <span>
              <I />
              {tr(metricNames[key])}
            </span>
            <strong dir="ltr" data-metric={key}>
              {m[key]}
              <small>{i < 2 ? "%" : i === 5 ? "" : " / " + max}</small>
            </strong>
          </div>
          {i < 2 ? (
            <svg viewBox="0 0 40 40" width="52">
              <circle
                cx="20"
                cy="20"
                r="17"
                fill="none"
                stroke="var(--edge)"
                strokeWidth="3.6"
              />
              <circle
                cx="20"
                cy="20"
                r="17"
                pathLength="100"
                strokeDasharray={m[key] + " 100"}
                fill="none"
                stroke={i ? "var(--blue)" : "var(--teal)"}
                strokeWidth="3.6"
                strokeLinecap="round"
                transform="rotate(-90 20 20)"
              />
            </svg>
          ) : i === 5 ? (
            <Status n={max ? 2 : 0} label={max + " " + tr(levels[4])} />
          ) : (
            <div className="ticks" dir="ltr">
              {Array.from({ length: Math.min(6, max) }, (_, j) => (
                <i
                  key={j}
                  className={
                    j < Math.floor((m[key] * Math.min(max, 6)) / max)
                      ? "lit"
                      : ""
                  }
                />
              ))}
            </div>
          )}
        </Btn>
      ))}
    </div>
  );
}
export function historyAt(time: number) {
  const s = data.sessions.find(
    (s) => time >= s.time && (!s.end || time < s.end),
  );
  return simulate(
    s
      ? {
          kind: s.kind,
          branch: s.site,
          started: s.id === data.sessions[0]?.id ? data.run.started : s.time,
          seed: s.seed || 0,
        }
      : { kind: 0, branch: "QRQ", seed: 0, started: data.run.started },
    time,
  );
}
export function Chart({ wan = false }: { wan?: boolean }) {
  const [hover, H] = useState(-1),
    range = prefs.range;
  const samples = Array.from({ length: 73 }, (_, i) => {
    const time = now - ((72 - i) * range * 1000) / 72;
    const m = (i === 72 ? model : historyAt(time)).metrics;
    return { time, a: wan ? m.latency : m.rx, b: wan ? m.loss : m.tx };
  });
  const curr = samples.at(hover)!,
    max = wan ? 100 : 600;
  const line = (k: "a" | "b") =>
    samples
      .map(
        (s, i) =>
          (i ? "L" : "M") + (42 + i * 6) + " " + (186 - (166 * s[k]) / max),
      )
      .join("");
  return (
    <Panel
      title={
        wan
          ? "WAN performance|أداء الشبكة الواسعة"
          : "Network traffic|حركة الشبكة"
      }
      cls="traffic"
      action={
        <Select
          v={String(range)}
          set={(v) => pref({ range: +v })}
          options={["60", "300", "3600"]}
          labels={[
            "Last minute|آخر دقيقة",
            "5 minutes|٥ دقائق",
            "Last hour|آخر ساعة",
          ]}
        />
      }
    >
      <div className="legend">
        <span>
          <ArrowDownLeft />
          {tr(wan ? "Latency|زمن الاستجابة" : "Inbound|الوارد")}{" "}
          <b dir="ltr">
            {curr.a} <small>{wan ? "ms" : "Mbps"}</small>
          </b>
        </span>
        <span>
          <ArrowUpRight />
          {tr(wan ? "Packet loss|فقد الحزم" : "Outbound|الصادر")}{" "}
          <b dir="ltr">
            {curr.b} <small>{wan ? "%" : "Mbps"}</small>
          </b>
        </span>
      </div>
      <svg
        className="chart"
        viewBox="0 0 500 224"
        direction="ltr"
        onMouseLeave={() => H(-1)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          H(
            Math.max(
              0,
              Math.min(
                72,
                Math.round((((e.clientX - r.left) * 500) / r.width - 42) / 6),
              ),
            ),
          );
        }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} fill="var(--muted)" fontSize="12">
            <path
              d={"M42 " + (186 - i * 41.5) + "h432"}
              stroke="var(--edge)"
              strokeDasharray="3 4"
            />
            <text x="32" y={190 - i * 41.5} textAnchor="end">
              {(max * i) / 4}
            </text>
            <text x={42 + i * 108} y="211" textAnchor="middle">
              {fmt(samples[i * 18].time)}
            </text>
          </g>
        ))}
        {(["a", "b"] as const).map((k, i) => (
          <g key={k} color={i ? "var(--blue)" : "var(--teal)"}>
            <path d={line(k) + "V186H42Z"} fill="currentColor" opacity=".065" />
            <path
              d={line(k)}
              stroke="currentColor"
              strokeLinejoin="round"
              strokeWidth="2.3"
              fill="none"
            />
            <circle
              cx={hover < 0 ? 474 : 42 + hover * 6}
              cy={186 - (166 * curr[k]) / max}
              r="3.5"
              fill="currentColor"
            />
          </g>
        ))}
        {hover >= 0 && (
          <path
            d={"M" + (42 + hover * 6) + " 12v175"}
            stroke="var(--muted)"
            strokeDasharray="3 3"
          />
        )}
      </svg>
      <div className="between foot">
        {[wan ? "availability" : "latency", wan ? "tunnels" : "loss", "up"].map(
          (k) => (
            <div key={k}>
              <small>{tr(metricNames[k])}</small>{" "}
              <b dir="ltr">
                {model.metrics[k as keyof typeof model.metrics]}
                {k === "up" ? " / 7" : ""}
              </b>
            </div>
          ),
        )}
      </div>
    </Panel>
  );
}
export function EventTable({
  rows,
  mini = false,
}: {
  rows: EventRow[];
  mini?: boolean;
}) {
  return (
    <Table
      headers={[
        "Event|الحدث",
        "Severity|الخطورة",
        "Device|الجهاز",
        ...(mini ? [] : ["Site|الموقع", "Control|الضابط"]),
        "Status|الحالة",
        "Time|الوقت",
      ]}
      rows={rows.map((e) => [
        <Btn cls="text" id={e.id} onClick={() => show("incident", e.id)}>
          {tr(e.kind === 0 ? e.action : scenarios[e.kind][0])}
        </Btn>,
        <Severity n={e.level} />,
        <Device name={e.device} />,
        ...(mini ? [] : [e.site, scenarios[e.kind][2]]),
        tr(stages[e.phase]),
        fmt(e.time, !mini),
      ])}
    />
  );
}
export function Overview() {
  const m = model.metrics;
  return (
    <>
      <Gauges />
      <div className="split">
        <Panel
          title="Site connectivity|اتصال المواقع"
          cls="mapPanel"
          action={<Next to="topology" label="Explore topology|عرض المخطط" />}
        >
          <CampusMap />
          <div className="foot between">
            <Status
              n={m.tunnels === 3 && m.available === 4 ? 0 : 1}
              label={
                m.available === 4
                  ? "Secure links|روابط مشفرة"
                  : "Path affected|مسار متأثر"
              }
            />
            <span dir="ltr">
              OSPF · {model.wan.filter((w) => w.ospf).length + 1}/4 FULL
            </span>
            <span dir="ltr">IPsec · {m.tunnels}/3</span>
          </div>
        </Panel>
        <Chart />
      </div>
      <div className="split lower">
        <Panel
          title="Recent security events|أحدث الأحداث الأمنية"
          action={<Next to="security" />}
        >
          <EventTable
            mini
            rows={data.events.filter((e) => e.level).slice(0, 5)}
          />
        </Panel>
        <Panel
          title="Activity timeline|تسلسل النشاط"
          action={<Next to="logs" />}
        >
          <div className="timeline">
            {data.events.slice(0, 5).map((e) => (
              <Btn key={e.id} cls="text" onClick={() => show("incident", e.id)}>
                <i className={"b" + e.level} />
                <span>{tr(e.action)}</span>
                <small dir="ltr">{fmt(e.time)}</small>
              </Btn>
            ))}
          </div>
        </Panel>
      </div>
      <Panel title="Resource utilization|استهلاك الموارد">
        <div className="row resources">
          {["cpu", "memory", "availability"].map((k) => {
            const n = m[k as "cpu"];
            return (
              <div key={k}>
                {tr(metricNames[k].replaceAll("%", ""))} <b dir="ltr">{n}%</b>
                <Bar n={n} inverse={k === "availability"} />
              </div>
            );
          })}
        </div>
      </Panel>
    </>
  );
}
export function Lab() {
  const [k, K] = useState(2),
    [b, B] = useState(data.run.branch);
  const [title, desc, control, level, device, fix] = scenarios[k],
    m = model.metrics,
    next = simulate(
      { kind: k, branch: b, seed: 0, started: now },
      now,
      data.extra,
      [...data.events, { level, phase: 0 } as EventRow],
    ).metrics;
  return (
    <>
      <Panel
        title={
          tr("Simulation|محاكاة") + " · " + tr(scenarios[data.run.kind][0])
        }
        action={
          <div className="row">
            <Btn onClick={pause}>
              <Pause />
              {tr(paused ? "Resume|متابعة" : "Pause|إيقاف مؤقت")}
            </Btn>
            <Btn onClick={() => run(17, b, "Stopped|تم الإيقاف")}>
              <Square />
              {tr("Stop|إيقاف")}
            </Btn>
            <Btn onClick={() => run(0, b, "Reset|إعادة ضبط")}>
              <RotateCcw />
              {tr("Reset|إعادة ضبط")}
            </Btn>
            <Btn id="restore" onClick={() => run(17)}>
              {tr("Restore normal|استعادة الشبكة")}
            </Btn>
          </div>
        }
      >
        <div className="lab">
          <div className="choices">
            {scenarios.slice(0, 18).map(([name], i) => (
              <Btn
                key={name}
                id={"scenario" + i}
                cls={i === k ? "active" : ""}
                onClick={() => K(i)}
              >
                <small>{i + 1}</small>
                {tr(name)}
              </Btn>
            ))}
          </div>
          <div className="stack">
            <div className="between">
              <h2>{tr(title)}</h2>
              <Severity n={level} />
            </div>
            <p>{tr(desc)}</p>
            <div className="row">
              {device.includes("*") && (
                <Select v={b} set={B} options={branches} />
              )}
              <Device name={device.replace("*", b)} />
              <small>{control}</small>
            </div>
            <Table
              headers={[
                "Metric|المؤشر",
                "Before|قبل التشغيل",
                "During|أثناء التشغيل",
              ]}
              rows={Object.keys(m)
                .filter((key) =>
                  [
                    "health",
                    "security",
                    "incidents",
                    "tunnels",
                    "latency",
                    "loss",
                    "up",
                    "cpu",
                    "available",
                  ].includes(key),
                )
                .map((x) => [
                  tr(metricNames[x]),
                  m[x as "cpu"],
                  next[x as "cpu"],
                ])}
            />
            <p>
              {tr(fix)}{" "}
              {tr(
                "Restore normal clears the fault. Incidents stay in the queue.|الاستعادة تزيل العطل وتبقى الحوادث للمراجعة.",
              )}
            </p>
            <Btn cls="primary" id="run" onClick={() => run(k, b)}>
              <Play />
              {tr("Run simulation|تشغيل المحاكاة")}
            </Btn>
          </div>
        </div>
      </Panel>
      <Panel title="Session history|سجل الجلسات">
        <Table
          headers={[
            "ID",
            "Scenario|السيناريو",
            "Site|الموقع",
            "Start|البداية",
            "End|النهاية",
            "Health|الصحة",
            "",
          ]}
          rows={data.sessions.map((s) => [
            s.id,
            tr(scenarios[s.kind][0]),
            s.site,
            fmt(s.time, true),
            s.end ? fmt(s.end, true) : "—",
            s.before + " → " + s.during,
            <Btn
              onClick={() => {
                setFilter("reviewReport", "");
                setFilter("session", s.id);
                go("reports");
              }}
            >
              <FileText />
              {tr("Report|تقرير")}
            </Btn>,
          ])}
        />
      </Panel>
    </>
  );
}
export function Incident() {
  const e = data.events.find((e) => e.id === detail)!,
    [phase, P] = useState(e.phase),
    [note, N] = useState("");
  const [name, , control, , , fix] = scenarios[e.kind];
  const src =
    e.kind === 14
      ? e.site + "-FIN-PC"
      : [13, 15].includes(e.kind)
        ? "EXT"
        : e.kind === 16
          ? "FAR-OPS-PC"
          : e.kind >= 10 && e.kind <= 12
            ? e.site + "-OPS-PC"
            : e.device;
  return (
    <Modal title={e.kind === 0 ? e.action : name}>
      <div className="between">
        <bdi>
          {e.id} · {e.site}
        </bdi>
        <Severity n={e.level} />
      </div>
      <p>{tr(e.action)}</p>
      <div className="inset stack">
        <div className="between">
          <Device name={e.device} />
          <b>{control}</b>
        </div>
        <bdi dir="ltr">
          {src} →{" "}
          {e.kind === 14
            ? "198.51.100.10"
            : src === e.device
              ? "FAR"
              : e.device}
        </bdi>
        <small>{tr("Suggested response|الإجراء المقترح")}</small>
        {tr(fix)}
      </div>
      <h3>{tr("Incident history|تسلسل الحادثة")}</h3>
      {[
        {
          time: e.time,
          phase: e.initialPhase ?? (e.history.length ? 0 : e.phase),
          note: "",
        },
        ...e.history,
      ].map((r, i) => (
        <div className="history" key={i}>
          <small>{fmt(r.time, true)}</small> · {tr(stages[r.phase])} {r.note}
        </div>
      ))}
      {!!e.level && (
        <>
          <Select
            v={String(phase)}
            options={stages.map((_, i) => "" + i)}
            labels={stages}
            set={(v) => P(+v)}
          />
          <textarea
            maxLength={800}
            placeholder={tr("Investigation notes|ملاحظات التحقيق")}
            value={note}
            onChange={(v) => N(v.target.value)}
          />
          <Btn
            cls="primary"
            id="saveIncident"
            disabled={!note.trim() && phase === e.phase}
            onClick={async () => {
              if (await updateIncident(detail, phase, note)) show();
            }}
          >
            {tr("Save update|حفظ التحديث")}
          </Btn>
        </>
      )}
    </Modal>
  );
}
const eventFilters = [
  "Site|الموقع",
  "Device|الجهاز",
  "Severity|الخطورة",
  "Control|الضابط",
  "Status|الحالة",
];
export function Events({ security = false }: { security?: boolean }) {
  const [frozen, F] = useState<EventRow[] | null>(null),
    p = security ? "sec" : "log",
    get = (i: number) => filter(p + i),
    set = (i: number, v: string) => setFilter(p + i, v);
  const options = [
    sites,
    base.map((d) => d.name),
    levels,
    [...new Set(scenarios.map((s) => s[2]))],
    stages,
  ];
  const rows = (frozen || data.events).filter(
    (e) =>
      (!security || e.level) &&
      [
        e.site,
        e.device,
        levels[e.level],
        scenarios[e.kind][2],
        stages[e.phase],
      ].every((s, i) => !get(i) || get(i) === s) &&
      (!get(5) ||
        new Date(e.time + (prefs.zone === "UTC" ? 0 : 10800000))
          .toISOString()
          .startsWith(get(5))) &&
      [e.id, e.device, e.action, scenarios[e.kind][0], e.session]
        .join(" ")
        .toLowerCase()
        .includes(get(6).toLowerCase()),
  );
  return (
    <>
      {security && (
        <Panel
          title="Security controls|ضوابط الحماية"
          action={<b>{model.metrics.security}%</b>}
        >
          <div className="controls">
            {[
              "IPsec",
              "ZBF",
              "IOS IPS",
              "DHCP Snooping",
              "Sticky MAC",
              "BPDU Guard",
              "ACL",
              "VTY ACL",
            ].map((c) => (
              <div key={c}>
                <Status
                  label={c}
                  n={c === "IPsec" && model.metrics.tunnels < 3 ? 2 : 0}
                />
                <small>
                  {data.events.filter((e) => scenarios[e.kind][2] === c).length}{" "}
                  {tr("events|أحداث")}
                </small>
              </div>
            ))}
          </div>
        </Panel>
      )}
      <Panel
        title={
          security ? "Incidents|الحوادث" : "Simulated events|أحداث المحاكاة"
        }
        action={
          <div className="row">
            {!security && (
              <Btn onClick={() => F(frozen ? null : data.events)}>
                {frozen ? <Play /> : <Pause />}
                {tr(frozen ? "Resume|متابعة" : "Pause|إيقاف مؤقت")}
              </Btn>
            )}
            <Btn onClick={() => json("NEXUS-events", rows)}>
              <Download /> JSON
            </Btn>
          </div>
        }
      >
        <div className="tools">
          <SearchBox v={get(6)} set={(v) => set(6, v)} />
          {options.map((opt, i) => (
            <Select
              key={i}
              v={get(i)}
              set={(v) => set(i, v)}
              options={opt}
              all={eventFilters[i]}
            />
          ))}
          <input
            type="date"
            value={get(5)}
            onChange={(e) => set(5, e.target.value)}
          />
        </div>
        <EventTable rows={rows} />
      </Panel>
    </>
  );
}
export function Wan() {
  const [test, T] = useState("Reachability|الوصول"),
    [res, R] = useState("");
  return (
    <>
      <Panel
        title="FAR-R1 · Hub & spoke"
        action={
          <Select
            options={[
              "Reachability|الوصول",
              "VPN health|سلامة النفق",
              "Routing|التوجيه",
              "Path|المسار",
            ]}
            v={test}
            set={T}
          />
        }
      >
        <Table
          headers={[
            "Branch|الفرع",
            "WAN",
            "OSPF",
            "IPsec SA",
            "Uptime",
            "RTT",
            "Loss|الفقد",
            "User path|مسار المستخدم",
            "",
          ]}
          rows={model.wan.map((w, i) => [
            <Device name={w.site + "-R1"} />,
            <Status n={w.link ? 0 : 2} />,
            w.ospf ? "FULL" : "DOWN",
            w.vpn ? "ACTIVE" : "DOWN",
            w.uptime + " s",
            w.ok ? w.latency + " ms" : "—",
            w.loss + "%",
            <Status n={w.ok ? 0 : 2} />,
            <Btn
              onClick={() => {
                const result =
                  w.site +
                  " · " +
                  tr(test) +
                  " · " +
                  (test.startsWith("VPN")
                    ? w.vpn
                      ? "SA ACTIVE"
                      : "SA DOWN"
                    : test.startsWith("Routing")
                      ? w.ospf
                        ? "O*E2 via " +
                          ["10.20.255.1", "10.20.255.5", "10.20.255.9"][i]
                        : "OSPF DOWN"
                      : test.startsWith("Path")
                        ? w.ok
                          ? w.site + " → IPsec → FAR-R1"
                          : "BLOCKED"
                        : w.ok
                          ? w.latency + " ms · " + w.loss + "%"
                          : "UNREACHABLE");
                R(result);
                recordCheck(w.site + "-R1", result);
              }}
            >
              {tr("Test|اختبار")}
            </Btn>,
          ])}
        />
        {res && <p className="inset">{res}</p>}
      </Panel>
      <div className="split">
        <Chart wan />
        <Panel title="Connection history|سجل الاتصال">
          <EventTable
            mini
            rows={data.events
              .filter((e) => e.kind < 6 || e.kind === 17)
              .slice(0, 10)}
          />
        </Panel>
      </div>
    </>
  );
}
export function Services() {
  return (
    <>
      <Panel
        title="Service checks · FAR|فحوصات الخدمات · FAR"
        action={<small>{fmt(now)}</small>}
      >
        <Table
          headers={[
            "Service|الخدمة",
            "Host|المضيف",
            "State|الحالة",
            "RTT",
            "Site availability|إتاحة المواقع",
            "Dependent sites|المواقع التابعة",
            "",
          ]}
          rows={model.svc.map((s, i) => [
            s.name,
            <Device name={s.host} />,
            <Status n={s.ok ? 0 : 2} />,
            s.ok ? s.ms + " ms" : "—",
            s.access + "%",
            sites.join(" · "),
            <Btn onClick={() => run(s.ok ? (i < 2 ? 8 + i : 16 + i) : 17)}>
              {tr(s.ok ? "Simulate outage|محاكاة عطل" : "Restore|استعادة")}
            </Btn>,
          ])}
        />
      </Panel>
      <Panel title="History|السجل">
        <EventTable
          rows={data.events.filter(
            (e) =>
              (e.kind >= 7 && e.kind <= 9) ||
              e.kind >= 17 ||
              [1, 2, 3].includes(e.kind),
          )}
        />
      </Panel>
    </>
  );
}
export function Policy() {
  const [s, S] = useState("OPS"),
    [d, D] = useState("SRV-EXT"),
    [p, P] = useState("TCP"),
    [n, N] = useState("443");
  const [from, From] = useState("FAR"),
    [to, To] = useState("FAR"),
    [sourcePort, SP] = useState("68");
  const dhcp = d === "SRV-NET" && p === "UDP" && +n === 67;
  const [result, why] = evaluate(
    s,
    d,
    p,
    +n,
    s === "ADMIN-PC" ? "FAR" : from,
    to,
    +sourcePort,
  );
  return (
    <>
      <Panel title="Policy tester · SIM|اختبار السياسة · محاكاة">
        <div className="tools">
          {[
            [s, S, ["OPS", "FIN", "ADMIN-PC", "EXT"]],
            [d, D, policyTargets],
            [p, P, ["TCP", "UDP"]],
          ].map(([v, set, opt], i) => (
            <label key={i}>
              {tr(
                ["Source|المصدر", "Destination|الوجهة", "Protocol|البروتوكول"][
                  i
                ],
              )}
              <Select
                v={v as string}
                set={set as typeof S}
                options={opt as string[]}
              />
            </label>
          ))}
          <label>
            {tr("Destination port|منفذ الوجهة")}
            <input
              type="number"
              min="1"
              max="65535"
              value={n}
              onChange={(e) => N(e.target.value)}
            />
          </label>
          {["OPS", "FIN"].includes(s) && (
            <label>
              {tr("Source site|موقع المصدر")}
              <Select options={sites} v={from} set={From} />
            </label>
          )}
          {["OPS-PC", "FIN-PC"].includes(d) && (
            <label>
              {tr("Peer site|موقع النظير")}
              <Select options={sites} v={to} set={To} />
            </label>
          )}
          {dhcp && (
            <label>
              {tr("Source port|منفذ المصدر")}
              <input
                type="number"
                min="1"
                max="65535"
                value={sourcePort}
                onChange={(e) => SP(e.target.value)}
              />
            </label>
          )}
          <b data-policy={result}>
            {(!dhcp ||
              (+sourcePort > 0 &&
                +sourcePort <= 65535 &&
                Number.isInteger(+sourcePort))) &&
            +n > 0 &&
            +n <= 65535 &&
            Number.isInteger(+n)
              ? result + " · " + tr(why)
              : tr("Invalid port|منفذ غير صالح")}
          </b>
        </div>
        <p>
          {tr(
            "Policy intent only. EXT denotes an unsolicited session. The assignment permits DHCP for all. ADMIN-PC has a static IP and its prepared ACL lacks a DHCP permit.|تقييم السياسة فقط. EXT جلسة واردة غير مطلوبة. يتيح التكليف DHCP للجميع، بينما محطة الإدارة ثابتة العنوان وقائمتها المجهزة لا تسمح بطلب DHCP.",
          )}
        </p>
      </Panel>
      <Panel
        title="Official access matrix · p. 1|مصفوفة الوصول الرسمية · ص 1"
        action={
          <a
            className="sourceLink"
            target="_blank"
            rel="noreferrer"
            href="/assignment/1.jpg"
          >
            {tr("Original|الأصل")}
          </a>
        }
      >
        <Table
          headers={[
            "Source|المصدر",
            "Portal|البوابة",
            "Finance|المالي",
            "External|الخارجي",
            "Management|الإدارة",
            "DHCP",
            "DNS",
            "Local peers¹|نظراء محليون¹",
            "Others|الآخرون",
          ]}
          rows={["OPS", "FIN", "ADMIN-PC"].map((source) => [
            source,
            ...(
              [
                ["SRV-PORTAL", "TCP", 443, "HTTP/S"],
                ["SRV-FIN", "TCP", 443, "HTTPS"],
                ["SRV-EXT", "TCP", 443, "HTTP/S"],
                ["MGMT", "TCP", 22, "SSH"],
                ["SRV-NET", "UDP", 67, "UDP"],
                ["SRV-NET", "TCP", 53, "UDP/TCP"],
                [
                  source === "ADMIN-PC" ? "OPS-PC" : source + "-PC",
                  "TCP",
                  80,
                  "L2",
                ],
                ["OPS-PC", "UDP", 123, ""],
              ] as [string, string, number, string][]
            ).map(([target, protocol, port, label], i) => {
              const allowed =
                evaluate(
                  source,
                  target,
                  protocol,
                  port,
                  "FAR",
                  i === 7 ? "QRQ" : "FAR",
                )[0] === "ALLOW";
              return (
                <Status
                  n={allowed ? 0 : 2}
                  label={allowed ? label : "Deny|منع"}
                />
              );
            }),
          ])}
        />
        <p>
          {tr(
            "¹ Same department at the same site only. External access uses HTTP/S in the design. Apply user rules inbound at Gi0/0.10 and .20, admin at .99 and SSH on device VTY lines. NTP and Syslog are infrastructure services.|¹ يشترط تطابق القسم والموقع. الخدمة الخارجية HTTP/S حسب التصميم. تُطبق القوائم واردة على واجهتي 10 و20 والإدارة على 99 مع تقييد VTY. الوقت والسجلات لخدمات البنية التحتية.",
          )}
        </p>
      </Panel>
      <Panel
        title="ACL rules|قواعد التحكم في الوصول"
        action={<small>Stage 06 · NOT VERIFIED</small>}
      >
        <Table
          headers={[
            "Source|المصدر",
            "VLAN",
            "Destination|الوجهة",
            "Protocol|البروتوكول",
            "Port|المنفذ",
            "Action|القرار",
            "Service|الخدمة",
          ]}
          rows={policies.map(([s, d, p, n, a, w]) => [
            s,
            s
              .replace("OPS", "10")
              .replace("FIN", "20")
              .replace("ADMIN-PC", "99"),
            tr(d),
            p,
            n || "*",
            <Status n={a === "ALLOW" ? 0 : 2} label={a} />,
            tr(w),
          ])}
        />
      </Panel>
    </>
  );
}

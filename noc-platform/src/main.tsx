import React, { useState, useSyncExternalStore, useEffect } from "react";
import { redact, safeData } from "./privacy";
import { createRoot } from "react-dom/client";
import {
  Activity,
  PanelLeft,
  LayoutDashboard,
  Network,
  Server,
  Users,
  ShieldCheck,
  Route,
  ScrollText,
  ClipboardCheck,
  FileBarChart,
  FlaskConical,
  Settings,
  Info,
  Cable,
  Search,
  Sun,
  Moon,
  Bell,
  Globe,
  Maximize,
  HelpCircle,
  RefreshCw,
  Download,
  Pause,
  Radio,
  SlidersHorizontal,
} from "lucide-react";
import "@fontsource-variable/inter";
import "@fontsource/noto-sans-arabic/400.css";
import "@fontsource/noto-sans-arabic/600.css";
import "./style.css";
import "./public.css";
import {
  tr,
  data,
  model,
  now,
  prefs,
  pref,
  fmt,
  show,
  dialog,
  detail,
  go,
  page,
  boot,
  subscribe,
  snapshot,
  tick,
  toast,
  change,
  initial,
  json,
  alertMsg,
  parseWorkspace,
  paused,
  recordCheck,
  run,
  saveReports,
} from "./store";
import { scenarios } from "./model";
import {
  Assets,
  AssetEdit,
  Profile,
  Users as Endpoints,
  EvidenceView,
  validateUsers,
} from "./Assets";
import { Btn, Panel, Next, Status, Modal, Select, Severity } from "./ui";
import {
  Overview,
  Lab,
  Events,
  Wan,
  Incident,
  Policy,
  Services,
} from "./Operations";
import { ListChecks, ChartColumn, Workflow } from "lucide-react";
import { Requirements, Capacity, Decisions } from "./ReviewPages";
import { Topology } from "./Map";
import { Reports, Print, type Snapshot } from "./report";
const nav: [string, string, typeof Activity, () => React.ReactNode][] = [
  ["overview", "Operations overview|نظرة عامة", LayoutDashboard, Overview],
  ["topology", "Network topology|مخطط الشبكة", Network, Topology],
  ["devices", "Device inventory|الأجهزة والأصول", Server, Assets],
  ["wan", "WAN & VPN|الاتصالات والأنفاق", Route, Wan],
  ["services", "Network services|خدمات الشبكة", Activity, Services],
  [
    "security",
    "Security center|مركز الأمن",
    ShieldCheck,
    () => <Events security />,
  ],
  ["policy", "Access policies|سياسات الوصول", SlidersHorizontal, Policy],
  ["logs", "Event logs|سجل الأحداث", ScrollText, () => <Events />],
  ["users", "Users & endpoints|المستخدمون والأجهزة", Users, UsersPage],
  ["lab", "Simulation lab|مختبر المحاكاة", FlaskConical, Lab],
  ["reports", "Report center|مركز التقارير", FileBarChart, Reports],
  [
    "evidence",
    "Technical evidence|الأدلة التقنية",
    ClipboardCheck,
    EvidenceView,
  ],
  [
    "requirements",
    "Project Requirements|متطلبات المشروع",
    ListChecks,
    Requirements,
  ],
  ["capacity", "Capacity Planning|تخطيط السعة", ChartColumn, Capacity],
  [
    "decisions",
    "Architecture Decisions|القرارات المعمارية",
    Workflow,
    Decisions,
  ],
  ["integrations", "Integrations|التكاملات", Cable, Integrations],
  ["settings", "Settings|الإعدادات", Settings, Preferences],
  ["about", "About NEXUS|عن NEXUS", Info, About],
];
function UsersPage() {
  return <Endpoints />;
}
function Integrations() {
  return (
    <Panel title="Planned integration|تكامل مستقبلي">
      <div className="inset">
        <h2 dir="ltr">Network devices → PRTG → Data adapter → NEXUS</h2>
        <p>
          {tr(
            "The simulation provider supplies every metric today. No collector, credentials or network connection is configured.|جميع القراءات من محرك المحاكاة. لم يتم إعداد جامع بيانات أو بيانات اعتماد أو اتصال شبكي.",
          )}
        </p>
      </div>
      {[
        "Paessler PRTG Network Monitor",
        "SNMP",
        "Syslog",
        "ICMP",
        "HTTP / HTTPS",
        "REST API",
      ].map((n) => (
        <div className="setting" key={n}>
          {n}
          <small>{tr("Planned integration|تكامل مستقبلي")}</small>
        </div>
      ))}
    </Panel>
  );
}
function Preferences() {
  const switches = {
    ar: "Arabic interface|واجهة عربية",
    light: "Light theme|المظهر الفاتح",
    refresh: "Refresh every 5 seconds|تحديث كل 5 ثوانٍ",
    repeat: "Deterministic simulation|محاكاة حتمية",
    alerts: "Scenario notifications|إشعارات السيناريوهات",
    charts: "Include report charts|تضمين رسوم التقارير",
  };
  return (
    <div className="split">
      <Panel title="Preferences|التفضيلات">
        {(Object.keys(switches) as (keyof typeof switches)[]).map((k) => (
          <label className="setting" key={k}>
            {tr(switches[k])}
            <input
              type="checkbox"
              checked={prefs[k]}
              onChange={() => pref({ [k]: !prefs[k] })}
            />
          </label>
        ))}
        <div className="setting">
          {tr("Time zone|المنطقة الزمنية")}
          <Select
            options={["Asia/Riyadh", "UTC"]}
            v={prefs.zone}
            set={(zone) => pref({ zone })}
          />
        </div>
      </Panel>
      <Panel title="Workspace|مساحة العمل">
        <p>
          {tr(
            "Local records, attachments, simulation sessions and users. Reports and preferences stay separate.|البيانات المحلية والمرفقات والجلسات والمستخدمون. تحفظ التقارير والتفضيلات بشكل منفصل.",
          )}
        </p>
        <div className="stack inset">
          <Btn onClick={() => json("NEXUS-workspace", data)}>
            <Download />
            {tr("Export workspace|تصدير مساحة العمل")}
          </Btn>
          <label className="button">
            {tr("Import workspace|استيراد مساحة العمل")}
            <input
              type="file"
              hidden
              accept=".json"
              onChange={async (e) => {
                try {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const d = parseWorkspace(JSON.parse(await file.text()));
                  if (validateUsers(d.users, [], d.extra).some(Boolean))
                    throw Error();
                  if (
                    confirm(
                      tr("Replace current workspace?|استبدال مساحة العمل؟"),
                    )
                  )
                    change(d);
                } catch {
                  alertMsg("Invalid workspace|مساحة عمل غير صالحة");
                }
              }}
            />
          </label>
          <Btn
            onClick={async () => {
              if (
                confirm(
                  tr(
                    "Reset demo data and report history?|إعادة ضبط البيانات وحذف سجل التقارير؟",
                  ),
                )
              ) {
                await saveReports([]);
                change(initial());
                pref({ filters: {} });
              }
            }}
          >
            {tr("Reset demo data|إعادة ضبط البيانات")}
          </Btn>
        </div>
      </Panel>
    </div>
  );
}
function About() {
  return (
    <>
      <Panel title="NEXUS |عن المنصة">
        <div className="inset">
          <h2 dir="ltr">NEXUS · Network & Security Operations Platform</h2>
          <p>
            {tr(
              "An offline proof of concept for practicing triage and recovery across a headquarters and three branches. The model links OSPF, IPsec, VLANs, PAT and security controls to operational reporting. React, TypeScript and IndexedDB keep the demo local. A future monitoring adapter can supply measured telemetry.|نموذج تجريبي محلي للتدرب على تشخيص الأعطال واستعادة الاتصال بين مقر وثلاثة فروع. يربط نموذج الشبكة التوجيه والتشفير وتقسيم الشبكات وترجمة العناوين وضوابط الحماية بالتقارير التشغيلية. يعتمد على React وTypeScript وIndexedDB ويدعم التوسع مستقبلاً عبر موصل مراقبة.",
            )}
          </p>
        </div>
        <div className="setting">{tr("Project team|فريق المشروع")}</div>
        <div className="team">
          {["مشعل الجذمي", "محمد العسيري"].map((s, i) => (
            <div key={s}>
              <h2>{s}</h2>
              {i ? "Mohammed Al-Asiri" : "Meshal Al-Jathmi"}
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Acknowledgments|الشكر والتقدير">
        <p>
          {tr(
            "The NEXUS team extends its sincere gratitude for the guidance, supervision and opportunity to learn through practical work.|يتقدم فريق NEXUS بخالص الشكر والتقدير على الدعم والتوجيه والإشراف، وإتاحة فرصة التعلم والتطبيق العملي.",
          )}
        </p>
      </Panel>
    </>
  );
}
function Palette() {
  const [q, Q] = useState(""),
    match = (s: string) => s.toLowerCase().includes(q.toLowerCase());
  const results = [
    ...nav
      .filter(([p, n]) => match(p + n))
      .map(([p, n, I]) => ({ name: tr(n), I, fn: () => go(p) })),
    ...model.devices
      .filter((d) => match(d.name + d.ip))
      .map((d) => ({
        name: d.name + " · " + d.ip,
        I: Server,
        fn: () => show("device", d.name),
      })),
    ...data.events
      .filter((e) => match(e.id + e.action))
      .map((e) => ({
        name: e.id + " · " + tr(e.action),
        I: Activity,
        fn: () => show("incident", e.id),
      })),
  ];
  return (
    <Modal title="Quick search|بحث سريع">
      <input
        autoFocus
        type="search"
        value={q}
        onChange={(e) => Q(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            results[0]?.fn();
          }
        }}
        placeholder={tr(
          "Page, device, address or incident|صفحة أو جهاز أو عنوان أو حادثة",
        )}
      />
      <div className="stack">
        {results.slice(0, 30).map(({ name, I, fn }) => (
          <Btn cls="text" onClick={fn} key={name}>
            <I />
            {name}
          </Btn>
        ))}
        {!results.length && tr("No results|لا توجد نتائج")}
      </div>
    </Modal>
  );
}
function Dialog() {
  if (dialog === "device") return <Profile key={detail} />;
  if (dialog === "incident") return <Incident />;
  if (dialog === "asset") return <AssetEdit />;
  if (dialog === "search") return <Palette />;
  if (dialog === "notifications")
    return (
      <Modal title="Notifications|الإشعارات">
        {model.open.map((e) => (
          <Btn cls="text" key={e.id} onClick={() => show("incident", e.id)}>
            <Severity n={e.level} />
            {tr(scenarios[e.kind][0])} · {e.device}
          </Btn>
        ))}
        {!model.open.length && tr("No open incidents|لا توجد حوادث مفتوحة")}
        <Next to="security" />
      </Modal>
    );
  return (
    <Modal title="Operations guide|دليل التشغيل">
      <p>
        {tr(
          "Ctrl + K opens search. Use the lab to run one scenario at a time. Select an event to investigate. Restoring connectivity preserves incident history.|يفتح Ctrl + K البحث. شغّل سيناريو واحداً في المختبر. اختر الحدث للتحقيق. استعادة الاتصال تحفظ سجل الحادثة.",
        )}
      </p>
      <p>
        {tr(
          "Health penalizes unreachable sites, devices, services, packet loss, latency and CPU. Security deducts 16 per missing tunnel and twice the severity of each open incident.|تتأثر الصحة بتعذر الوصول للمواقع والأجهزة والخدمات والفقد والتأخير والمعالج. يخصم الأمن 16 لكل نفق متوقف وضعف درجة خطورة كل حادثة مفتوحة.",
        )}
      </p>
      <Next to="lab" />
    </Modal>
  );
}
function App() {
  useSyncExternalStore(subscribe, snapshot);
  const { ar, light, collapsed } = prefs,
    [mobile, M] = useState(false);
  const [, name, , Page] = nav.find((n) => n[0] === page)!;
  document.documentElement.dir = ar ? "rtl" : "ltr";
  document.documentElement.lang = ar ? "ar" : "en";
  document.documentElement.className = light ? "light" : "";
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show("search");
      }
      if (e.key === "Escape") M(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const info: Record<number, string> = {
    0: "Monitoring|المراقبة",
    5: "Security & access|الأمن والوصول",
    9: "Workspace|مساحة العمل",
    12: "Engineering review|المراجعة الهندسية",
  };
  const reviewing = [
    "requirements",
    "capacity",
    "decisions",
    "evidence",
    "reports",
    "policy",
  ].includes(page);
  const healthy =
    model.metrics.health >= 95 && !model.devices.some((d) => d.status);
  return (
    <div
      className={
        "app " + (collapsed ? "collapsed " : "") + (mobile ? "mobile" : "")
      }
    >
      {mobile && <div className="back" onClick={() => M(false)} />}
      <aside>
        <div className="brand" dir="ltr">
          <img src={import.meta.env.BASE_URL + "n.svg"} alt="NEXUS" />
          <strong>NEXUS</strong>
        </div>
        <nav>
          {nav.map(([key, n, I], i) => (
            <React.Fragment key={key}>
              {info[i] && <small>{tr(info[i])}</small>}
              {i === 16 && <hr />}
              <Btn
                id={key}
                cls={page === key ? "active" : ""}
                title={n}
                onClick={() => {
                  M(false);
                  go(key);
                }}
              >
                <I />
                <span>{tr(n)}</span>
                {key === "security" && !!model.open.length && (
                  <em>{model.open.length}</em>
                )}
              </Btn>
            </React.Fragment>
          ))}
        </nav>
        <div className="sidefoot">
          <Radio />
          <span>{tr("Simulation mode|وضع المحاكاة")}</span>
        </div>
      </aside>
      <main>
        <div className="public-notice">
          <a href={import.meta.env.BASE_URL}>
            {tr("Project home|رئيسية المشروع")}
          </a>
          <span>
            {tr(
              "SIMULATED · Browser-only demo. No connection to university devices. Use fictional data only.|محاكاة · تجربة داخل المتصفح دون اتصال بأجهزة الجامعة. استخدم بيانات وهمية فقط.",
            )}
          </span>
        </div>
        <header>
          <div className="row">
            <Btn
              cls="text"
              title="Menu|القائمة"
              onClick={() =>
                window.innerWidth <= 900
                  ? M(!mobile)
                  : pref({ collapsed: !collapsed })
              }
            >
              <PanelLeft />
            </Btn>
            <span className="crumb">NEXUS NOC</span>
            <span className="crumb">/</span>
            <b>{tr(name)}</b>
          </div>
          <div className="row">
            <Btn cls="cmd" onClick={() => show("search")}>
              <Search />
              <span>{tr("Search|بحث")}</span>
              <kbd>Ctrl K</kbd>
            </Btn>
            <Btn
              title="Language|اللغة"
              id="language"
              cls="text"
              onClick={() => pref({ ar: !ar })}
            >
              <Globe />
              {ar ? "EN" : "عربي"}
            </Btn>
            <Btn
              title="Theme|المظهر"
              cls="text"
              id="theme"
              onClick={() => pref({ light: !light })}
            >
              {light ? <Moon /> : <Sun />}
            </Btn>
            <Btn
              title="Fullscreen|ملء الشاشة"
              cls="text fullscreen"
              onClick={() =>
                document.fullscreenElement
                  ? document.exitFullscreen()
                  : document.documentElement.requestFullscreen()
              }
            >
              <Maximize />
            </Btn>
            <Btn
              title="Notifications|الإشعارات"
              cls={"text bell " + (model.open.length ? "new" : "")}
              onClick={() => show("notifications")}
            >
              <Bell />
            </Btn>
            <Btn
              title="Help|مساعدة"
              cls="text help"
              onClick={() => show("help")}
            >
              <HelpCircle />
            </Btn>
          </div>
        </header>
        <div className="content">
          <div className="between title">
            <div>
              <div className="row">
                <h1>{tr(name)}</h1>
                {page === "overview" && (
                  <Status
                    n={healthy ? 0 : 1}
                    label={
                      healthy ? "Operational|تعمل بكفاءة" : "Degraded|متأثرة"
                    }
                  />
                )}
              </div>
              <small className="row">
                <span>
                  {tr(
                    reviewing
                      ? (
                          {
                            requirements:
                              "Assignment · Evidence review|التكليف · مراجعة الأدلة",
                            capacity: "Design calculation|حسابات التصميم",
                            decisions: "Design review|مراجعة التصميم",
                            evidence: "Historical records|سجلات تاريخية",
                            reports: "Source per report|المصدر حسب التقرير",
                            policy:
                              "Official policy · Simulation|السياسة الرسمية · محاكاة",
                          } as Record<string, string>
                        )[page]
                      : "Simulated telemetry|بيانات محاكاة",
                  )}
                </span>{" "}
                ·{" "}
                <bdi>
                  {fmt(now, true)} · {prefs.zone}
                </bdi>
              </small>
            </div>
            <div className="row">
              {!reviewing && (
                <Btn
                  title="Auto refresh|التحديث التلقائي"
                  onClick={() => pref({ refresh: !prefs.refresh })}
                >
                  {prefs.refresh ? <RefreshCw /> : <Pause />}
                  {prefs.refresh ? "5s" : tr("Paused|متوقف")}
                </Btn>
              )}
              {page === "overview" && (
                <Btn cls="primary" onClick={() => go("lab")}>
                  <FlaskConical />
                  {tr("Run simulation|تشغيل محاكاة")}
                </Btn>
              )}
            </div>
          </div>
          {((data.run.kind !== 0 && data.run.kind !== 17) || !!paused) && (
            <div className="between banner">
              <span>
                {paused ? tr("Paused · |متوقف مؤقتاً · ") : ""}
                {tr(scenarios[data.run.kind][0])} · {data.sessions[0]?.site}
              </span>
              <Btn onClick={() => run(17)}>
                {tr("Restore normal|استعادة الشبكة")}
              </Btn>
            </div>
          )}
          <Page key={page} />
        </div>
      </main>
      {dialog && <Dialog />}
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </div>
  );
}
declare global {
  interface Window {
    printSnapshot?: Snapshot;
  }
}
const root = createRoot(document.getElementById("root")!);
if (window.printSnapshot) {
  document.documentElement.className = "light";
  root.render(<Print s={safeData(window.printSnapshot)} />);
} else {
  document.addEventListener(
    "input",
    (e) => {
      const el = e.target;
      if (
        el instanceof HTMLTextAreaElement ||
        (el instanceof HTMLInputElement && ["text", "search"].includes(el.type))
      ) {
        const clean = redact(el.value);
        if (clean !== el.value) {
          el.value = clean;
          alertMsg("Sensitive text removed|تم حجب النص الحساس");
        }
      }
    },
    true,
  );
  boot().then(() => {
    const readHash = () => {
      const p = location.hash.slice(1);
      if (nav.some((n) => n[0] === p)) go(p);
    };
    readHash();
    window.addEventListener("hashchange", readHash);
    root.render(<App />);
    let count = 0;
    setInterval(() => {
      if (!prefs.refresh || paused) return;
      if (++count % 6 === 0) {
        const w = model.wan[(count / 6) % 3];
        recordCheck(
          w.site + "-R1",
          w.ok
            ? "Encrypted path checked|تم فحص المسار المشفر"
            : "User path unavailable|مسار المستخدم غير متاح",
        );
      } else tick();
    }, 5000);
  });
}

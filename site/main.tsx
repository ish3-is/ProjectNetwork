import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowDown,
  Moon,
  Sun,
  Menu,
  X,
  ArrowLeft,
  ArrowRight,
  Network,
  ExternalLink,
} from "lucide-react";
import "@fontsource-variable/inter";
import "@fontsource/noto-sans-arabic/400.css";
import "@fontsource/noto-sans-arabic/600.css";
import {
  base,
  sites,
  evaluate,
  policyTargets,
  inv,
  topologyLinks,
} from "../noc-platform/src/model";
import { capacity, total } from "../noc-platform/src/review";
import {
  decisions,
  evidence,
  protocols,
  roadmap,
  slides,
  siteNames,
  text,
} from "./content";
import "./style.css";
const url = import.meta.env.BASE_URL;
const nav = [
  ["architecture", "Architecture|المعمارية"],
  ["addressing", "Addressing|العنونة"],
  ["security", "Security|الأمن"],
  ["decisions", "Decisions|القرارات"],
  ["validation", "Validation|التحقق"],
  ["library", "Library|المكتبة"],
];
function App() {
  const [ar, A] = useState(
    () => localStorage.getItem("nexus-public-language") !== "en",
  );
  const [light, L] = useState(
    () => localStorage.getItem("nexus-public-theme") === "light",
  );
  const [menu, M] = useState(false),
    [site, S] = useState("FAR"),
    [growth, G] = useState(25),
    [scope, Scope] = useState("all");
  const [source, Source] = useState("FIN"),
    [target, Target] = useState("SRV-FIN"),
    [protocol, Protocol] = useState("TCP"),
    [port, Port] = useState(443),
    [from, From] = useState("FAR"),
    [to, To] = useState("FAR");
  const [slide, Slide] = useState(-1);
  useEffect(() => {
    const dialog = document.querySelector<HTMLDialogElement>(".slide-dialog");
    if (slide >= 0 && dialog && !dialog.open) dialog.showModal();
  }, [slide]);
  const t = (s: string) => text(s, ar);
  useEffect(() => {
    document.documentElement.lang = ar ? "ar" : "en";
    document.documentElement.dir = ar ? "rtl" : "ltr";
    document.documentElement.dataset.theme = light ? "light" : "dark";
    localStorage.setItem("nexus-public-language", ar ? "ar" : "en");
    localStorage.setItem("nexus-public-theme", light ? "light" : "dark");
  }, [ar, light]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.15 },
    );
    document
      .querySelectorAll(
        ".section-heading > *, .protocols article, .roadmap article",
      )
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        Slide(-1);
        M(false);
      }
      if (slide >= 0 && e.key === "ArrowRight")
        Slide(Math.min(slides.length - 1, slide + 1));
      if (slide >= 0 && e.key === "ArrowLeft") Slide(Math.max(0, slide - 1));
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [slide]);
  const c = capacity.filter((n) => n.site === site),
    staff = c.reduce((n, r) => n + r.count, 0);
  const chosen = base.filter((d) => d.site === site);
  const result = evaluate(source, target, protocol, port, from, to);
  const calc = capacity.map((n) => ({
    ...n,
    required:
      (n.count ? Math.ceil(n.count * (1 + growth / 100)) : n.devices) + 1,
  }));
  const projected = calc
    .filter((n) => n.count)
    .reduce((sum, n) => sum + n.required - 1, 0);
  function Topology() {
    return (
      <div className="topology-art" data-ui="true">
        <div className="diagram-title">
          <span>
            {t("Four-site logical topology|المخطط المنطقي للمواقع الأربعة")}
          </span>
          <span>Hub & Spoke</span>
        </div>
        <svg
          viewBox="0 0 700 425"
          role="img"
          aria-label={t(
            "FAR connects QRQ, MHL and MHY to the security perimeter|يربط FAR الفروع QRQ وMHL وMHY بحافة الأمن",
          )}
        >
          <defs>
            <pattern
              id="dots"
              width="28"
              height="28"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="1" cy="1" r="1" fill="currentColor" opacity=".12" />
            </pattern>
          </defs>
          <rect width="700" height="425" fill="url(#dots)" />
          <g className="diagram-lines">
            <path d="M350 145V83M350 235L120 320M350 235V320M350 235L580 320" />
            <path
              className="selected-path"
              d={
                site === "QRQ"
                  ? "M350 145V235L120 320"
                  : site === "MHL"
                    ? "M350 145V320"
                    : site === "MHY"
                      ? "M350 145V235L580 320"
                      : "M350 145V83"
              }
            />
          </g>
          <rect
            className="perimeter"
            x="165"
            y="25"
            width="370"
            height="58"
            rx="4"
          />
          <text x="350" y="48" textAnchor="middle" className="svg-label">
            ZBF → PAT / IPS → ISP
          </text>
          <text x="350" y="68" textAnchor="middle" className="svg-note">
            FAR-R1-FW · FAR-EDGE
          </text>
          {[
            ["FAR", 350, 190],
            ["QRQ", 120, 350],
            ["MHL", 350, 350],
            ["MHY", 580, 350],
          ].map(([id, x, y]) => (
            <g
              key={id}
              className={"site-node " + (id === site ? "selected" : "")}
              role="button"
              tabIndex={0}
              aria-label={String(id)}
              aria-pressed={site === id}
              onClick={() => S(String(id))}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  S(String(id));
                }
              }}
            >
              <rect
                x={Number(x) - 60}
                y={Number(y) - 40}
                width="120"
                height="80"
                rx="4"
              />
              <text
                x={x}
                y={Number(y) - 2}
                textAnchor="middle"
                className="node-id"
              >
                {id}
              </text>
              <text
                x={x}
                y={Number(y) + 22}
                textAnchor="middle"
                className="svg-note"
              >
                {t(
                  id === "FAR"
                    ? "HQ · Routing|مقر · توجيه"
                    : "Branch · VPN|فرع · VPN",
                )}
              </text>
            </g>
          ))}
          <text x="370" y="277" className="svg-note">
            OSPF / IPsec
          </text>
        </svg>
        <div className="diagram-foot">
          <span>
            <i />
            {t("Design relationships|علاقات التصميم")}
          </span>
          <span>{t("Not live telemetry|ليست قراءات حية")}</span>
        </div>
      </div>
    );
  }
  return (
    <>
      <a className="skip" href="#main">
        {t("Skip to content|انتقل للمحتوى")}
      </a>
      <header className="site-header">
        <a className="wordmark" href="#main" aria-label="NEXUS">
          <img src={url + "n.svg"} alt="" />
          NEXUS
        </a>
        <nav
          className={menu ? "opened" : ""}
          aria-label={t("Main navigation|التنقل الرئيسي")}
        >
          {nav.map(([id, label]) => (
            <a key={id} href={"#" + id} onClick={() => M(false)}>
              {t(label)}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button
            data-testid="language"
            onClick={() => A(!ar)}
            lang={ar ? "en" : "ar"}
          >
            {ar ? "EN" : "عربي"}
          </button>
          <button
            data-testid="theme"
            onClick={() => L(!light)}
            aria-label={t("Switch theme|تغيير المظهر")}
          >
            {light ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <a className="noc-link" href={url + "noc/"}>
            NOC <ArrowUpRight size={16} />
          </a>
          <button
            className="menu-button"
            onClick={() => M(!menu)}
            aria-expanded={menu}
            aria-label={t("Menu|القائمة")}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main id="main">
        <section className="hero wrap">
          <div className="hero-copy">
            <h1>{t("Networks, engineered.|شبكاتٌ بهندسة واعية.")}</h1>
            <p className="hero-intro">
              {t(
                "NEXUS brings four sites into one network architecture—with explicit security boundaries, traceable decisions and an operations center you can explore.|يجمع NEXUS أربعة مواقع في معمارية شبكية واحدة، بحدود أمن واضحة وقرارات موثّقة ومركز عمليات يمكنك تجربته.",
              )}
            </p>
            <a className="primary-link" href={url + "noc/"}>
              {t("Explore the NOC|جرّب منصة NOC")}
              <ArrowUpRight size={21} />
            </a>
            <p className="hero-note">
              {t(
                "Independent training project. All public monitoring is simulated; no university devices are connected.|مشروع تدريبي مستقل. كل بيانات المراقبة العامة محاكاة دون اتصال بأجهزة الجامعة.",
              )}
            </p>
            <a className="text-link" href="#architecture">
              {t("Read the engineering story|استكشف تفاصيل الهندسة")}
              <ArrowDown size={17} />
            </a>
          </div>
          <Topology />
        </section>
        <section
          className="facts wrap"
          aria-label={t("Project statistics|إحصائيات المشروع")}
        >
          {[
            [sites.length, "Sites|مواقع"],
            [base.length, "Modeled devices¹|أجهزة النموذج¹"],
            [total("current"), "Planned users|مستخدمون مخططون"],
            [inv.subnets.length, "VLAN subnets|شبكات VLAN"],
          ].map(([n, label]) => (
            <div key={String(label)}>
              <strong>{n}</strong>
              <span>{t(String(label))}</span>
            </div>
          ))}
          <p>
            ¹{" "}
            {t(
              "25 devices in the baseline inventory, plus the operator-confirmed firewall role. Nine client icons represent 75 planned users. Counts are design/model totals.|25 جهازاً في الجرد الأساسي، إضافة إلى دور الجدار الذي أكده المشغّل. تمثل تسعة أجهزة عميلة 75 مستخدماً مخططاً. الأعداد تخص التصميم والنموذج.",
            )}
          </p>
        </section>
        <section className="wrap chapter" id="architecture">
          <div className="section-heading">
            <h2>{t("One hub. Clear boundaries.|مقر واحد وحدود واضحة.")}</h2>
            <p>
              {t(
                "Follow a branch to headquarters, then separate routing, firewall and edge responsibilities.|تتبّع مسار الفرع إلى المقر، ثم تعرّف مسؤوليات التوجيه والجدار والحافة.",
              )}
            </p>
          </div>
          <div className="architecture-grid" data-ui="true">
            <div>
              <div
                className="site-tabs"
                role="group"
                aria-label={t("Choose a site|اختر موقعاً")}
              >
                {sites.map((s) => (
                  <button
                    key={s}
                    aria-pressed={s === site}
                    onClick={() => S(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <h3>{t(siteNames[sites.indexOf(site)])}</h3>
              <p>
                {t("Address block|كتلة العناوين")}:{" "}
                <bdi>
                  {"10.20." + [10, 20, 30, 40][sites.indexOf(site)] + ".0/24"}
                </bdi>
              </p>
              <div className="site-counts">
                <span>
                  <b>{staff}</b>
                  {t("planned users|مستخدمون مخططون")}
                </span>
                <span>
                  <b>{chosen.length}</b>
                  {t("modeled devices|أجهزة النموذج")}
                </span>
                <span>
                  <b>{c.length}</b>
                  {t("VLAN subnets|شبكات VLAN")}
                </span>
              </div>
              <div className="asset-list">
                {chosen.map((d) => (
                  <div key={d.name}>
                    <bdi>{d.name}</bdi>
                    <span>
                      {t(
                        (
                          {
                            Router: "Router|موجه",
                            Switch: "Switch|مبدّل",
                            Server: "Server|خادم",
                            Client: "Client|عميل",
                          } as Record<string, string>
                        )[d.type],
                      )}
                    </span>
                    <bdi>{d.ip || t("Not evidenced|غير مثبت")}</bdi>
                  </div>
                ))}
              </div>
            </div>
            <div className="path-story">
              <h3>{t("The packet path|رحلة الحزمة")}</h3>
              <ol>
                {[
                  ["FAR-R1", "Routing & branch VPN|التوجيه وأنفاق الفروع"],
                  ["FAR-R1-FW", "Zone-based firewall|الجدار الناري ذو المناطق"],
                  ["FAR-EDGE", "PAT & IPS|ترجمة العناوين ومنع التسلل"],
                  [
                    "ISP-R1",
                    "External laboratory network|شبكة المختبر الخارجية",
                  ],
                ].map(([id, role]) => (
                  <li key={id}>
                    <bdi>{id}</bdi>
                    <span>{t(role)}</span>
                  </li>
                ))}
              </ol>
              <p>
                {t(
                  "Functional order, not final addressing. The previous direct transit /30 does not establish either new firewall link.|ترتيب وظيفي وليس عنونة نهائية. لا يثبت نطاق /30 للعبور المباشر السابق أياً من رابطَي الجدار الجديدين.",
                )}
              </p>
              <details>
                <summary>
                  {t(
                    "Physical cabling and interfaces|التوصيلات والمنافذ المادية",
                  )}
                </summary>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        {[
                          "From|من",
                          "Interface|المنفذ",
                          "To|إلى",
                          "Interface|المنفذ",
                        ].map((x, i) => (
                          <th key={i}>{t(x)}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {topologyLinks
                        .filter(
                          (l) =>
                            l.a === site + "-R1" ||
                            l.b === site + "-R1" ||
                            (site === "FAR" &&
                              (l.a === "FAR-R1-FW" || l.b === "FAR-R1-FW")),
                        )
                        .map((l, i) => (
                          <tr key={i}>
                            {[l.a, l.a_if, l.b, l.b_if].map((v, j) => (
                              <td key={j}>
                                <bdi>{v}</bdi>
                              </td>
                            ))}
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
                <p>
                  {t(
                    "Branch serial ends are DCE at 2,000,000; connected FAR ends are DTE. Firewall interfaces remain unaccepted in this public model.|نهايات الفروع التسلسلية DCE بتوقيت 2,000,000، ونهايات FAR المتصلة DTE. منافذ الجدار غير معتمدة في هذا النموذج العام.",
                  )}
                </p>
              </details>
            </div>
          </div>
        </section>
        <section className="capacity-section" id="addressing">
          <div className="wrap">
            <div className="section-heading">
              <h2>
                {t("Capacity, down to the address.|السعة حتى آخر عنوان.")}
              </h2>
              <p>
                {t(
                  "Change the growth assumption and inspect every subnet. These are calculations, not connectivity tests.|غيّر افتراض النمو وافحص كل شبكة فرعية. هذه حسابات وليست اختبارات اتصال.",
                )}
              </p>
            </div>
            <div className="capacity-tools">
              <label>
                {t("User growth|نمو المستخدمين")} <b>{growth}%</b>
                <input
                  aria-label={t("User growth|نمو المستخدمين")}
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={growth}
                  onChange={(e) => G(Number(e.target.value))}
                />
              </label>
              <div className="capacity-total">
                <strong>{projected}</strong>
                <span>
                  {t(
                    "users after per-department rounding|مستخدماً بعد التقريب لكل قسم",
                  )}
                </span>
              </div>
              <label>
                {t("Site|الموقع")}
                <select
                  aria-label={t(
                    "Filter addressing by site|تصفية العنونة حسب الموقع",
                  )}
                  value={scope}
                  onChange={(e) => Scope(e.target.value)}
                >
                  <option value="all">{t("All sites|جميع المواقع")}</option>
                  {sites.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="table-scroll">
              <table className="capacity-table">
                <thead>
                  <tr>
                    {[
                      "Site / VLAN|الموقع / VLAN",
                      "Subnet|الشبكة",
                      "Gateway|البوابة",
                      "Users now|المستخدمون الآن",
                      "Required¹|المطلوب¹",
                      "Usable|المتاح",
                      "Spare|الفائض",
                    ].map((h) => (
                      <th key={h}>{t(h)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {calc
                    .filter((n) => scope === "all" || n.site === scope)
                    .map((n) => (
                      <tr key={n.cidr}>
                        <td>
                          <bdi>
                            {n.site} · {n.department}
                          </bdi>
                        </td>
                        <td>
                          <bdi>{n.cidr}</bdi>
                        </td>
                        <td>
                          <bdi>{n.gateway}</bdi>
                        </td>
                        <td className="num">{n.count || "—"}</td>
                        <td className="num">{n.required}</td>
                        <td className="num">{n.usable}</td>
                        <td
                          className={
                            "num " + (n.usable - n.required <= 0 ? "risk" : "")
                          }
                        >
                          {n.usable - n.required}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <p className="caption">
              ¹{" "}
              {t(
                "ceil(users × (1 + growth)) + one gateway; infrastructure uses its modeled host count. Usable addresses = 2^(32 − prefix) − 2. At 25%, MHL OPS and MHY FIN have zero spare addresses.|تقريب المستخدمين × (1 + النمو) إلى الأعلى، ثم إضافة بوابة واحدة؛ تستخدم البنية التحتية عدد مضيفي النموذج. العناوين المتاحة = 2^(32 − طول البادئة) − 2. عند 25٪ لا يتبقى فائض لعمليات المحالة ومالية محايل.",
              )}
            </p>
            <p>
              {t("Fifth-site reserve|حجز الموقع الخامس")}:{" "}
              <bdi>10.20.50.0/24</bdi> ·{" "}
              {t("WAN parent allocation|كتلة تخصيص WAN")}:{" "}
              <bdi>10.20.255.0/24</bdi> ·{" "}
              {t(
                "144 planned access ports; 101 required after growth including four HQ service/admin endpoints.|144 منفذ وصول مخططاً؛ المطلوب بعد النمو 101 شاملاً أربعة أطراف خوادم وإدارة في المقر.",
              )}
            </p>
          </div>
        </section>
        <section className="wrap chapter" id="security">
          <div className="section-heading">
            <h2>{t("Security at every boundary.|الأمن عند كل حد.")}</h2>
            <p>
              {t(
                "A policy model makes intent inspectable. Acceptance still requires device evidence and both allowed and denied traffic tests.|يجعل نموذج السياسة الهدف قابلاً للفحص. ويبقى القبول مشروطاً بأدلة الأجهزة واختبارات حركة السماح والمنع.",
              )}
            </p>
          </div>
          <div className="security-grid">
            <div className="control-layers">
              {[
                [
                  "Access layer|طبقة الوصول",
                  "DHCP Snooping · Port Security · BPDU Guard",
                ],
                [
                  "Segmentation|التقسيم",
                  "VLAN 10 / 20 / 50 / 99 · Parking 999",
                ],
                ["Traffic policy|سياسة الحركة", "Extended ACL · Default deny"],
                [
                  "Site boundary|حدود الموقع",
                  "IPsec · OSPF control-plane continuity",
                ],
                [
                  "Perimeter & management|الحافة والإدارة",
                  "ZBF · PAT · IPS · SSH · NTP · Syslog",
                ],
              ].map(([label, detail]) => (
                <div key={label}>
                  <h3>{t(label)}</h3>
                  <bdi>{detail}</bdi>
                </div>
              ))}
            </div>
            <div className="policy-lab" data-ui="true">
              <h3>{t("Access policy explorer|مستكشف سياسة الوصول")}</h3>
              <p>
                {t(
                  "Design simulation · no packets are sent.|محاكاة تصميم · لا تُرسل حزم.",
                )}
              </p>
              <div className="policy-fields">
                {[
                  [
                    t("Source role|دور المصدر"),
                    source,
                    Source,
                    ["OPS", "FIN", "ADMIN-PC", "EXT"],
                  ],
                  [t("Destination|الوجهة"), target, Target, policyTargets],
                  [t("Source site|موقع المصدر"), from, From, sites],
                  [t("Destination site|موقع الوجهة"), to, To, sites],
                  [
                    t("Protocol|البروتوكول"),
                    protocol,
                    Protocol,
                    ["TCP", "UDP"],
                  ],
                ].map(([label, value, set, values]) => (
                  <label key={String(label)}>
                    {String(label)}
                    <select
                      aria-label={String(label)}
                      value={String(value)}
                      onChange={(e) =>
                        (set as (s: string) => void)(e.target.value)
                      }
                    >
                      {(values as string[]).map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                ))}
                <label>
                  {t("Destination port|منفذ الوجهة")}
                  <input
                    aria-label={t("Destination port|منفذ الوجهة")}
                    type="number"
                    min="1"
                    max="65535"
                    value={port}
                    onChange={(e) => Port(Number(e.target.value))}
                  />
                </label>
              </div>
              <output
                className={
                  "policy-result " + (result[0] === "ALLOW" ? "allow" : "deny")
                }
              >
                <strong>
                  {t(
                    result[0] === "ALLOW"
                      ? "ALLOW|سماح"
                      : result[0] === "DENY"
                        ? "DENY|منع"
                        : "NOT VERIFIED|غير متحقق",
                  )}
                </strong>
                <span>{t(String(result[1]))}</span>
              </output>
              <a className="text-link" href={url + "noc/#policy"}>
                {t("Open the full matrix|افتح المصفوفة الكاملة")}
                <ArrowUpRight size={18} />
              </a>
            </div>
          </div>
          <div className="protocols">
            {protocols.map(([title, body]) => (
              <article key={title}>
                <h3>
                  <bdi>{title}</bdi>
                </h3>
                <p>{t(body)}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="wrap chapter" id="decisions">
          <div className="section-heading">
            <h2>{t("Decisions with a record.|قرارات لها سجل.")}</h2>
            <p>
              {t(
                "Alternatives, constraints and unresolved acceptance gates are part of the engineering story.|البدائل والقيود وشروط القبول المعلقة جزء من القصة الهندسية.",
              )}
            </p>
          </div>
          <div className="decision-list">
            {decisions.map(([id, title, body, alternative]) => (
              <details key={id}>
                <summary>
                  <bdi>{id}</bdi>
                  <h3>{t(title)}</h3>
                  <span>+</span>
                </summary>
                <div>
                  <p>{t(body)}</p>
                  <p>{t(alternative)}</p>
                </div>
              </details>
            ))}
          </div>
          <div className="dh-comparison">
            <h3>{t("DH Group 5 / Group 14|مجموعتا DH 5 و14")}</h3>
            <p>
              {t(
                "Diffie–Hellman contributes key-agreement material to IKE. This comparison records parameters, compatibility and compliance; it does not equate the two profiles.|يساهم Diffie–Hellman بمادة اتفاق المفاتيح في IKE. تسجل المقارنة المعلمات والتوافق والامتثال، ولا تعتبر الملفين متكافئين.",
              )}
            </p>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>{t("Property|الخاصية")}</th>
                    <th>Group 5</th>
                    <th>Group 14</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>{t("MODP parameter size|حجم معلمة MODP")}</th>
                    <td dir="ltr">1536-bit</td>
                    <td dir="ltr">2048-bit</td>
                  </tr>
                  <tr>
                    <th>{t("Tested simulator|المحاكي المختبَر")}</th>
                    <td>{t("Offered in tested 2911|متاح في 2911 المختبَر")}</td>
                    <td>
                      {t(
                        "Not offered in tested image|غير متاح في الصورة المختبَرة",
                      )}
                    </td>
                  </tr>
                  <tr>
                    <th>{t("Assignment compliance|مطابقة التكليف")}</th>
                    <td>
                      {t("Does not meet Group 14+|لا يحقق Group 14 فأعلى")}
                    </td>
                    <td>{t("Assignment minimum|الحد الأدنى للتكليف")}</td>
                  </tr>
                  <tr>
                    <th>
                      {t("IKEv2 guidance, RFC 8247|إرشادات IKEv2 في RFC 8247")}
                    </th>
                    <td>SHOULD NOT</td>
                    <td>MUST</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="caption">
              {t(
                "The lab pilot uses IKEv1; RFC 8247 is an IKEv2 interoperability reference, not certification of this lab. Production requires an approved profile and supported implementation.|تستخدم التجربة IKEv1؛ وRFC 8247 مرجع توافق لـ IKEv2 وليس شهادة للمختبر. يتطلب الإنتاج ملفاً معتمداً وتنفيذاً مدعوماً.",
              )}{" "}
              <a
                href="https://www.rfc-editor.org/rfc/rfc8247.html#section-2.4"
                target="_blank"
                rel="noreferrer"
              >
                RFC 8247 §2.4 <ExternalLink size={12} />
              </a>
            </p>
          </div>
        </section>
        <section className="validation-section" id="validation">
          <div className="wrap">
            <div className="section-heading">
              <h2>{t("Evidence before claims.|الدليل قبل الادعاء.")}</h2>
              <p>
                {t(
                  "No production-readiness claim. Historical test success is scoped to its topology and collection record.|لا ادعاء بالجاهزية للإنتاج. نجاح الاختبار التاريخي مقيد بتوبولوجيته وسجل جمعه.",
                )}
              </p>
            </div>
            <div className="evidence-list">
              {evidence.map(([title, state, scope, body, file]) => (
                <article key={title}>
                  <div>
                    <h3>{title}</h3>
                    <span
                      className={
                        "state " + state.toLowerCase().replace(" ", "-")
                      }
                    >
                      {state}
                    </span>
                  </div>
                  <div>
                    <b>{t(scope)}</b>
                    <p>{t(body)}</p>
                    {file && (
                      <a
                        href={url + "evidence/" + file}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {t("Read public evidence|اقرأ الدليل العام")}
                        <ArrowUpRight size={16} />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
            <div className="risk-note">
              <h3>{t("Remaining risks|المخاطر المتبقية")}</h3>
              <p>
                {t(
                  "Single hub and perimeter failure points; unaccepted final firewall addressing; no user-subnet-wide VPN evidence; capacity saturation in two subnets; no real monitoring adapter. The browser demo cannot enforce network or identity security.|نقاط فشل منفردة في المقر والحافة؛ عنونة جدار نهائية غير معتمدة؛ غياب دليل VPN شامل لشبكات المستخدمين؛ تشبع شبكتين؛ وعدم وجود موصل مراقبة فعلي. لا تفرض تجربة المتصفح أمن الشبكة أو الهوية.",
                )}
              </p>
            </div>
          </div>
        </section>
        <section className="wrap chapter" id="noc">
          <div className="section-heading">
            <h2>{t("Take the operator’s seat.|جرّب دور مشغّل الشبكة.")}</h2>
            <p>
              {t(
                "Create a branch outage. Investigate the incident. Restore the network. Export what changed. The entire exercise runs in your browser.|أنشئ انقطاع فرع، وحقق في الحادثة، واستعد الشبكة، وصدّر التغييرات. تعمل التجربة كاملة داخل متصفحك.",
              )}
            </p>
          </div>
          <div className="noc-showcase">
            <div>
              <Network size={32} />
              <h3>NEXUS NOC</h3>
              <p>
                {t(
                  "Topology, device health, VPNs, security events, incident workflow, user records, import and reports—in one independent demo.|التوبولوجي وصحة الأجهزة والأنفاق والأحداث الأمنية ودورة الحوادث وسجلات المستخدمين والاستيراد والتقارير في تجربة مستقلة واحدة.",
                )}
              </p>
              <a className="primary-link" href={url + "noc/"}>
                {t("Launch browser demo|شغّل تجربة المتصفح")}
                <ArrowUpRight size={20} />
              </a>
              <p className="caption">
                {t(
                  "State persists in IndexedDB. Reset clears this demo only. User management is a record-management demo, not authentication. PDF uses Print / Save as PDF.|تُحفظ الحالة في IndexedDB. تمسح إعادة الضبط بيانات هذه التجربة فقط. إدارة المستخدمين تجربة سجلات وليست نظام دخول. يستخدم PDF الطباعة والحفظ بصيغته.",
                )}
              </p>
            </div>
            <div className="noc-preview">
              <img
                src={url + "screenshots/noc-preview.png"}
                alt={t(
                  "NEXUS NOC operations screen with simulated metrics|واجهة عمليات NEXUS NOC بقراءات محاكاة",
                )}
                loading="lazy"
              />
            </div>
          </div>
          <div className="gallery">
            <a href={url + "noc/#topology"}>
              <img
                src={url + "screenshots/topology.png"}
                loading="lazy"
                alt={t(
                  "Interactive NOC topology, simulated|توبولوجي NOC التفاعلية، محاكاة",
                )}
              />
              <span>
                {t(
                  "Inspect topology and device paths|افحص التوبولوجي ومسارات الأجهزة",
                )}
              </span>
            </a>
            <a href={url + "noc/#security"}>
              <img
                src={url + "screenshots/security.png"}
                loading="lazy"
                alt={t("Simulated security incidents|حوادث أمنية محاكاة")}
              />
              <span>
                {t("Investigate security incidents|حقق في الحوادث الأمنية")}
              </span>
            </a>
          </div>
        </section>
        <section className="wrap chapter" id="library">
          <div className="section-heading">
            <h2>
              {t("The public engineering library.|مكتبة الهندسة العامة.")}
            </h2>
            <p>
              {t(
                "Reviewed summaries and public evidence. Original institutional documents and unsanitized lab files are excluded.|ملخصات مراجَعة وأدلة عامة. تُستبعد الوثائق المؤسسية الأصلية وملفات المختبر غير المعقمة.",
              )}
            </p>
          </div>
          <div className="document-list" data-ui="true">
            {[
              [
                "engineering.html",
                "Engineering handbook|الدليل الهندسي",
                "Architecture, addressing, controls, decisions and limitations.|المعمارية والعنونة والضوابط والقرارات والقيود.",
              ],
              [
                "presentation.html",
                "Project presentation|العرض التقديمي",
                "A bilingual engineering walkthrough, ready to present or print.|استعراض هندسي باللغتين جاهز للعرض أو الطباعة.",
              ],
              [
                "security-review.html",
                "Public release security review|مراجعة أمن الإصدار العام",
                "Scope, exclusions, scanning and disclosure boundaries.|النطاق والاستبعادات والفحوص وحدود الإفصاح.",
              ],
              [
                "update-guide.html",
                "Build & update guide|دليل البناء والتحديث",
                "Reproducible setup, automated checks and release procedure.|إعداد قابل للتكرار وفحوص آلية وإجراءات الإصدار.",
              ],
            ].map(([file, title, body]) => (
              <a key={file} href={url + "docs/" + file}>
                <div>
                  <h3>{t(title)}</h3>
                  <p>{t(body)}</p>
                </div>
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
          <div className="library-actions">
            <button className="primary-link" onClick={() => Slide(0)}>
              {t("Start presentation|ابدأ العرض التقديمي")}
              <ArrowUpRight size={18} />
            </button>
            <a
              className="text-link"
              href={url + "docs/engineering-" + (ar ? "AR" : "EN") + ".pdf"}
            >
              {t("Download handbook PDF|نزّل الدليل PDF")}
            </a>
            <a
              className="text-link"
              href={url + "docs/presentation-" + (ar ? "AR" : "EN") + ".pdf"}
            >
              {t("Download presentation PDF|نزّل العرض PDF")}
            </a>
          </div>
        </section>
        <section className="wrap chapter" id="roadmap">
          <div className="section-heading">
            <h2>
              {t("The next engineering gates.|الخطوات الهندسية التالية.")}
            </h2>
            <p>
              {t(
                "A staged path from laboratory evidence to a supported monitoring architecture.|مسار مرحلي من أدلة المختبر إلى معمارية مراقبة مدعومة.",
              )}
            </p>
          </div>
          <div className="roadmap">
            {roadmap.map(([title, body]) => (
              <article key={title}>
                <h3>{t(title)}</h3>
                <p>{t(body)}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="team-section" id="team">
          <div className="wrap team-grid">
            <div>
              <h2>{t("Built by the NEXUS team.|من تنفيذ فريق NEXUS.")}</h2>
              <p>
                {t(
                  "A training project in network architecture, security and operations, presented through documented engineering decisions.|مشروع تدريبي في معمارية الشبكات والأمن والتشغيل، يُعرض من خلال قرارات هندسية موثّقة.",
                )}
              </p>
            </div>
            <div className="team-members">
              <h3>{t("Meshal Al-Jathmi|مشعل الجذمي")}</h3>
              <h3>{t("Mohammed Al-Asiri|محمد العسيري")}</h3>
              <p>
                {t(
                  "With thanks to the training, infrastructure and information-security teams for their guidance and learning opportunities. No institutional endorsement is implied.|مع الشكر لفرق التدريب والبنية التقنية وأمن المعلومات على التوجيه وفرص التعلم. لا يُفهم من ذلك اعتماد مؤسسي.",
                )}
              </p>
            </div>
          </div>
        </section>
      </main>
      <footer className="wrap">
        <a className="wordmark" href="#main">
          <img src={url + "n.svg"} alt="" />
          NEXUS
        </a>
        <p>
          {t(
            "v1.0.0 release candidate · Training laboratory · Simulated NOC|مرشح إصدار v1.0.0 · مختبر تدريبي · NOC محاكاة",
          )}
        </p>
        <a
          href="https://github.com/ish3-is/ProjectNetwork"
          target="_blank"
          rel="noreferrer"
        >
          GitHub <ArrowUpRight size={15} />
        </a>
      </footer>
      {slide >= 0 && (
        <dialog
          className="slide-dialog"
          aria-modal="true"
          aria-label={t("Project presentation|العرض التقديمي")}
          onCancel={() => Slide(-1)}
        >
          <button
            className="close-slide"
            autoFocus
            onClick={() => Slide(-1)}
            aria-label={t("Close presentation|أغلق العرض")}
          >
            <X />
          </button>
          <div className="slide-brand">
            NEXUS · {slide + 1} / {slides.length}
          </div>
          <h2>{t(slides[slide][0])}</h2>
          <p>{t(slides[slide][1])}</p>
          <div className="slide-controls">
            <button disabled={slide === 0} onClick={() => Slide(slide - 1)}>
              <ArrowLeft />
              {t("Previous|السابق")}
            </button>
            <a href={url + "docs/presentation.html"}>
              {t("Printable version|نسخة للطباعة")}
            </a>
            <button
              disabled={slide === slides.length - 1}
              onClick={() => Slide(slide + 1)}
            >
              {t("Next|التالي")}
              <ArrowRight />
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

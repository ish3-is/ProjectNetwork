const esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;");
export function slideVisual(i, ar) {
  const t = (en, arabic) => (ar ? arabic : en);
  const nodes = (labels) =>
    `<div class="visual-flow" dir="ltr">${labels.map((s, j) => `${j ? '<span class="connector">→</span>' : ""}<div>${esc(s)}</div>`).join("")}</div>`;
  const numbers = (rows) =>
    `<div class="visual-numbers">${rows.map(([a, b]) => `<div><strong dir="ltr">${a}</strong><span>${b}</span></div>`).join("")}</div>`;
  let html = "";
  if (i === 0)
    html = numbers([
      ["4", t("Sites", "مواقع")],
      ["13", t("VLAN subnets", "شبكات VLAN")],
      ["75", t("Planned users", "مستخدمون مخططون")],
    ]);
  if (i === 1)
    html = `<div class="visual-sites" dir="ltr"><div class="hub">FAR</div><div class="spokes"><span>QRQ</span><span>MHL</span><span>MHY</span></div></div>`;
  if (i === 2)
    html = numbers([
      ["75 → 97", t("Users · 25% per department", "المستخدمون · 25٪ لكل قسم")],
      [
        "0",
        t("Spare: MHL OPS / MHY FIN", "الفائض: عمليات المحالة / مالية محايل"),
      ],
      ["/24", t("Fifth-site reserve", "حجز الموقع الخامس")],
    ]);
  if (i === 3) html = nodes(["FAR-R1", "FAR-R1-FW", "FAR-EDGE", "ISP-R1"]);
  if (i === 4) html = nodes(["Port / VLAN", "ACL", "IPsec", "ZBF / IPS"]);
  if (i === 5)
    html = `<div class="visual-policies" dir="ltr"><div>FIN → Finance HTTPS <b>ALLOW</b></div><div>OPS → External HTTPS <b>ALLOW</b></div><div>FIN → External HTTPS <b class="denied">DENY</b></div></div>`;
  if (i === 6)
    html = numbers([
      ["Group 5", t("Simulator pilot", "تجربة المحاكي")],
      ["≠", t("Requirement compliance", "مطابقة المتطلب")],
      ["Group 14+", t("Assignment minimum", "الحد الأدنى للتكليف")],
    ]);
  if (i === 7)
    html = `<div class="visual-numbers evidence-visual"><div><strong>VERIFIED</strong><span>${t("Historical WAN / OSPF only", "WAN وOSPF تاريخياً فقط")}</span></div><div><strong>NOT TESTED</strong><span>${t("Final end-to-end acceptance", "القبول النهائي من طرف إلى طرف")}</span></div><div><strong>SIMULATED</strong><span>NEXUS NOC</span></div></div>`;
  if (i === 8)
    html = `<div class="visual-demo"><img src="../screenshots/noc-preview.png" alt="NEXUS NOC simulated operations"><div>SIMULATED<br><span>${t("Fault → Triage → Recovery → Report", "عطل ← تشخيص ← استعادة ← تقرير")}</span></div></div>`;
  if (i === 9)
    html = nodes([
      t("Reviewed source", "مصدر مراجَع"),
      t("Local browser state", "حالة متصفح محلية"),
      t("No device connection", "دون اتصال بالأجهزة"),
    ]);
  if (i === 10)
    html = nodes([
      "Evidence",
      "Capacity / HA",
      "Licensed platform",
      "PRTG adapter",
    ]);
  if (i === 11)
    html = `<div class="visual-team"><div>${t("Meshal Al-Jathmi", "مشعل الجذمي")}</div><div>${t("Mohammed Al-Asiri", "محمد العسيري")}</div></div>`;
  return `<div class="slide-visual">${html}</div>`;
}

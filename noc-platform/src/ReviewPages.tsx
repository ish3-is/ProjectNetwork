import { useState } from "react";
import { FileText, ArrowUpRight, BookOpen } from "lucide-react";
import { tr, go, setFilter } from "./store";
import { Panel, Table, Btn, Device, Tabs, Select, SearchBox, Next } from "./ui";
import {
  localId,
  trace,
  status,
  tally,
  requirements,
  controls,
  decisions,
  sources,
  capacity,
  ports,
  total,
  projected,
  clients,
  future,
  transit,
} from "./review";
import { inv, sites } from "./model";
import "./review.css";

function State({ n }: { n: number }) {
  return <span className={"auditState a" + n}>{tr(status[n])}</span>;
}
function Refs({ refs }: { refs: string[] }) {
  return (
    <div className="references">
      {refs.map((k) => {
        const [title, file] = sources[k];
        return file ? (
          <a
            key={k}
            href={import.meta.env.BASE_URL + "evidence/" + file}
            target="_blank"
            rel="noreferrer"
          >
            {tr(title)}
            <ArrowUpRight size={14} />
          </a>
        ) : (
          <small key={k}>{tr(title)}</small>
        );
      })}
    </div>
  );
}
function ReportLink({ capacity = false }: { capacity?: boolean }) {
  return (
    <Btn
      cls="primary"
      onClick={() => {
        setFilter("session", "");
        setFilter("reviewReport", capacity ? "11" : "10");
        go("reports");
      }}
    >
      <FileText />
      {tr(
        capacity
          ? "Capacity report|تقرير السعة"
          : "Compliance report|تقرير الامتثال",
      )}
    </Btn>
  );
}
function Figures({ items }: { items: [string, string | number][] }) {
  return (
    <div className="panel figures">
      {items.map(([k, v]) => (
        <div key={k}>
          <small>{tr(k)}</small>
          <strong dir="ltr">{v}</strong>
        </div>
      ))}
    </div>
  );
}
function ControlList() {
  return (
    <Panel
      cls="reviewTable"
      title="Technical checks · p. 3|التحقق التقني · ص 3"
    >
      <Table
        headers={[
          "Control|الضابط",
          "State|التصنيف",
          "Finding and remaining evidence|النتيجة والدليل المتبقي",
          "Source|المرجع",
        ]}
        rows={controls.map(([name, state, refs, result]) => [
          tr(name),
          <State n={state} />,
          tr(result),
          <Refs refs={refs.split(" ")} />,
        ])}
      />
    </Panel>
  );
}
export function Requirements() {
  const [mode, M] = useState(0),
    [q, Q] = useState(""),
    [filter, F] = useState(""),
    [active, A] = useState("");
  const stats = tally(requirements),
    rows = trace.filter(
      (r, i) =>
        (!mode || (mode === 1 ? i < 7 : i >= 7)) &&
        (filter === "" || r.state === Number(filter)) &&
        [localId(r.id), r.goal, r.title, r.tech, ...r.devices, ...r.refs]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    );
  return (
    <>
      <Figures
        items={[
          ["Requirements mapped|متطلبات مفهرسة", requirements.length + " / 7"],
          ["Tasks mapped|مهام مفهرسة", trace.length - 7 + " / 13"],
          [
            "Fully verified requirements|متطلبات متحققة بالكامل",
            stats[0] + " / 7",
          ],
          ["Partially verified|متحققة جزئياً", stats[1]],
          ["Requirement deviations|متطلبات بها اختلاف", stats[4]],
        ]}
      />
      <Panel
        title="Requirements traceability matrix|مصفوفة تتبّع المتطلبات"
        action={<ReportLink />}
        cls="reviewTable"
      >
        <p>
          {tr(
            "Select an entry for acceptance criteria, devices and evidence. Mapping does not imply acceptance. Only the capacity calculation is verified as a design task.|اختر بنداً لعرض معيار القبول والأجهزة والأدلة. الفهرسة لا تعني القبول. يقتصر التحقق الكامل على حساب السعة كمهمة تصميمية.",
          )}
        </p>
        <div className="tools">
          <Tabs
            items={[
              "All|الكل",
              "Requirements|المتطلبات",
              "Tasks|المهام",
              "Controls|الضوابط",
            ]}
            index={mode}
            set={M}
          />
          {mode !== 3 && (
            <>
              <SearchBox v={q} set={Q} />
              <Select
                v={filter}
                set={F}
                options={status.map((_, i) => String(i))}
                labels={status}
                all="All states|كل الحالات"
              />
            </>
          )}
          <div className="row">
            <BookOpen />
            {[1, 2, 3, 4, 5].map((n) => (
              <a
                className="paperlink"
                key={n}
                target="_blank"
                rel="noreferrer"
                href={
                  import.meta.env.BASE_URL +
                  "docs/engineering.html#requirements"
                }
                title={
                  tr("Public requirement summary|ملخص المتطلبات العام") +
                  " " +
                  n
                }
              >
                {n}
              </a>
            ))}
          </div>
        </div>
        {mode !== 3 && (
          <div className="traceList">
            {rows.map((r) => (
              <details key={r.id} open={active === r.id}>
                <summary
                  onClick={(e) => {
                    e.preventDefault();
                    A(active === r.id ? "" : r.id);
                  }}
                >
                  <bdi>{tr(localId(r.id))}</bdi>
                  <b>{tr(r.title)}</b>
                  <small dir="ltr">{r.tech}</small>
                  <State n={r.state} />
                </summary>
                <div className="auditDetail">
                  <div>
                    <b>{tr(r.goal)}</b>
                    <p>{tr(r.finding)}</p>
                    <div className="row">
                      {r.devices.map((d) => (
                        <Device key={d} name={d} />
                      ))}
                    </div>
                  </div>
                  <div className="stack">
                    <a
                      href={
                        import.meta.env.BASE_URL +
                        "docs/engineering.html#requirements"
                      }
                      target="_blank"
                      rel="noreferrer"
                    >
                      {tr("Public requirement summary|ملخص المتطلبات العام")}{" "}
                      {r.page} · {r.related || tr(localId(r.id))}
                    </a>
                    <Refs refs={r.refs} />
                  </div>
                </div>
              </details>
            ))}
            {!rows.length && <p>{tr("No matching records|لا نتائج مطابقة")}</p>}
          </div>
        )}
      </Panel>
      {mode === 3 && <ControlList />}
      <Panel
        title="Evidence boundaries|حدود التحقق"
        action={<Next to="evidence" />}
      >
        <p>
          {tr(
            "PT CLI = historical output. Operator summaries are partial evidence. The dashboard and tester are simulations. Software tests validate the platform only. Missing results stay open.|مخرجات الأجهزة أدلة تاريخية. ملخصات المشغّل أدلة جزئية. قراءات اللوحة والمختبِر محاكاة. اختبارات البرنامج تتحقق من المنصة وحدها. تبقى النتائج الناقصة مفتوحة.",
          )}
        </p>
      </Panel>
    </>
  );
}
export function Capacity() {
  const [site, S] = useState("");
  const rows = capacity.filter((n) => !site || n.site === site);
  return (
    <>
      <Figures
        items={[
          ["Current staff|الموظفون حالياً", total("current")],
          ["Staff after growth|الموظفون بعد النمو", total("staff")],
          ["Representative PCs|العملاء الممثلون", clients],
          [
            "Access ports|منافذ الوصول",
            total("required") + " / " + total("available"),
          ],
          ["Projected lab devices|إجمالي أجهزة المختبر بعد النمو", projected],
        ]}
      />
      <Panel
        title="Growth by site · +25%|النمو حسب الموقع · 25%+"
        action={<ReportLink capacity />}
      >
        <p>
          {tr(
            "Round each department up separately (63 OPS, 34 FIN). Replace eight employee PCs with 97. Retain ADMIN-PC, four servers, six switches and seven routers including the ISP. Only three servers use HQ access ports.|يُقرّب كل قسم للأعلى منفرداً (63 للعمليات و34 للمالية). يحل 97 جهاز موظف محل ثمانية ممثلين، وتبقى محطة الإدارة وأربعة خوادم وستة محولات وسبعة موجهات تشمل المزود. تشغل ثلاثة خوادم فقط منافذ المقر.",
          )}
        </p>
        <div className="portGrid">
          {ports.map((p) => (
            <Btn
              key={p.site}
              cls={site === p.site ? "active" : ""}
              onClick={() => S(site === p.site ? "" : p.site)}
            >
              <strong>{p.site}</strong>
              <small>{p.block}</small>
              <span dir="ltr">
                {p.current} → {p.staff}
              </span>
              <div className="bar">
                <div
                  style={{ width: (p.required / p.available) * 100 + "%" }}
                />
              </div>
              <small>
                {tr("Ports|المنافذ")}{" "}
                <bdi>
                  {p.required} / {p.available}
                </bdi>{" "}
                · {p.free} {tr("spare|احتياطي")}
              </small>
            </Btn>
          ))}
        </div>
      </Panel>
      <Panel
        title="Address demand by VLAN|استهلاك العناوين حسب الشبكة"
        action={
          <Select options={sites} v={site} set={S} all="All sites|كل المواقع" />
        }
      >
        <Table
          headers={[
            "Site|الموقع",
            "VLAN",
            "Now|موظفون",
            "Devices|الأجهزة",
            "With GW|مع البوابة",
            "Min.|أصغر قناع",
            "Subnet|الشبكة",
            "Gateway|البوابة",
            "Usable|متاح",
            "Free|متبقٍ",
            "Usage|الاستهلاك",
            "DHCP",
          ]}
          rows={rows.map((n) => [
            n.site,
            n.department,
            n.count || "–",
            n.devices,
            n.need,
            "/" + n.min,
            n.cidr,
            n.gateway,
            n.usable,
            <b className={n.free === 0 ? "c1" : ""}>{n.free}</b>,
            n.percent + "%",
            tr(n.range),
          ])}
        />
        <p>
          {tr(
            "Usable excludes network and broadcast. Management counts include switch SVIs. MHL OPS and MHY FIN have no spare addresses after growth. Access port capacity excludes Gigabit trunks.|تُستبعد عناوين الشبكة والبث. تشمل الإدارة واجهات المحولات. لا يتبقى عنوان في عمليات المحالة ومالية محايل بعد النمو. لا تدخل الجذوع في منافذ الوصول.",
          )}
        </p>
      </Panel>
      <Panel title="Reservations and routed links|الاحتياط وروابط التوجيه">
        <p>
          {tr("Future branch|فرع مستقبلي")} <bdi>{future}</bdi> ·{" "}
          {tr("Router links|روابط الموجهات")} <bdi>{transit}</bdi>
        </p>
        <Table
          headers={["From|من", "To|إلى", "Network|الشبكة", "Scope|النطاق"]}
          rows={inv.wan.map((w) => [
            w.a,
            w.b,
            w.cidr,
            tr(
              w.b === "FAR-EDGE"
                ? "Earlier direct link · recheck after split|وصلة مبكرة · تُراجع بعد الفصل"
                : w.b === "ISP-R1"
                  ? "ISP transit|المزود"
                  : "WAN",
            ),
          ])}
        />
      </Panel>
    </>
  );
}
export function Decisions() {
  return (
    <>
      <Panel
        cls="reviewTable"
        title="Architecture exceptions · Approval pending|الاختلافات المعمارية · بانتظار الاعتماد"
        action={<Next to="requirements" />}
      >
        <div className="boundary">
          {["FAR-R1", "FAR-R1-FW", "FAR-EDGE", "ISP-R1"].map((d, i) => (
            <div key={d}>
              <Device name={d} />
              <small>
                {
                  [
                    "Hub · IPsec",
                    "Zone-Based Firewall",
                    "PAT · IOS IPS",
                    "ISP",
                  ][i]
                }
              </small>
            </div>
          ))}
        </div>
        <p>
          {tr(
            "The operator confirms FAR-R1-FW in the final Packet Tracer model. The assignment places all three perimeter functions on FAR-EDGE. This shows functional order only. Final IPs and port mapping need sanitized evidence.|أكد المشغّل وجود FAR-R1-FW في نموذج Packet Tracer النهائي. يضع التكليف وظائف الحماية الثلاث على FAR-EDGE. يعرض المخطط ترتيب الأدوار فقط. يلزم إثبات منقح للعناوين والمنافذ النهائية.",
          )}
        </p>
        <Table
          headers={[
            "Decision|القرار",
            "Assignment · p. 3|التكليف · ص 3",
            "Observed or planned|الوضع الموثق",
            "Required follow-up|الإجراء اللازم",
            "State|الحالة",
          ]}
          rows={decisions.map((r) => [...r.map((x) => tr(x)), <State n={4} />])}
        />
        <p>
          {tr(
            "Keep OSPF control operational and encrypt branch user traffic. The earlier direct transit 10.20.255.12/30 cannot identify the two final links.|يبقى توجيه OSPF عاملاً مع تشفير حركة مستخدمي الفروع. لا تحدد وصلة 10.20.255.12/30 المبكرة عنونة الوصلتين النهائيتين.",
          )}
        </p>
      </Panel>
      <ControlList />
    </>
  );
}

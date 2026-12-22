import { redact, safeData } from "./privacy";
import { useState } from "react";
import { Download, Plus, Trash, Edit, Upload } from "lucide-react";
import { z } from "zod";
import Papa from "papaparse";
import {
  tr,
  HistoricalEvidenceProvider,
  model,
  filter,
  setFilter,
  data,
  now,
  fmt,
  show,
  detail,
  change,
  download,
  json,
  alertMsg,
  fields,
  userShape,
  type User,
  type Evidence,
} from "./store";
import { inv, topologyLinks, base, sites, allSites, type Asset } from "./model";
import { EventTable } from "./Operations";
import {
  Btn,
  Device,
  Icon,
  Modal,
  Panel,
  SearchBox,
  Select,
  Status,
  Table,
  Tabs,
} from "./ui";
const types = ["Router", "Switch", "Client", "Server"];
const assetLabels = {
  name: "Device|الجهاز",
  site: "Site|الموقع",
  type: "Type|النوع",
  ip: "IPv4",
  model: "Model|الطراز",
  vendor: "Vendor|الشركة",
  mgmt: "Management|الإدارة",
  tags: "Tags|الوسوم",
  notes: "Notes|ملاحظات",
};
export function Assets() {
  const q = filter("asset").toLowerCase(),
    site = filter("as"),
    type = filter("at"),
    status = filter("ast");
  const rows = model.devices.filter(
    (d) =>
      (!site || site === d.site) &&
      (!type || type === d.type) &&
      (!status || status === String(d.status)) &&
      Object.values(d).join(" ").toLowerCase().includes(q),
  );
  return (
    <Panel
      title={tr("Assets|الأصول") + " · " + rows.length}
      action={
        <div className="row">
          <Btn onClick={() => json("assets", rows)}>
            <Download />
            JSON
          </Btn>
          <Btn cls="primary" onClick={() => show("asset")}>
            <Plus />
            {tr("Add demo asset|إضافة أصل تجريبي")}
          </Btn>
        </div>
      }
    >
      <div className="tools">
        <SearchBox v={filter("asset")} set={(v) => setFilter("asset", v)} />
        <Select
          options={allSites}
          v={site}
          all="Site|الموقع"
          set={(v) => setFilter("as", v)}
        />
        <Select
          options={types}
          v={type}
          all="Type|النوع"
          set={(v) => setFilter("at", v)}
        />
        <Select
          options={["0", "1", "2"]}
          labels={["Online|متصل", "Warning|تحذير", "Offline|غير متصل"]}
          v={status}
          all="Status|الحالة"
          set={(v) => setFilter("ast", v)}
        />
      </div>
      <Table
        headers={[
          "Device|الجهاز",
          "State|الحالة",
          "Site|الموقع",
          "IP",
          "Type|النوع",
          "Vendor|الشركة",
          "Model|الطراز",
          "Management|الإدارة",
          "Last check|آخر فحص",
          "Source|المصدر",
          "",
        ]}
        rows={rows.map((d) => [
          <div className="row">
            <Icon name={d.name} />
            <Device name={d.name} />
          </div>,
          <Status n={d.status} />,
          d.site,
          d.ip || "—",
          d.type,
          d.vendor,
          d.model,
          d.mgmt,
          fmt(now),
          d.name === "FAR-R1-FW"
            ? "Packet Tracer"
            : base.some((a) => a.name === d.name)
              ? "NEXUS"
              : "DEMO",
          !base.some((a) => a.name === d.name) && (
            <div className="row">
              <Btn title="Edit|تعديل" onClick={() => show("asset", d.name)}>
                <Edit />
              </Btn>
              <Btn
                title="Delete|حذف"
                onClick={() => {
                  if (confirm(tr("Delete demo asset?|حذف الأصل؟")))
                    change({
                      extra: data.extra.filter((a) => a.name !== d.name),
                    });
                }}
              >
                <Trash />
              </Btn>
            </div>
          ),
        ])}
      />
    </Panel>
  );
}
export function AssetEdit() {
  const [a, A] = useState<Asset>(
    data.extra.find((d) => d.name === detail) || {
      name: "",
      site: "FAR",
      type: "Router",
      ip: "",
      model: "",
      vendor: "",
      mgmt: "",
      tags: "",
      notes: "",
    },
  );
  const valid =
    /^[\w.-]{1,28}$/.test(a.name) &&
    z.ipv4().safeParse(a.ip).success &&
    !model.devices.some(
      (d) =>
        d.name !== detail &&
        (d.name.toLowerCase() === a.name.toLowerCase() || d.ip === a.ip),
    ) &&
    !data.users.some((u) => u.ip === a.ip) &&
    !reserved.has(a.ip);
  return (
    <Modal title="Demo asset|أصل تجريبي">
      <div className="formgrid">
        {(Object.keys(assetLabels) as (keyof Asset)[]).map((k) => (
          <label key={k}>
            {tr(assetLabels[k])}
            {k === "site" || k === "type" ? (
              <Select
                v={a[k]}
                options={k === "site" ? allSites : types}
                set={(v) => A({ ...a, [k]: v })}
              />
            ) : (
              <input
                maxLength={70}
                value={a[k]}
                onChange={(e) => A({ ...a, [k]: e.target.value })}
              />
            )}
          </label>
        ))}
      </div>
      {!valid && (
        <small>
          {tr(
            "Use a unique hostname and IPv4.|يلزم اسم جهاز وعنوان IPv4 غير مكررين.",
          )}
        </small>
      )}
      <Btn
        disabled={!valid}
        cls="primary"
        onClick={() => {
          change({
            extra: [...data.extra.filter((d) => d.name !== detail), a],
          });
          show();
        }}
      >
        {tr("Save|حفظ")}
      </Btn>
    </Modal>
  );
}
export function Profile() {
  const [i, I] = useState(0),
    d = model.devices.find((a) => a.name === detail)!,
    ev = data.events.filter((e) => e.device === detail);
  const links = topologyLinks.filter((l) => [l.a, l.b].includes(detail));
  return (
    <Modal title={detail}>
      <div className="between">
        <Status n={d.status} />
        <bdi>
          {d.ip || tr("IP pending|العنوان غير موثّق")} · {d.site}
        </bdi>
      </div>
      <Tabs
        items={[
          "Overview|نظرة عامة",
          "Interfaces|المنافذ",
          "Monitoring|المراقبة",
          "Logs|السجلات",
          "Security|الحماية",
          "Incidents|الحوادث",
        ]}
        index={i}
        set={I}
      />
      {i === 0 ? (
        <Table
          headers={["Field|الخاصية", "Value|القيمة"]}
          rows={(Object.keys(assetLabels) as (keyof Asset)[]).map((k) => [
            tr(assetLabels[k]),
            d[k] || "—",
          ])}
        />
      ) : i === 1 ? (
        <>
          <Table
            headers={["Port|المنفذ", "Peer|الطرف", "Segment|النطاق"]}
            rows={links.map((l) => [
              l.a === detail ? l.a_if : l.b_if,
              <Device name={l.a === detail ? l.b : l.a} />,
              l.purpose,
            ])}
          />
          <Table
            headers={["Interface|الواجهة", "Address|العنوان"]}
            rows={[
              ...inv.router_interfaces
                .filter((r) => r.device === detail)
                .map((r) => [
                  r.interface,
                  ["10.20.255.13/30", "10.20.255.14/30"].includes(
                    r.address || "",
                  )
                    ? r.address + " · " + tr("Earlier plan|خطة سابقة")
                    : r.address || "—",
                ]),
              ...inv.subnets
                .filter((r) => detail === r.site + "-R1")
                .map((r) => ["Gi0/0." + r.vlan, r.gateway]),
            ]}
          />
        </>
      ) : i === 2 ? (
        <>
          <p>
            {fmt(now, true)} · {tr("Simulated check|فحص تجريبي")}
          </p>
          <Table
            headers={["Service|الخدمة", "Response|الاستجابة"]}
            rows={model.svc
              .filter((s) => s.host === detail)
              .map((s) => [s.name, s.ok ? s.ms + " ms" : "—"])}
          />
          <p>
            {ev.length} {tr("related events|أحداث مرتبطة")}
          </p>
        </>
      ) : i === 4 ? (
        <p>
          {d.name === "FAR-R1-FW"
            ? tr(
                "Zone-Based Firewall in the final Packet Tracer model, confirmed by operator. Ports pending verification.|جدار حماية المناطق في نموذج Packet Tracer النهائي بتأكيد المشغّل. المنافذ بانتظار التحقق.",
              )
            : d.type === "Switch"
              ? "VLAN 900 / 999 · BPDU Guard · Sticky MAC · DHCP Snooping"
              : d.name === "FAR-EDGE"
                ? "PAT · IOS IPS"
                : d.name.endsWith("-R1") && d.site !== "EXT"
                  ? "OSPF · IPsec · ACL"
                  : d.tags}{" "}
          · {tr("Enforcement not verified|التطبيق التشغيلي غير متحقق")}
        </p>
      ) : (
        <EventTable rows={ev.filter((e) => i === 3 || e.level)} mini />
      )}
    </Modal>
  );
}
const reserved = new Set([
  ...inv.subnets.map((s) => s.gateway),
  ...inv.router_interfaces.map((r) => r.address?.split("/")[0]),
]);
const mac = (s: string) => s.replace(/[-:.]/g, "").toUpperCase();
export function validateUsers(
  rows: User[],
  existing: User[],
  extra = data.extra,
) {
  const errors = rows.map(() => new Set<string>()),
    seen = new Map<string, number>();
  [...rows, ...existing].forEach((u, i) => {
    const err = errors[i];
    if (err) {
      for (const k of fields)
        if (
          (k !== "notes" && !u[k]?.trim()) ||
          u[k].length > (k === "notes" ? 200 : 40) ||
          /[\x00-\x1f]/.test(u[k])
        )
          err.add(k);
      if (
        !z.ipv4().safeParse(u.ip).success ||
        reserved.has(u.ip) ||
        [...base, ...extra].some(
          (d) =>
            (d.ip === u.ip || d.name.toLowerCase() === u.host.toLowerCase()) &&
            (d.type !== "Client" || d.ip !== u.ip || d.name !== u.host),
        )
      )
        err.add("IP");
      if (
        !/^([0-9a-f]{12}|([0-9a-f]{2}[:-]){5}[0-9a-f]{2}|([0-9a-f]{4}\.){2}[0-9a-f]{4})$/i.test(
          u.mac,
        ) ||
        parseInt(mac(u.mac).slice(0, 2), 16) % 2 ||
        /^0+$/.test(mac(u.mac))
      )
        err.add("MAC");
      if (!/^[a-zA-Z0-9._-]+$/.test(u.host)) err.add("Host");
      if (!sites.includes(u.site)) err.add("Site");
      if (!["Active", "Disabled"].includes(u.status)) err.add("Status");
      const sub = inv.subnets.find(
        (s) => s.site === u.site && String(s.vlan) === u.vlan,
      );
      if (
        !sub ||
        !["10", "20", "99"].includes(u.vlan) ||
        !within(u.ip, sub.cidr)
      )
        err.add("VLAN/IP");
    }
    for (const k of ["id", "ip", "mac", "host"] as const) {
      const value =
        k + "|" + (k === "mac" ? mac(u[k]) : u[k].toLowerCase().trim());
      if (seen.has(value)) {
        err?.add(k + " ×2");
        errors[seen.get(value)!]?.add(k + " ×2");
      } else seen.set(value, i);
    }
  });
  return errors.map((e) => Array.from(e).join(", "));
}
function within(ip: string, cidr: string) {
  const [net, bits] = cidr.split("/"),
    num = (s: string) => s.split(".").reduce((a, b) => a * 256 + Number(b), 0);
  return (
    num(ip) > num(net) && num(ip) < num(net) + 2 ** (32 - Number(bits)) - 1
  );
}
const blank = () =>
  Object.fromEntries(
    fields.map((k) => [k, k === "status" ? "Active" : ""]),
  ) as User;
export async function template() {
  const Excel = (await import("exceljs")).default,
    w = new Excel.Workbook(),
    sheet = w.addWorksheet("Endpoints", {
      views: [{ state: "frozen", ySplit: 1 }],
    });
  sheet.columns = fields.map((f) => ({ header: f, key: f, width: 23 }));
  sheet.getRow(1).eachCell((c) => {
    c.font = { bold: true, color: { argb: "FFFFFFFF" } };
    c.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF145966" },
    };
  });
  sheet.addRow([
    "U-101",
    "مستخدم تجريبي",
    "OPS",
    "Analyst",
    "FAR",
    "10",
    "10.20.10.3",
    "02:AA:11:22:33:01",
    "DEMO-PC-01",
    "PC",
    "Standard",
    "Active",
    "Demo",
  ]);
  download(
    "NEXUS-template.xlsx",
    new Blob([(await w.xlsx.writeBuffer()) as BlobPart]),
  );
}
async function readRows(file: File) {
  if (file.size > 2000000) throw Error();
  let rows: string[][] = [];
  if (/\.csv$/i.test(file.name)) {
    const r = Papa.parse<string[]>(
      new TextDecoder("utf-8", { fatal: true }).decode(
        await file.arrayBuffer(),
      ),
      { skipEmptyLines: "greedy" },
    );
    if (r.errors.length) throw Error();
    rows = r.data;
  } else if (/\.xlsx$/i.test(file.name)) {
    const Excel = (await import("exceljs")).default,
      w = new Excel.Workbook();
    await w.xlsx.load(await file.arrayBuffer());
    const ws = w.worksheets[0];
    if (ws.rowCount > 501 || ws.columnCount > 40) throw Error();
    ws.eachRow((row, i) => {
      const values: string[] = [];
      row.eachCell({ includeEmpty: true }, (cell, j) => {
        if (cell.value !== null && typeof cell.value === "object")
          throw Error();
        values[j - 1] = cell.text;
      });
      rows[i - 1] = values;
    });
    rows = rows.filter(Boolean);
  }
  if (
    rows.length < 2 ||
    rows.length > 501 ||
    rows[0].length > 40 ||
    rows.some((r) => r.length > rows[0].length) ||
    rows[0].some((h) => !h?.trim()) ||
    new Set(rows[0]).size !== rows[0].length
  )
    throw Error();
  return rows;
}
export function Users() {
  const [selected, A] = useState<string[]>([]),
    [rows, R] = useState<User[]>([]),
    [raw, W] = useState<string[][]>([]),
    [mapping, M] = useState<number[]>([]),
    [editing, E] = useState(""),
    [msg, G] = useState("");
  const existing = data.users.filter((u) => u.id !== editing),
    errors = validateUsers(rows, existing),
    q = filter("uq");
  const list = data.users.filter(
    (u) =>
      Object.values(u).join(" ").toLowerCase().includes(q.toLowerCase()) &&
      (["site", "department", "profile"] as const).every(
        (k) => !filter("u" + k) || u[k] === filter("u" + k),
      ),
  );
  const apply = (map: number[], r = raw) => {
    M(map);
    R(
      r
        .slice(1)
        .map(
          (row) =>
            Object.fromEntries(
              fields.map((k, j) => [k, (row[map[j]] || "").trim()]),
            ) as User,
        ),
    );
  };
  const cancel = () => {
    R([]);
    W([]);
    E("");
  };
  const load = async (file: File) => {
    cancel();
    G("");
    try {
      const r = safeData(await readRows(file));
      W(r);
      apply(
        fields.map((f) =>
          r[0].findIndex((h) =>
            [
              f.toLowerCase(),
              ...userShape[f].toLowerCase().split("|"),
            ].includes(h.toLowerCase().trim()),
          ),
        ),
        r,
      );
    } catch {
      G(
        "Invalid file. Use UTF-8 CSV or XLSX without formulas, up to 500 rows and 2 MB.|ملف غير صالح. استخدم CSV بترميز UTF-8 أو XLSX دون صيغ بحد 500 صف و2 ميغابايت.",
      );
    }
  };
  return (
    <>
      {!!rows.length ? (
        <Panel
          title={"Preview|معاينة"}
          action={
            <div className="row">
              <Btn onClick={cancel}>{tr("Cancel|إلغاء")}</Btn>
              <Btn
                onClick={() =>
                  json(
                    "validation",
                    errors.map((error, i) => ({ row: i + 2, error })),
                  )
                }
              >
                <Download />
                JSON
              </Btn>
              <Btn
                id="confirmUsers"
                cls="primary"
                disabled={
                  errors.some(Boolean) ||
                  (!!raw.length &&
                    new Set(mapping.filter((i) => i >= 0)).size !==
                      mapping.filter((i) => i >= 0).length)
                }
                onClick={async () => {
                  if (!(await change({ users: [...existing, ...rows] })))
                    return;
                  G(
                    "Saved " +
                      rows.length +
                      " records|تم حفظ " +
                      rows.length +
                      " سجل",
                  );
                  cancel();
                }}
              >
                {tr("Confirm|تأكيد")}
              </Btn>
            </div>
          }
        >
          <p>
            {tr(
              "Required except notes. Use Active or Disabled. ×2 indicates a duplicate. Map columns before editing.|جميع الحقول إلزامية عدا الملاحظات. استخدم Active أو Disabled. تشير ×2 إلى التكرار. طابق الأعمدة قبل التصحيح.",
            )}
          </p>
          <Table
            headers={["#", "Errors|أخطاء", ...fields.map((k) => userShape[k])]}
            rows={[
              ...(raw.length
                ? [
                    [
                      tr("Map|مطابقة"),
                      "—",
                      ...mapping.map((n, j) => (
                        <Select
                          v={String(n)}
                          options={["-1", ...raw[0].map((_, i) => "" + i)]}
                          labels={["—", ...raw[0]]}
                          set={(v) =>
                            apply(mapping.map((m, k) => (j === k ? +v : m)))
                          }
                        />
                      )),
                    ],
                  ]
                : []),
              ...rows.map((u, i) => [
                <Btn
                  title="Exclude|استبعاد"
                  onClick={() => {
                    W([]);
                    R(rows.filter((_, j) => i !== j));
                    if (rows.length === 1) cancel();
                  }}
                >
                  <Trash />
                  {i + 2}
                </Btn>,
                <span className="c2">{errors[i]}</span>,
                ...fields.map((k) => (
                  <input
                    aria-label={k}
                    value={u[k]}
                    onChange={(e) =>
                      R(
                        rows.map((a, j) =>
                          i === j ? { ...a, [k]: e.target.value } : a,
                        ),
                      )
                    }
                  />
                )),
              ]),
            ]}
          />
        </Panel>
      ) : (
        <Panel
          title="Endpoints|أجهزة المستخدمين"
          action={
            <div className="row">
              <Btn
                id="template"
                onClick={() =>
                  template().catch(() => alertMsg("Export failed|تعذر التصدير"))
                }
              >
                <Download />
                {tr("Template|القالب")}
              </Btn>
              <label className="button">
                <Upload />
                {tr("Import|استيراد")}
                <input
                  hidden
                  type="file"
                  accept=".csv,.xlsx"
                  onChange={(e) => {
                    if (e.target.files?.[0]) load(e.target.files[0]);
                    e.target.value = "";
                  }}
                />
              </label>
              <Btn cls="primary" onClick={() => R([blank()])}>
                <Plus />
                {tr("Add user|إضافة مستخدم")}
              </Btn>
            </div>
          }
        >
          {msg && <p role="status">{tr(msg)}</p>}
          <div className="tools">
            <SearchBox v={q} set={(s) => setFilter("uq", s)} />
            {(["site", "department", "profile"] as const).map((k) => (
              <Select
                key={k}
                all={userShape[k]}
                v={filter("u" + k)}
                set={(s) => setFilter("u" + k, s)}
                options={[...new Set(data.users.map((u) => u[k]))]}
              />
            ))}
            {selected.length > 0 &&
              ["Active", "Disabled"].map((status) => (
                <Btn
                  key={status}
                  onClick={() => {
                    change({
                      users: data.users.map((u) =>
                        selected.includes(u.id) ? { ...u, status } : u,
                      ),
                    });
                    A([]);
                  }}
                >
                  {status} · {selected.length}
                </Btn>
              ))}
          </div>
          <Table
            headers={["", ...fields.map((k) => userShape[k])]}
            rows={list.map((u) => [
              <div className="row">
                <input
                  type="checkbox"
                  checked={selected.includes(u.id)}
                  onChange={(e) =>
                    A(
                      e.target.checked
                        ? [...selected, u.id]
                        : selected.filter((i) => i !== u.id),
                    )
                  }
                />
                <Btn
                  title="Edit|تعديل"
                  onClick={() => {
                    E(u.id);
                    R([u]);
                  }}
                >
                  <Edit />
                </Btn>
              </div>,
              ...fields.map((k) =>
                k === "host" && model.devices.some((d) => d.name === u.host) ? (
                  <Device name={u.host} />
                ) : (
                  u[k]
                ),
              ),
            ])}
          />
        </Panel>
      )}
    </>
  );
}
const evidenceFiles = [
  "stage01-direct-pings-2026-12-16.txt",
  "stage03-ospf-cli-excerpts-2026-12-16.md",
  "stage07-qrq-pilot-operator-summary-2026-12-17.json",
  "stage05-revalidation-operator-summary-2026-12-17.json",
  "stage02-validation-summary.json",
  "stage04-operator-summary.json",
];
const names = [
  "WAN · 5/5",
  "OSPF · FULL / O*E2",
  "IPsec · QRQ",
  "SSH · ADMIN-PC",
  "VLAN · 802.1Q · 900",
  "DHCP · DNS · Stage 04",
  "OPS HTTPS",
  "PAT",
  "IPS 2004",
  "DHCP Snooping",
  "Port Security",
  "BPDU Guard",
  "NTP",
  "Syslog",
];
const states = [
  "Not tested|لم يُختبر",
  "Partial|جزئي",
  "Passed|ناجح",
  "Failed|فشل",
];
export function EvidenceView() {
  const [current, C] = useState<Evidence>(),
    [add, A] = useState(false),
    [draft, D] = useState<Evidence>({
      name: "",
      device: "FAR-R1",
      source: "Manually imported|مستورد يدوياً",
      status: 0,
      content: "",
      image: "",
    });
  const rows: Evidence[] = [
    ...names.map((name, i) => ({
      name,
      source:
        i < evidenceFiles.length
          ? "Packet Tracer · " + (i < 2 ? "CLI" : "Operator")
          : "Pending verification|بانتظار التحقق",
      status: i < 2 ? 2 : i < evidenceFiles.length ? 1 : 0,
      device: [
        "FAR-R1",
        "FAR-R1",
        "QRQ-R1",
        "ADMIN-PC",
        "FAR-SW1",
        "SRV-NET",
        "FAR-OPS-PC",
        "FAR-EDGE",
        "FAR-EDGE",
        "FAR-SW1",
        "FAR-SW1",
        "FAR-SW1",
        "SRV-NET",
        "SRV-NET",
      ][i],
      content: "",
      image: "",
    })),
    ...data.evidence,
  ];
  return (
    <>
      <Panel
        title="Historical evidence|الأدلة المؤرشفة"
        action={
          <Btn onClick={() => A(true)}>
            <Plus />
            {tr("Attach|إرفاق")}
          </Btn>
        }
      >
        <p>
          {tr(
            "Operator-provided archives. Passing applies to the excerpt only. No independent rerun.|أرشيف قدمه المشغّل. النجاح يخص المقتطف فقط. لم يُعد تشغيل الاختبارات مستقلاً.",
          )}
        </p>
        <Table
          headers={[
            "Test|الاختبار",
            "Device|الجهاز",
            "Source|المصدر",
            "State|الحالة",
          ]}
          rows={rows.map((r, i) => [
            r.status || r.content || r.image ? (
              <Btn
                cls="text"
                onClick={async () => {
                  try {
                    const text =
                      i < evidenceFiles.length
                        ? await HistoricalEvidenceProvider.read(
                            evidenceFiles[i],
                          )
                        : r.content;
                    C({ ...r, content: text });
                  } catch {
                    alertMsg("Read failed|تعذرت القراءة");
                  }
                }}
              >
                {r.name}
              </Btn>
            ) : (
              r.name
            ),
            <Device name={r.device} />,
            tr(r.source),
            tr(
              i < names.length
                ? [
                    "Not Verified|غير متحقق",
                    "Partially Verified|متحقق جزئياً",
                    "Verified|متحقق",
                  ][r.status]
                : states[r.status],
            ),
          ])}
        />
      </Panel>
      {current && (
        <Panel
          title={current.name}
          action={<Btn onClick={() => C(undefined)}>{tr("Close|إغلاق")}</Btn>}
        >
          {current.image && <img width="100%" src={current.image} />}
          <pre dir="ltr">{current.content}</pre>
        </Panel>
      )}
      {add && (
        <Panel title="Local file · PNG, JPG, TXT, LOG, CLI">
          <p>
            {tr(
              "Attach redacted evidence only. Images are not scanned. Manual claims do not change compliance.|أرفق أدلة منقّحة فقط. الصور لا تخضع لفحص آلي. النتائج اليدوية لا تغيّر حالة الامتثال.",
            )}
          </p>
          <div className="tools">
            <input
              placeholder={tr("Test name|اسم الاختبار")}
              value={draft.name}
              onChange={(e) => D({ ...draft, name: e.target.value })}
            />
            <Select
              options={base.map((d) => d.name)}
              v={draft.device}
              set={(device) => D({ ...draft, device })}
            />
            <Select
              options={[
                "Manually imported|مستورد يدوياً",
                "Simulated evidence|دليل محاكاة",
              ]}
              v={draft.source}
              set={(source) => D({ ...draft, source })}
            />
            <Select
              options={["0", "1", "2", "3"]}
              labels={states}
              v={String(draft.status)}
              set={(v) => D({ ...draft, status: +v })}
            />
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.txt,.log,.cli"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (
                  !f ||
                  f.size > 2e6 ||
                  !(
                    /\.(txt|log|cli)$/i.test(f.name) ||
                    /^image\/(png|jpeg)$/.test(f.type)
                  )
                )
                  return alertMsg(
                    "Invalid file · 2 MB|ملف غير صالح · 2 ميغابايت",
                  );
                const rd = new FileReader(),
                  img = f.type.startsWith("image");
                rd.onload = () =>
                  D((old) => ({
                    ...old,
                    [img ? "image" : "content"]: redact(String(rd.result)),
                  }));
                if (img) rd.readAsDataURL(f);
                else rd.readAsText(f);
              }}
            />
          </div>
          <textarea
            value={draft.content}
            onChange={(e) => D({ ...draft, content: e.target.value })}
          />
          <Btn
            disabled={!draft.name || !(draft.content || draft.image)}
            onClick={() => {
              change({ evidence: [...data.evidence, draft] });
              A(false);
              D({ ...draft, name: "", content: "", image: "" });
            }}
          >
            {tr("Save|حفظ")}
          </Btn>
        </Panel>
      )}
    </>
  );
}

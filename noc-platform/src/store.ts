import { safeData, redact } from "./privacy.ts";
import { get as idbGet, set as idbSet, createStore } from "idb-keyval";
const publicStore = createStore("nexus-projectnetwork-v1", "demo");
const get = (key: string) => idbGet(key, publicStore);
const set = (key: string, value: unknown) => idbSet(key, value, publicStore);
import {
  event,
  simulate,
  scenarios,
  base,
  allSites,
  type Asset,
  type Session,
  type EventRow,
  type Run,
} from "./model.ts";
import type { Snapshot } from "./report.tsx";
import { z } from "zod";
export const userShape = {
  id: "ID|المعرّف",
  name: "Full name|الاسم",
  department: "Department|القسم",
  role: "Job role|الوظيفة",
  site: "Site|الموقع",
  vlan: "VLAN",
  ip: "IP",
  mac: "MAC",
  host: "Hostname|الجهاز",
  type: "Device type|النوع",
  profile: "Access profile|الصلاحية",
  status: "Status|الحالة",
  notes: "Notes|ملاحظات",
};
export type User = Record<keyof typeof userShape, string>;
export const fields = Object.keys(userShape) as (keyof User)[];
export type Evidence = {
  name: string;
  device: string;
  source: string;
  status: number;
  content: string;
  image: string;
};
const str = z.string(),
  num = z.number().int().min(0).max(8640000000000000),
  site = z.enum(allSites),
  kind = z
    .number()
    .int()
    .min(0)
    .max(scenarios.length - 1),
  phase = z.number().int().min(0).max(4);
const workspace = z.object({
  version: z.literal(1),
  run: z.object({
    kind,
    branch: z.enum(["QRQ", "MHL", "MHY"]),
    started: num,
    seed: num,
  }),
  events: z
    .array(
      z.object({
        id: str,
        time: num,
        kind,
        site,
        device: z.enum(base.map((d) => d.name)),
        level: phase,
        phase,
        initialPhase: phase.optional(),
        session: str,
        action: str,
        history: z.array(z.object({ phase, time: num, note: str })),
      }),
    )
    .max(400),
  sessions: z
    .array(
      z.object({
        id: str,
        time: num,
        kind,
        site,
        seed: num.optional(),
        end: num,
        before: num,
        during: num,
      }),
    )
    .max(100),
  extra: z.array(
    z.object({
      name: str,
      site,
      ip: z.ipv4(),
      tags: str,
      model: str,
      type: z.enum(["Router", "Server", "Switch", "Client"]),
      vendor: str,
      mgmt: str,
      notes: str,
    }),
  ),
  users: z.array(z.record(str, str)),
  evidence: z.array(
    z.object({
      name: str,
      device: str,
      source: z.enum([
        "Manually imported|مستورد يدوياً",
        "Simulated evidence|دليل محاكاة",
      ]),
      status: phase.max(3),
      content: str,
      image: str.regex(/^(?:data:image\/(png|jpeg);base64,[a-zA-Z0-9+/=]+)?$/),
    }),
  ),
});
export function parseWorkspace(input: unknown) {
  const data = workspace.parse(safeData(input));
  if (
    data.users.some((u) => fields.some((f) => typeof u[f] !== "string")) ||
    data.extra.some(
      (a, i) =>
        !/^[\w.-]{1,28}$/.test(a.name) ||
        [...base, ...data.extra.slice(0, i)].some(
          (d) => d.name === a.name || d.ip === a.ip,
        ),
    )
  )
    throw Error("Invalid workspace");
  return data as Workspace;
}
export type Workspace = {
  version: 1;
  run: Run;
  extra: Asset[];
  events: EventRow[];
  sessions: Session[];
  users: User[];
  evidence: Evidence[];
};
export function initial(): Workspace {
  const now = Date.now();
  return {
    version: 1,
    run: { kind: 0, branch: "QRQ", started: now - 3600000, seed: 0 },
    extra: [],
    events: [14, 10, 13, 16, 15, 17, 0].map((k, i) => ({
      ...event(
        k,
        ["QRQ", "MHL", "FAR", "FAR", "FAR", "MHY", "FAR"][i],
        now - [2, 6, 13, 20, 30, 36, 60][i] * 60000,
        "DEMO",
      ),
      phase: [0, 1, 3, 4, 4, 4, 4][i],
    })),
    sessions: [],
    users: base
      .filter((a) => a.type === "Client")
      .map((d, i) => ({
        id: "DEMO-0" + (i + 1),
        name:
          ["نورة", "أحمد", "سارة", "عمر", "ليان", "حمد", "ريم", "زياد", "هند"][
            i
          ] + " Demo",
        department: d.name.split("-")[1] === "PC" ? "IT" : d.name.split("-")[1],
        role: "Demo",
        site: d.site,
        vlan: d.name.includes("OPS")
          ? "10"
          : d.name.includes("FIN")
            ? "20"
            : "99",
        ip: d.ip,
        mac: "02:20:00:00:00:0" + (i + 1),
        host: d.name,
        type: "PC",
        profile: i === 8 ? "Admin" : "Standard",
        status: "Active",
        notes: "",
      })),
    evidence: [],
  };
}
export const SimulationProvider: MonitoringProvider = { sample: simulate };
export let data = initial(),
  reports: Snapshot[] = [],
  now = Date.now(),
  model = SimulationProvider.sample(data.run, now, [], data.events);
export let prefs = {
  ar: true,
  light: false,
  zone: "Asia/Riyadh",
  refresh: true,
  alerts: true,
  repeat: true,
  charts: true,
  collapsed: false,
  range: 60,
  filters: {} as Record<string, string>,
};
export let page = "overview",
  dialog = "",
  detail = "",
  toast = "",
  paused = 0;
let rev = 0,
  notify = () => {},
  timer: number;
export function subscribe(fn: () => void) {
  notify = fn;
  return () => {
    notify = () => {};
  };
}
export function snapshot() {
  return rev;
}
export function emit() {
  rev++;
  notify();
}
export const tr = (s: string, ar = prefs.ar) =>
  ar ? s.split("|")[1] || s : s.split("|")[0];
export const fmt = (
  t: number,
  full = false,
  ar = prefs.ar,
  zone = prefs.zone,
) =>
  new Date(t).toLocaleString(ar ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", {
    timeZone: zone,
    ...(full ? { dateStyle: "medium" } : {}),
    timeStyle: full ? "short" : "medium",
    hour12: false,
  });
export function alertMsg(s: string) {
  toast = tr(s);
  clearTimeout(timer);
  timer = window.setTimeout(() => {
    toast = "";
    emit();
  }, 4000);
  emit();
}
const fail = () =>
  alertMsg(
    "Local save failed. Export a backup.|تعذر الحفظ المحلي. صدّر نسخة احتياطية.",
  );
export async function boot() {
  try {
    data = parseWorkspace((await get("workspace")) || data);
    reports = safeData((await get("reports")) || []);
    prefs = { ...prefs, ...safeData(await get("prefs")) };
    await set("workspace", data);
  } catch {
    fail();
  }
  tick();
}
export function tick() {
  now = paused || Date.now();
  model = SimulationProvider.sample(data.run, now, data.extra, data.events);
  emit();
}
export function pref(p: Partial<typeof prefs>) {
  prefs = { ...prefs, ...safeData(p) };
  void set("prefs", prefs).catch(fail);
  emit();
}
export function change(p: Partial<Workspace>) {
  if (p.version) paused = 0;
  data = { ...data, ...safeData(p) };
  const write = set("workspace", data).then(
    () => true,
    () => {
      fail();
      return false;
    },
  );
  tick();
  return write;
}
export async function saveReports(next: Snapshot[]) {
  await set("reports", next);
  reports = next;
  emit();
}
export function go(p: string) {
  page = p;
  window.location.hash = p;
  dialog = "";
  detail = "";
  window.scrollTo(0, 0);
  emit();
}
export function show(d = "", id = "") {
  dialog = d;
  detail = id;
  emit();
}
export function run(kind: number, branch = data.run.branch, action = "") {
  paused = 0;
  const time = Date.now(),
    id = "SIM-" + time.toString(36),
    run = { kind, branch, started: time, seed: prefs.repeat ? 0 : time % 500 };
  const item = event(kind, branch, time, id, action);
  const events = [item, ...data.events].slice(0, 400);
  const session = {
    id,
    time,
    kind,
    seed: run.seed,
    site: item.site,
    before: model.metrics.health,
    during: simulate(run, time, data.extra, events).metrics.health,
    end: 0,
  };
  change({
    run,
    events,
    sessions: [
      session,
      ...data.sessions.map((s) => (s.end ? s : { ...s, end: time })),
    ].slice(0, 100),
  });
  if (prefs.alerts) alertMsg(action || scenarios[kind][0]);
}
export function pause() {
  if (paused) {
    const delta = Date.now() - paused;
    paused = 0;
    change({ run: { ...data.run, started: data.run.started + delta } });
  } else {
    paused = now;
    emit();
  }
}
export function updateIncident(id: string, phase: number, note: string) {
  const time = Date.now();
  return change({
    events: data.events.map((e) =>
      e.id === id
        ? {
            ...e,
            phase,
            initialPhase: e.initialPhase ?? e.phase,
            history: [...e.history, { phase, time, note }],
          }
        : e,
    ),
  });
}
export function download(name: string, file: Blob | string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    typeof file === "string"
      ? new Blob([file], { type: "application/json" })
      : file,
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function json(name: string, o: unknown) {
  download(name + ".json", JSON.stringify(safeData(o), null, 2));
}
export function filter(key: string) {
  return prefs.filters[key] || "";
}
export function setFilter(key: string, v: string) {
  pref({ filters: { ...prefs.filters, [key]: v } });
}
export function recordCheck(device: string, action: string) {
  const e = event(0, "FAR", Date.now(), data.sessions[0]?.id || "DEMO", action);
  const rows = [...data.events];
  if (rows.length >= 400) {
    const index = rows.findLastIndex((row) => !row.level && row.kind === 0);
    if (index < 0) return;
    rows.splice(index, 1);
  }
  change({
    events: [
      {
        ...e,
        device,
        site: base.find((d) => d.name === device)?.site || "FAR",
      },
      ...rows,
    ],
  });
}
export const HistoricalEvidenceProvider = {
  read: async (file: string) => {
    const result = await fetch(
      import.meta.env.BASE_URL + "evidence/" + encodeURIComponent(file),
    );
    if (!result.ok) throw Error();
    return redact(await result.text());
  },
};
export interface MonitoringProvider {
  sample: typeof simulate;
}
export interface PRTGProvider {
  readonly status: "planned";
}

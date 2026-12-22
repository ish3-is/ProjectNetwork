import { useRef, useState } from "react";
import { ZoomIn, ZoomOut, Scan, Maximize, Layers } from "lucide-react";
import { model, tr, show, filter, setFilter } from "./store";
import { sites, allSites, names, inv, base, topologyLinks } from "./model";
import { Btn, Panel, SearchBox, Select, Tabs, Icon, Status, Table } from "./ui";
const points = [
  [350, 180],
  [115, 125],
  [582, 125],
  [350, 305],
];
function Tower({
  x,
  y,
  h,
  w = 23,
}: {
  x: number;
  y: number;
  h: number;
  w?: number;
}) {
  const a = w / 2;
  return (
    <g transform={"translate(" + x + " " + y + ")"} strokeLinejoin="round">
      <path
        d={`M0 0l-${w} -${a}v-${h}l${w} ${a}Z`}
        fill="#256487"
        stroke="#69cfe9"
      />
      <path
        d={`M0 0l${w} -${a}v-${h}l-${w} ${a}Z`}
        fill="#123452"
        stroke="#4690b5"
      />
      <path
        d={`M0 -${h}l${w} -${a} -${w} -${a} -${w} ${a}Z`}
        fill="#78cfe2"
        stroke="#b6f5ff"
      />
      <path
        d={`M0 -${h + 3}l${w - 6} -${a - 3} -${w - 6} -${a - 3} -${w - 6} ${a - 3}Z`}
        fill="#256086"
      />
      {Array.from({ length: Math.floor((h - 3) / 6) }, (_, i) => (
        <g key={i} transform={"translate(0 " + (-h + 4 + i * 6) + ")"}>
          <path
            d={`M-2 -1l-${w - 4} -${a - 2}M2 -1l${w - 4} -${a - 2}`}
            stroke="#0b253f"
            strokeWidth="3.7"
          />
          <path
            d={`M-2 -1l-${w - 4} -${a - 2}M2 -1l${w - 4} -${a - 2}`}
            stroke={i % 3 ? "#6bcde6" : "#58ffdb"}
            strokeWidth="2"
            strokeDasharray={i % 2 ? "3 3 8 2" : "5 2 3 2"}
          />
        </g>
      ))}
    </g>
  );
}
function Campus({ hub }: { hub: boolean }) {
  return (
    <g transform={hub ? "scale(1.12)" : "scale(.83)"}>
      {[10, 5, 0].map((v, i) => (
        <path
          key={v}
          d="M-69 0L0 -34 69 0 0 34Z"
          transform={"translate(0 " + v + ")"}
          stroke="currentColor"
          fill={["#092138", "#145278", "#13324c"][i]}
          strokeWidth={i === 1 ? 2 : 1}
        />
      ))}
      <path d="M-59 0L0 -29 59 0 0 29Z" fill="#174261" stroke="#3889aa" />
      {hub ? (
        <>
          <Tower x={-19} y={0} h={52} />
          <Tower x={13} y={-1} h={80} />
          <Tower x={-2} y={17} h={33} w={18} />
          <path d="M13 -91v-24" stroke="#b4e5ff" strokeWidth="2" />
          <circle cx="13" cy="-116" r="3" fill="currentColor" />
        </>
      ) : (
        <>
          <Tower x={-12} y={1} h={45} />
          <Tower x={16} y={9} h={29} w={20} />
        </>
      )}
    </g>
  );
}
export function CampusMap({ full = false }: { full?: boolean }) {
  return (
    <svg
      className="campus"
      viewBox="0 0 700 372"
      role="img"
      aria-label="FAR WAN"
    >
      <defs>
        <pattern id="grid" width="36" height="18" patternUnits="userSpaceOnUse">
          <path
            d="M0 9L18 0 36 9 18 18Z"
            fill="none"
            stroke="var(--grid)"
            strokeWidth=".65"
          />
          <circle cx="18" cy="0" r="1" fill="var(--edge)" />
        </pattern>
      </defs>
      <rect width="700" height="372" fill="url(#grid)" />
      {model.wan.map((w, i) => {
        const [x, y] = points[i + 1];
        const path = "M350 186 L" + x + " " + y;
        return (
          <g key={x} stroke={w.ok ? "var(--teal)" : "var(--red)"}>
            <path d={path} opacity=".2" strokeWidth="7" />
            <path
              d={path}
              strokeWidth="1.8"
              strokeDasharray="7 5"
              className={w.ok && !full ? "flow" : ""}
            />
            {w.ok && (
              <circle r="3" fill="var(--teal)">
                <animateMotion
                  dur={3 + i + "s"}
                  repeatCount="indefinite"
                  path={path}
                />
              </circle>
            )}
          </g>
        );
      })}
      {sites.map((s, i) => {
        const [x, y] = points[i],
          w = model.wan[i - 1],
          bad = w && !w.ok,
          warn = model.devices.some((d) => d.site === s && d.status > 0);
        const open = () => show("device", s + "-R1");
        return (
          <g
            role="button"
            tabIndex={0}
            onClick={open}
            onKeyDown={(e) => {
              if (e.key === "Enter") open();
            }}
            key={s}
            transform={"translate(" + x + " " + y + ")"}
            className="camp"
            color={bad ? "var(--red)" : warn ? "var(--warn)" : "var(--teal)"}
          >
            <Campus hub={!i} />
            <g
              transform={
                i === 3
                  ? "translate(159 2)"
                  : !i
                    ? "translate(-146 59)"
                    : "translate(0 60)"
              }
            >
              <rect
                x="-87"
                y="-18"
                width="174"
                height="36"
                rx="7"
                fill="var(--panel)"
                stroke="var(--edge)"
              />
              <circle cx="-73" r="4" fill="currentColor" />
              <text
                x="-62"
                y="5"
                direction="ltr"
                fontSize="14"
                fontWeight="700"
                fill="var(--fg)"
              >
                {s}
              </text>
              <text
                x="26"
                y="5"
                fontSize="14"
                fontWeight="600"
                textAnchor="middle"
                fill="var(--fg)"
              >
                {tr(i ? names[i] : "HQ|المقر")}
              </text>
            </g>
            {w && (
              <text
                fill={bad ? "var(--red)" : "var(--muted)"}
                fontSize="13"
                direction="ltr"
                textAnchor="middle"
                x={i === 3 ? -63 : (350 - x) * 0.51}
                y={i === 3 ? -39 : 11}
              >
                {bad ? "DOWN" : w.latency + " ms"}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
const positions: Record<string, number[]> = {
  "SRV-EXT": [1110, 54],
  "ISP-R1": [945, 54],
  "FAR-EDGE": [740, 54],
  "FAR-R1-FW": [550, 54],
  "FAR-R1": [370, 54],
  "FAR-SW1": [370, 158],
  "FAR-SW2": [165, 158],
};
[
  "FAR-OPS-PC",
  "FAR-FIN-PC",
  "SRV-NET",
  "SRV-PORTAL",
  "SRV-FIN",
  "ADMIN-PC",
].forEach((n, i) => (positions[n] = [88 + i * 132, 270]));
sites.slice(1).forEach((s, i) => {
  const x = 200 + i * 400;
  ["R1", "SW1", "OPS-PC", "FIN-PC"].forEach(
    (n, j) =>
      (positions[s + "-" + n] = [
        x + (j === 2 ? -80 : j === 3 ? 80 : j === 1 && i === 0 ? 36 : 0),
        [422, 520, 624, 624][j],
      ]),
  );
  if (!i) positions["QRQ-SW2"] = [78, 520];
});
export function Topology() {
  const [mode, M] = useState(1),
    [zoom, Z] = useState(1),
    [pos, P] = useState([0, 0]),
    [info, I] = useState(true);
  const box = useRef<HTMLDivElement>(null),
    drag = useRef<number[]>([]);
  const q = filter("map"),
    type = filter("mapType"),
    site = filter("mapSite");
  const match = (d: (typeof base)[number]) =>
    (!site || d.site === site) &&
    (!type || d.type === type) &&
    (d.name + " " + d.ip).toLowerCase().includes(q.toLowerCase());
  const links = topologyLinks;
  const fit = () => {
    Z(1);
    P([0, 0]);
  };
  return (
    <>
      <div ref={box} className="canvas">
        <div className="between tools">
          <Tabs
            items={["Sites|المواقع", "All devices|كل الأجهزة"]}
            index={mode}
            set={(i) => {
              M(i);
              fit();
            }}
          />
          {!!mode && (
            <>
              <SearchBox v={q} set={(v) => setFilter("map", v)} />
              <Select
                v={site}
                options={allSites}
                all="All sites|كل المواقع"
                set={(v) => setFilter("mapSite", v)}
              />
              <Select
                v={type}
                options={["Router", "Server", "Client", "Switch"]}
                all="All types|كل الأنواع"
                set={(v) => setFilter("mapType", v)}
              />
              <Btn
                title="Link details|تفاصيل الروابط"
                cls={info ? "active" : ""}
                onClick={() => I(!info)}
              >
                <Layers />
              </Btn>
            </>
          )}
          <div className="row">
            <Btn
              title="Zoom in|تكبير"
              onClick={() => Z(Math.min(4, zoom + 0.25))}
            >
              <ZoomIn />
            </Btn>
            <Btn
              title="Zoom out|تصغير"
              onClick={() => Z(Math.max(0.5, zoom - 0.25))}
            >
              <ZoomOut />
            </Btn>
            <Btn title="Fit|ملاءمة" onClick={fit}>
              <Scan />
            </Btn>
            <Btn
              title="Fullscreen|ملء الشاشة"
              onClick={() =>
                document.fullscreenElement
                  ? document.exitFullscreen()
                  : box.current?.requestFullscreen()
              }
            >
              <Maximize />
            </Btn>
          </div>
        </div>
        <div
          className="viewport"
          onPointerDown={(e) => {
            drag.current = [e.clientX - pos[0], e.clientY - pos[1]];
          }}
          onPointerMove={(e) => {
            if (e.buttons && drag.current.length)
              P([e.clientX - drag.current[0], e.clientY - drag.current[1]]);
          }}
          onPointerUp={() => (drag.current = [])}
          onPointerLeave={() => (drag.current = [])}
        >
          <div
            style={{
              transform:
                "translate(" +
                pos[0] +
                "px," +
                pos[1] +
                "px) scale(" +
                zoom +
                ")",
              height: "100%",
            }}
          >
            {!mode ? (
              <CampusMap full />
            ) : (
              <svg viewBox="0 0 1200 680" className="graph" direction="ltr">
                {[
                  [8, 6, 810, 320, "FAR   /   HQ"],
                  [832, 6, 360, 106, "ISP   /   EXT"],
                  ...sites
                    .slice(1)
                    .map((s, i) => [8 + i * 400, 365, 384, 306, s]),
                ].map(([x, y, w, h, n]) => (
                  <g key={n}>
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      rx="12"
                      fill="none"
                      stroke="var(--edge)"
                      strokeDasharray="6 5"
                    />
                    <text
                      x={+x + 12}
                      y={+y + 22}
                      fill="var(--muted)"
                      fontSize="14"
                    >
                      {n}
                    </text>
                  </g>
                ))}
                {links.map(({ a, b, purpose }) => {
                  const [x, y] = positions[a],
                    [u, v] = positions[b],
                    wan = model.wan.find((w) => w.site + "-R1" === b),
                    down = wan
                      ? !wan.link
                      : model.devices.some(
                          (d) => [a, b].includes(d.name) && d.status === 2,
                        );
                  const mid = wan ? 340 : v === 270 ? 220 : (y + v) / 2;
                  const d = wan
                    ? "M" + x + " " + y + " H25 V" + mid + " H" + u + " V" + v
                    : "M" + x + " " + y + " V" + mid + " H" + u + " V" + v;
                  return (
                    <g key={b}>
                      <path
                        d={d}
                        fill="none"
                        stroke={down && !wan ? "var(--red)" : "var(--edge2)"}
                        strokeWidth="2"
                      />
                      {wan && down && (
                        <path
                          d={"M" + u + " 340V" + v}
                          stroke="var(--red)"
                          strokeWidth="3"
                        />
                      )}
                      {wan && (
                        <path
                          d={"M" + (u + 6) + " 340V" + v}
                          stroke={wan.ok ? "var(--teal)" : "var(--red)"}
                          strokeDasharray="5 4"
                          strokeWidth="3"
                        />
                      )}
                      {info && (wan || purpose === "ZPF" || v === 270) && (
                        <text
                          x={wan ? u + 10 : v === 270 ? u : (x + u) / 2}
                          y={wan ? 359 : v === 270 ? 211 : 18}
                          textAnchor={wan ? "start" : "middle"}
                          fill="var(--muted)"
                          fontSize="12"
                        >
                          {wan
                            ? (wan.vpn ? "IPsec UP" : "IPsec DOWN") +
                              " · " +
                              (wan.ospf ? "FULL" : "DOWN")
                            : purpose.split(" representative")[0]}
                        </text>
                      )}
                    </g>
                  );
                })}
                {model.devices
                  .filter((d) => positions[d.name])
                  .map((d) => {
                    const [x, y] = positions[d.name];
                    return (
                      <g
                        key={d.name}
                        tabIndex={0}
                        role="button"
                        aria-label={d.name}
                        data-status={d.status}
                        opacity={match(d) ? 1 : 0.16}
                        className="camp"
                        transform={"translate(" + x + " " + y + ")"}
                        onClick={() => show("device", d.name)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") show("device", d.name);
                        }}
                      >
                        <rect
                          x="-63"
                          y="-28"
                          width="126"
                          height="56"
                          rx="7"
                          fill="var(--panel)"
                          stroke={
                            ["var(--edge2)", "var(--warn)", "var(--red)"][
                              d.status
                            ]
                          }
                        />
                        <g
                          transform="translate(-60 -11)"
                          color={
                            ["var(--teal)", "var(--warn)", "var(--red)"][
                              d.status
                            ]
                          }
                        >
                          <Icon name={d.name} />
                        </g>
                        <text
                          x="11"
                          y="0"
                          fill="var(--fg)"
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="600"
                        >
                          {d.name}
                        </text>
                        <text
                          x="10"
                          y="16"
                          fill="var(--muted)"
                          textAnchor="middle"
                          fontSize="11"
                        >
                          {d.ip || "PT · ZPF"}
                        </text>
                      </g>
                    );
                  })}
              </svg>
            )}
          </div>
        </div>
        <div className="row foot">
          <Status label="IPsec" />
          <Status n={1} label="Warning|تحذير" />
          <Status n={2} label="Down|متوقف" />
          <small>
            {tr(
              "FAR-R1-FW · Packet Tracer ZPF. Final ports pending confirmation.|جدار المناطق في نموذج Packet Tracer النهائي. المنافذ بانتظار التوثيق.",
            )}
          </small>
        </div>
      </div>
      {info && (
        <Panel
          title="IPv4 segmentation|تقسيم الشبكات"
          action={<small>900 Native · 999 Parking</small>}
        >
          <Table
            headers={["Site|الموقع", "VLAN", "CIDR", "Gateway|البوابة"]}
            rows={inv.subnets
              .filter((n) => !site || site === n.site)
              .map((n) => [n.site, n.vlan, n.cidr, n.gateway])}
          />
        </Panel>
      )}
    </>
  );
}

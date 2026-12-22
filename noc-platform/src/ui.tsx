import React, { useEffect, useRef } from "react";
import {
  X,
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Activity,
  ShieldCheck,
  Server,
  Router,
  Monitor,
  Network,
  Inbox,
} from "lucide-react";
import { prefs, tr, show, dialog, model, go } from "./store";
import { levels } from "./model";
export type Child = React.ReactNode;
export function Btn({
  children,
  title = "",
  onClick,
  cls = "",
  disabled = false,
  id,
}: {
  children: Child;
  title?: string;
  onClick: () => void;
  cls?: string;
  disabled?: boolean;
  id?: string;
}) {
  return (
    <button
      type="button"
      className={cls}
      onClick={onClick}
      disabled={disabled}
      title={tr(title)}
      aria-label={title ? tr(title) : undefined}
      data-id={id}
    >
      {children}
    </button>
  );
}
export function Select({
  v,
  set,
  options,
  labels = options,
  all = "",
  title = "",
}: {
  v: string;
  set: (s: string) => void;
  options: string[];
  labels?: string[];
  all?: string;
  title?: string;
}) {
  return (
    <select
      aria-label={tr(title || all || labels[0] || "Select")}
      value={v}
      onChange={(e) => set(e.target.value)}
    >
      {all && <option value="">{tr(all)}</option>}
      {options.map((x, i) => (
        <option key={x} value={x}>
          {tr(labels[i])}
        </option>
      ))}
    </select>
  );
}
export function SearchBox({
  v,
  set,
  label = "Search|بحث",
}: {
  v: string;
  set: (s: string) => void;
  label?: string;
}) {
  return (
    <label className="search">
      <Search />
      <input
        type="search"
        placeholder={tr(label)}
        value={v}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}
export function Panel({
  title,
  action,
  children,
  cls = "",
}: {
  title?: string;
  action?: Child;
  children: Child;
  cls?: string;
}) {
  return (
    <section className={"panel " + cls}>
      {(title || action) && (
        <div className="between panelhead">
          <h3>{tr(title || "")}</h3>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
export function Next({
  to,
  label = "View all|عرض الكل",
}: {
  to: string;
  label?: string;
}) {
  return (
    <Btn cls="text" onClick={() => go(to)}>
      {tr(label)}
      {prefs.ar ? <ChevronLeft /> : <ChevronRight />}
    </Btn>
  );
}
export function Status({ n = 0, label }: { n?: number; label?: string }) {
  return (
    <span className={"status c" + n}>
      <i />
      {tr(
        label || ["Operational|متصل", "Degraded|متأثر", "Offline|غير متصل"][n],
      )}
    </span>
  );
}
export function Severity({ n }: { n: number }) {
  return <span className={"badge b" + n}>{tr(levels[n])}</span>;
}
export function Device({ name }: { name: string }) {
  return (
    <Btn cls="text dev" onClick={() => show("device", name)}>
      <bdi>{name}</bdi>
      <ArrowUpRight size={12} />
    </Btn>
  );
}
export const icons: Record<string, typeof Server> = {
  Server,
  Router,
  Client: Monitor,
  Switch: Network,
  Firewall: ShieldCheck,
};
export function Icon({ name }: { name: string }) {
  const I =
    name === "FAR-R1-FW"
      ? ShieldCheck
      : icons[model.devices.find((d) => d.name === name)?.type || ""] ||
        Activity;
  return <I />;
}
export function Table({
  widths,
  headers,
  rows,
}: {
  widths?: number[];
  headers: string[];
  rows: Child[][];
}) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th
                key={i}
                style={widths ? { width: widths[i] + "%" } : undefined}
              >
                {tr(h)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{typeof c === "string" ? <bdi>{c}</bdi> : c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && (
        <p className="empty">
          <Inbox />
          {tr("No matching records|لا توجد سجلات مطابقة")}
        </p>
      )}
    </div>
  );
}
export function Modal({ title, children }: { title: string; children: Child }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    ref.current?.querySelector<HTMLInputElement>("input[type=search]")?.focus();
  }, [dialog]);
  return (
    <dialog
      ref={ref}
      onCancel={() => show()}
      onClick={(e) => {
        if (e.target === ref.current) show();
      }}
      aria-label={tr(title)}
    >
      <article>
        <div className="between">
          <h2>{tr(title)}</h2>
          <Btn title="Close|إغلاق" onClick={() => show()}>
            <X />
          </Btn>
        </div>
        {children}
      </article>
    </dialog>
  );
}
export function Bar({ n, inverse }: { n: number; inverse?: boolean }) {
  return (
    <div className="bar">
      <div
        style={{
          width: n + "%",
          background: (inverse ? n < 100 : n > 85) ? "var(--warn)" : undefined,
        }}
      />
    </div>
  );
}
export function Tabs({
  items,
  index,
  set,
}: {
  items: string[];
  index: number;
  set: (i: number) => void;
}) {
  return (
    <div className="tabs">
      {items.map((x, i) => (
        <Btn key={x} cls={index === i ? "active" : ""} onClick={() => set(i)}>
          {tr(x)}
        </Btn>
      ))}
    </div>
  );
}

import Link from "next/link";
import { money } from "@/lib/finance";
import type { Field } from "@/lib/resources";

export const PageHead = ({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-medium tracking-[-.05em]">{title}</h1>{intro && <p className="mt-1 max-w-2xl text-sm text-muted">{intro}</p>}</div><div className="flex flex-wrap gap-2">{children}</div></div>
);
const tones: Record<string, string> = { paid: "!bg-emerald-100", approved: "!bg-emerald-100", active: "!bg-emerald-100", verified: "!bg-emerald-100", matched: "!bg-emerald-100", reimbursed: "!bg-emerald-100", pending: "!bg-sun-soft", pending_approval: "!bg-sun-soft", submitted: "!bg-sun-soft", scheduled: "!bg-sky", received: "!bg-sky", rejected: "!bg-red-100", blocked: "!bg-red-100", invalid: "!bg-red-100", exception: "!bg-red-100" };
export const Status = ({ v }: { v: string }) => <span className={`pill ${tones[v] ?? ""}`}>{String(v).replaceAll("_", " ")}</span>;
export const Empty = ({ children }: { children: React.ReactNode }) => <p className="rounded-2xl border border-dashed border-neutral-300 p-8 text-center text-sm text-muted">{children}</p>;

export type Col = { key: string; label: string; money?: boolean };
const get = (r: any, k: string) => k.split(".").reduce((a, p) => a?.[p], r);
export function Table({ cols, rows, href, empty = "Nothing here yet." }: { cols: Col[]; rows: any[]; href?: (r: any) => string; empty?: string }) {
  if (!rows.length) return <Empty>{empty}</Empty>;
  return (
    <div className="box overflow-x-auto !p-2"><table className="tbl"><thead><tr>{cols.map(c => <th key={c.key}>{c.label}</th>)}</tr></thead>
      <tbody>{rows.map(r => <tr key={r.id}>{cols.map((c, i) => {
        const v = get(r, c.key);
        const body = c.money ? money(v, r.currency) : /status$/.test(c.key) ? <Status v={v} /> : v ?? "—";
        return <td key={c.key} className={c.money ? "whitespace-nowrap tabular-nums" : ""}>{i === 0 && href ? <Link href={href(r)} className="font-medium underline-offset-2 hover:underline">{body}</Link> : body}</td>;
      })}</tr>)}</tbody></table></div>
  );
}

export type Options = Record<string, { value: string; label: string }[]>;
export function Fields({ fields, values = {}, options = {} }: { fields: Field[]; values?: any; options?: Options }) {
  return <>{fields.map(f => {
    const v = values[f.name] ?? (f.type === "date" && f.required ? new Date().toISOString().slice(0, 10) : f.def ?? "");
    const common = { name: f.name, required: f.required, defaultValue: v, className: "field", key: String(v) };
    return (
      <label key={f.name} className={f.type === "textarea" ? "sm:col-span-2" : ""}><span className="label">{f.label}{f.required && " *"}</span>
        {f.type === "textarea" ? <textarea {...common} />
          : f.type === "select" ? <select {...common}>{f.options!.map(o => <option key={o} value={o}>{o.replaceAll("_", " ")}</option>)}</select>
          : f.type === "ref" ? <select {...common}><option value="">{f.required ? "Choose…" : "None"}</option>{options[f.ref!]?.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
          : <input {...common} type={f.type} step={f.type === "number" ? "0.01" : undefined} min={f.type === "number" ? 0 : undefined} pattern={f.pattern} maxLength={f.max} />}
      </label>);
  })}</>;
}

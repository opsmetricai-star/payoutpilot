"use client";
import { useState } from "react";
import { roi, type RoiInput } from "@/lib/roi";
import { plans } from "@/lib/plans";

const fields: [keyof RoiInput, string, string][] = [
  ["invoices", "Invoices per month", "Volume"], ["minutes", "Minutes of handling per invoice", "Volume"], ["hourly", "Loaded hourly cost ($)", "Cost and risk"],
  ["errorRate", "Invoices with errors (%)", "Cost and risk"], ["errorCost", "Cost to fix one error ($)", "Cost and risk"], ["reduction", "Effort you expect to remove (%)", "Cost and risk"],
];
const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function Calculator() {
  const [v, setV] = useState<RoiInput>({ invoices: 300, minutes: 15, hourly: 38, errorRate: 3, errorCost: 50, reduction: 50, planPrice: 57 });
  const r = roi(v);
  const set = (k: keyof RoiInput, x: string) => setV({ ...v, [k]: Math.max(0, Math.min(k === "reduction" || k === "errorRate" ? 100 : 1e7, Number(x) || 0)) });
  return (
    <div className="wrap grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="card p-8">{["Volume", "Cost and risk"].map((g, n) => <fieldset key={g} className="mb-6"><legend className="h-card mb-4"><span className="mr-3 inline-grid size-8 place-items-center rounded-full bg-sun text-sm">{n + 1}</span>{g}</legend><div className="grid gap-4 sm:grid-cols-2">{fields.filter(f => f[2] === g).map(([k, l]) => <label key={k}><span className="label">{l}</span><input type="number" min={0} className="field" value={v[k]} onChange={e => set(k, e.target.value)} /></label>)}</div></fieldset>)}
        <label><span className="label">PayoutPilot plan</span><select className="field" value={v.planPrice} onChange={e => set("planPrice", e.target.value)}>{plans.map(p => <option key={p.id} value={p.price}>{p.name} — ${p.price}/month</option>)}</select></label></div>
      <div className="rounded-[28px] bg-ink p-8 text-white" aria-live="polite"><p>Estimated net monthly saving</p><p className="h-hero glow-text my-3">{money(r.monthly)}</p>
        <dl className="mt-6 space-y-4">{[["Annual net saving", money(r.annual)], ["Hours recovered per month", r.hoursSaved.toFixed(1)], ["Labour value", money(r.labour)], ["Avoided error cost", money(r.errors)], ["Value ÷ plan price", `${r.multiple.toFixed(1)}×`]].map(([a, b]) => <div key={a} className="flex justify-between border-b border-white/15 pb-3"><dt>{a}</dt><dd className="font-semibold">{b}</dd></div>)}</dl></div>
    </div>
  );
}

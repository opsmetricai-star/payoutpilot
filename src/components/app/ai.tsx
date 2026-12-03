"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { askAssistant, captureInvoice, diagnoseSync, draftRequest, reportAgent, scanReceipt, scanTaxForm, suggestApprover, suggestPo } from "@/app/actions/ai";
import { saveBill } from "@/app/actions/app";
import { money } from "@/lib/finance";
import { billFields } from "@/lib/resources";
import { ActionForm } from "./forms";
import { Fields, type Options } from "./ui";

const Box = ({ title, children }: { title: string; children: React.ReactNode }) => <div className="box !bg-[#fff9e8]"><h2 className="mb-3 flex items-center gap-2 font-medium"><Sparkles size={18} /> {title}</h2>{children}</div>;
const Err = ({ s }: { s: { error?: string } | null }) => s?.error ? <p role="alert" className="mt-3 text-sm text-red-700">{s.error}</p> : null;
const Run = ({ p, children }: { p: boolean; children: React.ReactNode }) => <button className="btn btn-ink btn-sm" disabled={p}>{p ? "Working…" : children}</button>;
const File = () => <input type="file" name="file" required accept="application/pdf,image/png,image/jpeg,image/webp" className="max-w-full text-sm" />;

export function NewBill({ options, currency }: { options: Options; currency: string }) {
  const [state, run, pending] = useActionState(captureInvoice, null);
  const d: any = state?.data;
  const values = d ? { supplier_id: d.supplier_id, invoice_number: d.invoice_number, issue_date: d.issue_date, due_date: d.due_date, amount: d.total, tax_amount: d.tax, currency: d.currency ?? currency, gl_code: d.suggested_gl_code, description: d.description } : { currency };
  return (
    <div className="space-y-5">
      <Box title="Invoice Capture Agent">
        <form action={run} className="flex flex-wrap items-center gap-3"><File /><Run p={pending}>Read invoice</Run></form>
        <Err s={state} />
        {d && <div className="mt-3 text-sm"><p>Fields filled below. Review them before saving.{d.gl_reason && ` GL ${d.suggested_gl_code}: ${d.gl_reason}`}</p>{d.warnings.length > 0 && <ul className="mt-2 list-disc pl-5 text-amber-800">{d.warnings.map((w: string) => <li key={w}>{w}</li>)}</ul>}</div>}
      </Box>
      <div key={d?.file_path ?? "blank"}>
        <ActionForm action={saveBill.bind(null, null)} className="box grid gap-4 sm:grid-cols-2">
          <Fields fields={billFields} values={values} options={options} />
          <input type="hidden" name="file_path" value={d?.file_path ?? ""} />
          <input type="hidden" name="lines" value={d?.lines?.length ? JSON.stringify(d.lines) : ""} />
          {!d && <label className="sm:col-span-2"><span className="label">Attach document (optional)</span><input type="file" name="file" accept="application/pdf,image/*" className="text-sm" /></label>}
          <button className="btn btn-sun sm:col-span-2">Save draft bill</button>
        </ActionForm>
      </div>
    </div>
  );
}

export function ReceiptScan() {
  const [s, run, p] = useActionState(scanReceipt, null);
  return <Box title="Receipt Scan Agent"><form action={run} className="flex flex-wrap items-center gap-3"><File /><Run p={p}>Scan and create</Run></form><Err s={s} />{s?.data ? <p className="mt-3 text-sm">Expense created. <Link className="underline" href={`/app/expenses/${(s.data as any).id}`}>Check the details</Link>.</p> : null}</Box>;
}

export function TaxScan({ options }: { options: Options }) {
  const [s, run, p] = useActionState(scanTaxForm, null);
  const d: any = s?.data;
  return <Box title="Tax Form Scan Agent (W-9)"><form action={run} className="flex flex-wrap items-center gap-3"><select name="supplier_id" required className="field !w-56"><option value="">Supplier or payee…</option>{options.suppliers?.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select><File /><Run p={p}>Scan form</Run></form><Err s={s} />{d && <p className="mt-3 text-sm">Recorded {d.legal_name ?? "form"}. {d.problems.length ? `Check: ${d.problems.join(", ")}.` : "No problems detected."} Verify before marking it verified.</p>}</Box>;
}

export function RequestDraft() {
  const [s, run, p] = useActionState(draftRequest, null);
  return <Box title="Purchase Request Agent"><form action={run} className="flex flex-wrap gap-3"><input name="text" required minLength={8} maxLength={1000} className="field !w-auto grow" placeholder="e.g. Two laptops for new designers by next month, about $3,000" /><Run p={p}>Draft request</Run></form><Err s={s} />{s?.data ? <p className="mt-3 text-sm">Request “{(s.data as any).title}” added as pending. Review it below.</p> : null}</Box>;
}

export function BillAgents({ billId, canPo }: { billId: string; canPo: boolean }) {
  const [po, runPo, p1] = useActionState(suggestPo.bind(null, billId), null);
  const [ap, runAp, p2] = useActionState(suggestApprover.bind(null, billId), null);
  const a: any = po?.data, b: any = ap?.data;
  return <Box title="Bill agents"><div className="flex flex-wrap gap-3">{canPo && <form action={runPo}><Run p={p1}>Suggest purchase order</Run></form>}<form action={runAp}><Run p={p2}>Suggest approver</Run></form></div><Err s={po} /><Err s={ap} />{a && <p className="mt-3 text-sm"><b>{a.po ?? "No suitable order"}</b> — {a.reason}</p>}{b && <p className="mt-3 text-sm"><b>{b.name}</b> — {b.reason}</p>}</Box>;
}

export function ReportAgent() {
  const [s, run, p] = useActionState(reportAgent, null);
  const d: any = s?.data;
  return <Box title="Reporting Agent"><form action={run} className="flex flex-wrap gap-3"><input name="q" required minLength={5} maxLength={300} className="field !w-auto grow" placeholder="e.g. Paid spend by supplier since January" /><Run p={p}>Build report</Run></form><Err s={s} />{d && <div className="mt-4 overflow-x-auto"><h3 className="font-medium">{d.title}</h3>{d.rows.length ? <table className="tbl mt-2"><thead><tr><th>Group</th><th>Bills</th><th>Total</th></tr></thead><tbody>{d.rows.map((r: any) => <tr key={r.label}><td>{r.label}</td><td>{r.count}</td><td>{money(r.total, r.label.slice(-3).match(/^[A-Z]{3}$/) ? r.label.slice(-3) : "USD")}</td></tr>)}</tbody></table> : <p className="text-sm">No matching bills.</p>}</div>}</Box>;
}

export function Assistant() {
  const [log, setLog] = useState<{ q: string; answer: string }[]>([]);
  const [s, run, p] = useActionState(async (prev: any, f: FormData) => { const r = await askAssistant(prev, f); if (r?.data) setLog(l => [...l, r.data!]); return r; }, null);
  return <Box title="Ask about your workspace"><div className="mb-4 space-y-3">{log.map((m, i) => <div key={i} className="space-y-2 text-sm"><p className="ml-auto w-fit max-w-[80%] rounded-2xl bg-ink px-4 py-2 text-white">{m.q}</p><p className="max-w-[85%] whitespace-pre-wrap rounded-2xl bg-white px-4 py-3">{m.answer}</p></div>)}</div><form action={run} className="flex flex-wrap gap-3"><input name="q" required minLength={3} maxLength={500} className="field !w-auto grow" placeholder="Which bills are due in the next 7 days?" /><Run p={p}>Ask</Run></form><Err s={s} /></Box>;
}

export function SyncResolver() {
  const [s, run, p] = useActionState(diagnoseSync, null);
  const d: any = s?.data;
  return <Box title="Sync Resolution Agent"><form action={run}><textarea name="text" required minLength={10} maxLength={4000} className="field mb-3" placeholder="Paste the import error or the rejected row from your accounting system" /><Run p={p}>Diagnose</Run></form><Err s={s} />{d && <div className="mt-3 text-sm"><p>{d.likely_cause}</p><ol className="mt-2 list-decimal pl-5">{d.steps.map((x: string) => <li key={x}>{x}</li>)}</ol></div>}</Box>;
}

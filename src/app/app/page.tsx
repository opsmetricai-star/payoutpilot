import Link from "next/link";
import { Check } from "lucide-react";
import { PageHead, Table } from "@/components/app/ui";
import { aging, money, sum } from "@/lib/finance";
import { ctx } from "@/lib/session";

export default async function Dashboard() {
  const c = await ctx();
  const cur = c.org.base_currency;
  const [bills, suppliers, expenses, accounts, activity] = await Promise.all([
    c.db.from("bills").select("*, suppliers(name)").eq("org_id", c.orgId).order("created_at", { ascending: false }).limit(2000),
    c.db.from("suppliers").select("id", { count: "exact", head: true }).eq("org_id", c.orgId),
    c.db.from("expenses").select("amount,currency,status").eq("org_id", c.orgId).eq("status", "submitted"),
    c.db.from("bank_accounts").select("balance,currency").eq("org_id", c.orgId),
    c.db.from("audit_logs").select("*").eq("org_id", c.orgId).order("created_at", { ascending: false }).limit(6),
  ]);
  const all = bills.data ?? [];
  const base = all.filter(b => b.currency === cur);
  const today = new Date().toISOString().slice(0, 10);
  const open = base.filter(b => !["paid", "rejected"].includes(b.status));
  const buckets = aging(open.map(b => ({ amount: Number(b.amount), due_date: b.due_date })), today);
  const max = Math.max(1, ...buckets.map(b => b.total));
  const kpis = [
    ["Open payables", money(sum(open.map(b => b.amount)), cur), "/app/bills"],
    ["Awaiting approval", String(all.filter(b => b.status === "pending_approval").length + (expenses.data?.length ?? 0)), "/app/approvals"],
    ["Overdue", money(sum(open.filter(b => b.due_date < today).map(b => b.amount)), cur), "/app/bills?status=overdue"],
    ["Cash on hand", money(sum((accounts.data ?? []).filter(a => a.currency === cur).map(a => a.balance)), cur), "/app/treasury"],
  ];
  const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - 5 + i); return d.toISOString().slice(0, 7); });
  const spend = months.map(m => ({ m, t: sum(base.filter(b => b.status === "paid" && b.issue_date.startsWith(m)).map(b => b.amount)) }));
  const smax = Math.max(1, ...spend.map(s => s.t));
  const steps = [["Add a supplier", !!suppliers.count, "/app/suppliers"], ["Enter or capture a bill", all.length > 0, "/app/bills/new"], ["Approve a bill", all.some(b => ["approved", "scheduled", "paid"].includes(b.status)), "/app/approvals"], ["Add a bank balance", !!accounts.data?.length, "/app/treasury"]] as const;
  return (
    <>
      <PageHead title="Dashboard" intro={`Figures in ${cur}. Bills in other currencies appear in lists and reports.`} />
      {steps.some(s => !s[1]) && <div className="box mb-5 !bg-sun-soft"><h2 className="font-medium">Get set up</h2><ol className="mt-3 grid gap-2 sm:grid-cols-4">{steps.map(([l, done, h]) => <li key={l}><Link href={h} className="flex items-center gap-2 rounded-xl bg-white p-3 text-sm"><span className={`grid size-5 place-items-center rounded-full ${done ? "bg-ink text-white" : "border border-neutral-400"}`}>{done && <Check size={13} />}</span>{l}</Link></li>)}</ol></div>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{kpis.map(([l, v, h]) => <Link href={h} key={l} className="box hover:border-sun"><p className="text-sm text-muted">{l}</p><p className="mt-2 text-3xl font-medium tracking-[-.05em]">{v}</p></Link>)}</div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="box"><h2 className="mb-4 font-medium">Payables aging</h2>{buckets.map(b => <div key={b.label} className="mb-3 grid grid-cols-[70px_1fr_110px] items-center gap-3 text-sm"><span>{b.label}</span><div className="h-4 rounded bg-mist"><div className="h-4 rounded bg-sun" style={{ width: `${(b.total / max) * 100}%` }} /></div><span className="text-right tabular-nums">{money(b.total, cur)}</span></div>)}</section>
        <section className="box"><h2 className="mb-4 font-medium">Paid bills by issue month</h2><div className="flex h-44 items-end gap-3">{spend.map(s => <div key={s.m} className="flex h-full flex-1 flex-col justify-end text-center" title={money(s.t, cur)}><div className="rounded-t-lg bg-sage" style={{ height: `${(s.t / smax) * 85}%`, minHeight: 2 }} /><span className="mt-2 text-xs text-muted">{s.m.slice(5)}/{s.m.slice(2, 4)}</span></div>)}</div></section>
      </div>
      <h2 className="mb-3 mt-8 text-lg font-medium">Recent bills</h2>
      <Table cols={[{ key: "invoice_number", label: "Number" }, { key: "suppliers.name", label: "Supplier" }, { key: "due_date", label: "Due" }, { key: "amount", label: "Amount", money: true }, { key: "status", label: "Status" }]} rows={all.slice(0, 8)} href={r => `/app/bills/${r.id}`} empty="No bills yet." />
      <h2 className="mb-3 mt-8 text-lg font-medium">Activity</h2>
      <ul className="box divide-y divide-neutral-100 text-sm">{activity.data?.length ? activity.data.map(a => <li key={a.id} className="flex justify-between gap-3 py-2"><span>{a.table_name.replaceAll("_", " ")}: {a.action}</span><time className="text-muted">{a.created_at.slice(0, 16).replace("T", " ")}</time></li>) : <li className="text-muted">No activity yet.</li>}</ul>
    </>
  );
}

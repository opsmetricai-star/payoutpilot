import { ReportAgent } from "@/components/app/ai";
import { Empty, PageHead } from "@/components/app/ui";
import { aging, money, sum } from "@/lib/finance";
import { ctx } from "@/lib/session";

export default async function Reports() {
  const c = await ctx();
  const cur = c.org.base_currency;
  const [bills, expenses] = await Promise.all([
    c.db.from("bills").select("amount,due_date,status,gl_code,suppliers(name)").eq("org_id", c.orgId).eq("currency", cur).neq("status", "rejected").limit(5000),
    c.db.from("expenses").select("amount,category").eq("org_id", c.orgId).eq("currency", cur).neq("status", "rejected").limit(5000),
  ]);
  const group = (rows: any[], key: (r: any) => string) => [...new Set(rows.map(key))].map(k => ({ k, v: sum(rows.filter(r => key(r) === k).map(r => r.amount)) })).sort((a, b) => b.v - a.v).slice(0, 10);
  const open = (bills.data ?? []).filter(b => b.status !== "paid").map(b => ({ amount: Number(b.amount), due_date: b.due_date }));
  const charts: [string, { k: string; v: number }[]][] = [
    ["Top suppliers by billed value", group(bills.data ?? [], (r: any) => r.suppliers?.name)],
    ["Billed value by GL code", group(bills.data ?? [], r => r.gl_code || "Uncoded")],
    ["Expenses by category", group(expenses.data ?? [], r => r.category)],
    ["Open payables aging", aging(open, new Date().toISOString().slice(0, 10)).map(a => ({ k: a.label, v: a.total }))],
  ];
  return (
    <>
      <PageHead title="Reports" intro={`Computed from your records, in ${cur}.`}><a className="btn btn-line btn-sm" href="/app/export/bills">Bills CSV</a><a className="btn btn-line btn-sm" href="/app/export/expenses">Expenses CSV</a><a className="btn btn-line btn-sm" href="/app/export/tax-summary">Year-end payee summary</a></PageHead>
      <div className="mb-5"><ReportAgent /></div>
      <div className="grid gap-5 lg:grid-cols-2">{charts.map(([t, rows]) => { const max = Math.max(1, ...rows.map(r => r.v)); return <section key={t} className="box"><h2 className="mb-4 font-medium">{t}</h2>{rows.some(r => r.v) ? rows.map(r => <div key={r.k} className="mb-3 text-sm"><div className="flex justify-between gap-3"><span className="truncate">{r.k}</span><span className="tabular-nums">{money(r.v, cur)}</span></div><div className="mt-1 h-2.5 rounded bg-mist"><div className="h-2.5 rounded bg-sun" style={{ width: `${(r.v / max) * 100}%` }} /></div></div>) : <Empty>No data yet.</Empty>}</section>; })}</div>
    </>
  );
}

import Link from "next/link";
import { PageHead } from "@/components/app/ui";
import { forecast, money, sum } from "@/lib/finance";
import { currencies } from "@/lib/resources";
import { ctx } from "@/lib/session";

export default async function Treasury({ searchParams }: { searchParams: Promise<{ currency?: string }> }) {
  const c = await ctx();
  const p = (await searchParams).currency;
  const cur = p && currencies.includes(p) ? p : c.org.base_currency;
  const [accounts, bills, entries] = await Promise.all([
    c.db.from("bank_accounts").select("*").eq("org_id", c.orgId),
    c.db.from("bills").select("amount,due_date").eq("org_id", c.orgId).eq("currency", cur).not("status", "in", "(paid,rejected,draft)"),
    c.db.from("cash_entries").select("*").eq("org_id", c.orgId),
  ]);
  const mine = (accounts.data ?? []).filter(a => a.currency === cur);
  const opening = sum(mine.map(a => a.balance));
  // Expected movements carry no currency of their own: they are treated as base currency.
  const moves = cur === c.org.base_currency ? (entries.data ?? []).map(e => ({ ...e, amount: Number(e.amount) })) : [];
  const f = forecast(opening, (bills.data ?? []).map(b => ({ amount: Number(b.amount), due_date: b.due_date })), moves, new Date().toISOString().slice(0, 10));
  const max = Math.max(1, ...f.map(w => Math.abs(w.balance)));
  const low = f.reduce((a, w) => w.balance < a.balance ? w : a);
  const used = [...new Set([c.org.base_currency, ...(accounts.data ?? []).map(a => a.currency)])];
  return (
    <>
      <PageHead title="Treasury" intro="Opening balance plus expected receipts, less submitted bills and other outflows, week by week."><Link href="/app/bank-accounts" className="btn btn-line btn-sm">Bank accounts</Link><Link href="/app/cash-entries" className="btn btn-line btn-sm">Expected movements</Link></PageHead>
      <nav className="mb-4 flex gap-1">{used.map(u => <Link key={u} href={`?currency=${u}`} className={`rounded-full px-4 py-2 text-sm ${u === cur ? "bg-ink text-white" : "bg-white"}`}>{u}</Link>)}</nav>
      <div className="grid gap-4 sm:grid-cols-3">{[["Cash today", money(opening, cur)], ["Balance in 13 weeks", money(f[12].balance, cur)], [`Lowest point · week ${low.week}`, money(low.balance, cur)]].map(([l, v]) => <div key={l} className="box"><p className="text-sm text-muted">{l}</p><p className="mt-2 text-3xl font-medium tracking-[-.05em]">{v}</p></div>)}</div>
      {low.balance < 0 && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">Forecast cash goes negative in the week of {low.start}.</p>}
      <div className="box mt-5"><div className="flex h-48 items-end gap-1.5" role="img" aria-label="13 week cash forecast">{f.map(w => <div key={w.week} title={`${w.start}: ${money(w.balance, cur)}`} className={`flex-1 rounded-t ${w.balance < 0 ? "bg-red-400" : "bg-sage"}`} style={{ height: `${Math.max(2, (Math.abs(w.balance) / max) * 100)}%` }} />)}</div></div>
      <div className="box mt-5 overflow-x-auto !p-2"><table className="tbl"><thead><tr><th>Week</th><th>Starting</th><th>In</th><th>Out</th><th>Closing balance</th></tr></thead><tbody>{f.map(w => <tr key={w.week}><td>{w.week}</td><td>{w.start}</td><td>{money(w.inflow, cur)}</td><td>{money(w.outflow, cur)}</td><td className="font-medium">{money(w.balance, cur)}</td></tr>)}</tbody></table></div>
    </>
  );
}

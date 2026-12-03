import { Empty, PageHead } from "@/components/app/ui";
import { money, sum } from "@/lib/finance";
import { currencies } from "@/lib/resources";
import { ctx } from "@/lib/session";

async function rates(base: string): Promise<{ date: string; rates: Record<string, number> } | null> {
  try {
    const r = await fetch(`https://api.frankfurter.app/latest?from=${base}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

export default async function Fx({ searchParams }: { searchParams: Promise<{ from?: string; to?: string; amount?: string }> }) {
  const p = await searchParams;
  const c = await ctx();
  const pick = (v: string | undefined, d: string) => v && currencies.includes(v) ? v : d;
  const from = pick(p.from, c.org.base_currency), to = pick(p.to, from === "EUR" ? "USD" : "EUR");
  const amount = Math.max(0, Math.min(1e12, Number(p.amount ?? 1000) || 0));
  const data = await rates(from);
  const rate = from === to ? 1 : data?.rates[to];
  const { data: open } = await c.db.from("bills").select("amount,currency").eq("org_id", c.orgId).not("status", "in", "(paid,rejected)");
  const exposure = [...new Set((open ?? []).map(b => b.currency))].map(k => ({ k, total: sum(open!.filter(b => b.currency === k).map(b => b.amount)) }));
  return (
    <>
      <PageHead title="FX rates" intro="Indicative central-bank reference rates for planning. Your bank or provider sets the executed rate and fees." />
      <form className="box grid items-end gap-4 sm:grid-cols-4">
        <label><span className="label">Amount</span><input name="amount" type="number" step="0.01" min="0" defaultValue={amount} className="field" /></label>
        {([["from", from], ["to", to]] as const).map(([n, v]) => <label key={n}><span className="label capitalize">{n}</span><select name={n} defaultValue={v} className="field">{currencies.map(x => <option key={x}>{x}</option>)}</select></label>)}
        <button className="btn btn-sun">Convert</button>
      </form>
      {rate ? <div className="box mt-5"><p className="text-4xl font-medium tracking-[-.05em]">≈ {money(amount * rate, to)}</p><p className="mt-2 text-sm text-muted">1 {from} = {rate} {to} · rate date {data?.date ?? "n/a"} · source: frankfurter.app</p></div>
        : <div className="mt-5"><Empty>{data ? `No reference rate published for ${from} → ${to}.` : "The rate service could not be reached, or this base currency is not published."}</Empty></div>}
      <h2 className="mb-3 mt-8 text-lg font-medium">Open payables by currency</h2>
      {!exposure.length ? <Empty>No open payables.</Empty> : <div className="grid gap-4 sm:grid-cols-3">{exposure.map(e => <div key={e.k} className="box"><p className="text-sm text-muted">{e.k}</p><p className="text-2xl font-medium">{money(e.total, e.k)}</p>{e.k !== from && data?.rates[e.k] && <p className="text-sm text-muted">≈ {money(e.total / data.rates[e.k], from)}</p>}</div>)}</div>}
    </>
  );
}

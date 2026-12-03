// Deterministic money calculations. Work in integer cents to avoid floating point drift.
export const cents = (n: number | string) => Math.round(Number(n) * 100);
export const fromCents = (c: number) => c / 100;
export const money = (n: number | string, currency = "USD") => {
  try { return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(Number(n)); }
  catch { return `${currency} ${Number(n).toFixed(2)}`; }
};
export const sum = (xs: (number | string)[]) => fromCents(xs.reduce<number>((a, x) => a + cents(x), 0));

const DAY = 86400000;
const day = (s: string) => Date.parse(s.slice(0, 10) + "T00:00:00Z");

export function aging(bills: { amount: number; due_date: string }[], today: string) {
  const buckets = [["Not due", 0], ["1–30", 0], ["31–60", 0], ["61–90", 0], ["90+", 0]] as [string, number][];
  for (const b of bills) {
    const late = Math.floor((day(today) - day(b.due_date)) / DAY);
    const i = late <= 0 ? 0 : late <= 30 ? 1 : late <= 60 ? 2 : late <= 90 ? 3 : 4;
    buckets[i][1] += cents(b.amount);
  }
  return buckets.map(([label, c]) => ({ label, total: fromCents(c) }));
}

export type CashEntry = { direction: "in" | "out"; amount: number; expected_on: string; recurrence: "once" | "weekly" | "monthly" };

/** 13-week forecast. Overdue payables fall into week 1. */
export function forecast(opening: number, bills: { amount: number; due_date: string }[], entries: CashEntry[], today: string, weeks = 13) {
  const start = day(today);
  const inflow = new Array(weeks).fill(0), outflow = new Array(weeks).fill(0);
  const week = (t: number) => Math.floor((t - start) / (7 * DAY));
  for (const b of bills) { const w = Math.max(0, week(day(b.due_date))); if (w < weeks) outflow[w] += cents(b.amount); }
  const end = start + weeks * 7 * DAY;
  for (const e of entries) {
    const first = new Date(day(e.expected_on));
    for (let n = 0; n < 600; n++) {
      let t: number;
      if (e.recurrence === "monthly") {
        const y = first.getUTCFullYear(), m = first.getUTCMonth() + n;
        t = Date.UTC(y, m, Math.min(first.getUTCDate(), new Date(Date.UTC(y, m + 1, 0)).getUTCDate()));
      } else t = first.getTime() + n * (e.recurrence === "weekly" ? 7 * DAY : 0);
      if (t >= end) break;
      if (t >= start) (e.direction === "in" ? inflow : outflow)[week(t)] += cents(e.amount);
      if (e.recurrence === "once") break;
    }
  }
  let bal = cents(opening);
  return inflow.map((i, w) => {
    bal += i - outflow[w];
    return { week: w + 1, start: new Date(start + w * 7 * DAY).toISOString().slice(0, 10), inflow: fromCents(i), outflow: fromCents(outflow[w]), balance: fromCents(bal) };
  });
}

/** Matches bank lines (outgoing, negative or positive) to paid payments: reference first, then a unique exact amount. */
export function reconcile(lines: { id: string; description: string; amount: number }[], payments: { id: string; reference: string; amount: number }[]) {
  const free = new Map(payments.map(p => [p.id, p]));
  const out: { line: string; payment: string }[] = [];
  const take = (line: string, payment: string) => { out.push({ line, payment }); free.delete(payment); };
  const rest: typeof lines = [];
  for (const l of lines) {
    const p = [...free.values()].find(p => l.description.toUpperCase().includes(p.reference.toUpperCase()) && cents(Math.abs(l.amount)) === cents(p.amount));
    if (p) take(l.id, p.id); else rest.push(l);
  }
  for (const l of rest) {
    if (l.amount >= 0) continue;
    const same = [...free.values()].filter(p => cents(p.amount) === cents(-l.amount));
    const rivals = rest.filter(x => x.amount === l.amount);
    if (same.length === 1 && rivals.length === 1) take(l.id, same[0].id);
  }
  return out;
}

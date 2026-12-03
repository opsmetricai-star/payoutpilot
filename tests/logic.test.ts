import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { parseCsv, toCsv } from "../src/lib/csv";
import { aging, forecast, reconcile, sum } from "../src/lib/finance";
import { roi } from "../src/lib/roi";
import { planForAmount, verifyStripe } from "../src/lib/stripe";

describe("csv", () => {
  it("parses quotes, commas and newlines", () => {
    expect(parseCsv('Name,Note\r\n"Acme, Inc","said ""hi""\nbye"\r\n')).toEqual([{ name: "Acme, Inc", note: 'said "hi"\nbye' }]);
  });
  it("neutralises formulas but keeps negative numbers", () => {
    expect(toCsv(["a", "b"], [["=SUM(A1)", -5]])).toBe("a,b\r\n'=SUM(A1),-5\r\n");
  });
});

describe("finance", () => {
  it("adds without floating point drift", () => expect(sum([0.1, 0.2])).toBe(0.3));
  it("buckets aging", () => {
    const r = aging([{ amount: 10, due_date: "2026-01-10" }, { amount: 5, due_date: "2025-11-01" }], "2026-01-01");
    expect(r[0].total).toBe(10); expect(r[3].total).toBe(5);
  });
  it("forecasts 13 weeks with overdue and recurring items", () => {
    const f = forecast(1000, [{ amount: 100, due_date: "2025-12-01" }], [{ direction: "in", amount: 50, expected_on: "2026-01-31", recurrence: "monthly" }], "2026-01-01");
    expect(f).toHaveLength(13);
    expect(f[0].outflow).toBe(100);
    expect(f.reduce((a, w) => a + w.inflow, 0)).toBe(150); // 31 Jan, 28 Feb, 31 Mar
    expect(f[12].balance).toBe(1050);
  });
  it("reconciles by reference, then unique amount only", () => {
    const pay = [{ id: "a", reference: "PP-AAA", amount: 20 }, { id: "b", reference: "PP-BBB", amount: 30 }];
    expect(reconcile([{ id: "1", description: "wire pp-aaa", amount: -20 }, { id: "2", description: "x", amount: -30 }], pay)).toEqual([{ line: "1", payment: "a" }, { line: "2", payment: "b" }]);
    expect(reconcile([{ id: "1", description: "x", amount: -30 }, { id: "2", description: "y", amount: -30 }], pay)).toEqual([]);
  });
  it("computes ROI", () => expect(roi({ invoices: 100, minutes: 12, hourly: 30, errorRate: 0, errorCost: 0, reduction: 50, planPrice: 47 }).monthly).toBe(253));
});

describe("stripe", () => {
  const body = '{"id":"evt_1"}', secret = "whsec_test", now = 1_800_000_000_000;
  const t = now / 1000;
  const sig = `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${body}`).digest("hex")}`;
  it("accepts a genuine signature only", () => {
    expect(verifyStripe(body, sig, secret, now)).toBe(true);
    expect(verifyStripe(body + " ", sig, secret, now)).toBe(false);
    expect(verifyStripe(body, sig, "other", now)).toBe(false);
    expect(verifyStripe(body, sig, secret, now + 3_600_000)).toBe(false);
    expect(verifyStripe(body, "t=1,v1=zz", secret, 1000)).toBe(false);
  });
  it("maps amounts to plans", () => { expect(planForAmount(5700)).toBe("growth"); expect(planForAmount(1)).toBeNull(); });
});

import { toCsv } from "@/lib/csv";
import { sum } from "@/lib/finance";
import { layouts } from "@/lib/layouts";
import { ctx } from "@/lib/session";

export async function GET(req: Request, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  const q = new URL(req.url).searchParams;
  const { db, orgId } = await ctx(); // RLS scopes every query to the member's workspace
  const send = (name: string, body: string) => new Response(body, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${name}.csv"`, "cache-control": "no-store" } });

  if (kind === "bills" || kind === "ledger") {
    const key = q.get("layout") ?? "netsuite";
    if (!Object.hasOwn(layouts, key)) return new Response("Unknown layout", { status: 404 });
    let query = db.from("bills").select("*, suppliers(name)").eq("org_id", orgId).order("issue_date").limit(5000);
    if (kind === "ledger") query = query.in("status", ["approved", "scheduled", "paid"]);
    const { data } = await query;
    const { cols } = layouts[key];
    return send(kind === "ledger" ? `ledger-${key}` : "bills", toCsv(cols.map(c => c[0]), (data ?? []).map((b: any) => cols.map(([, k]) => k === "vendor" ? b.suppliers?.name : ["amount", "tax_amount"].includes(k) ? Number(b[k]) : b[k]))));
  }
  if (kind === "payments" || kind === "batch") {
    let query = db.from("payments").select("*, suppliers(name,email,bank_name,bank_routing,bank_account_last4,paypal_email), bills(invoice_number)").eq("org_id", orgId).limit(5000);
    if (kind === "batch") query = query.eq("batch_id", q.get("id") ?? "");
    const { data } = await query;
    return send(kind === "batch" ? "payment-file" : "payments", toCsv(["Reference", "Payee", "Email", "Method", "Bank", "Routing/SWIFT", "Account ending", "PayPal", "Amount", "Currency", "Invoice", "Status"],
      (data ?? []).map((p: any) => [p.reference, p.suppliers.name, p.suppliers.email, p.method, p.suppliers.bank_name, p.suppliers.bank_routing, p.suppliers.bank_account_last4, p.suppliers.paypal_email, Number(p.amount), p.currency, p.bills.invoice_number, p.status])));
  }
  if (kind === "expenses") {
    const { data } = await db.from("expenses").select("*").eq("org_id", orgId).order("spent_on").limit(5000);
    return send("expenses", toCsv(["Date", "Merchant", "Category", "Amount", "Currency", "Status", "Note"], (data ?? []).map(e => [e.spent_on, e.merchant, e.category, Number(e.amount), e.currency, e.status, e.note])));
  }
  if (kind === "tax-summary") {
    const year = Number(q.get("year")) || new Date().getUTCFullYear();
    const { data } = await db.from("payments").select("amount,currency,supplier_id, suppliers(name,country,tax_form_status)").eq("org_id", orgId).eq("status", "paid").eq("currency", "USD").gte("paid_at", `${year}-01-01`).lt("paid_at", `${year + 1}-01-01`).limit(20000);
    const by = new Map<string, any[]>();
    for (const p of data ?? []) by.set(p.supplier_id, [...(by.get(p.supplier_id) ?? []), p]);
    const rows = [...by.values()].map(ps => ({ s: ps[0].suppliers as any, total: sum(ps.map(p => p.amount)) })).filter(r => r.s.country === "US" && r.total >= 600);
    return send(`payee-summary-${year}`, toCsv(["Payee", "Country", "Tax form status", "USD paid", "Year"], rows.map(r => [r.s.name, r.s.country, r.s.tax_form_status, r.total, year])));
  }
  return new Response("Unknown export", { status: 404 });
}

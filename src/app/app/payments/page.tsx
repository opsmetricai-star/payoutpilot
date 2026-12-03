import { createBatch, settleBatch } from "@/app/actions/app";
import { ActionForm } from "@/components/app/forms";
import { Empty, PageHead, Status, Table } from "@/components/app/ui";
import { money } from "@/lib/finance";
import { ctx, isAdmin } from "@/lib/session";

export default async function Payments() {
  const c = await ctx();
  const [bills, batches, payments] = await Promise.all([
    c.db.from("bills").select("*, suppliers(name,status,bank_account_last4,paypal_email,payment_method,bank_changed_at,tax_form_status)").eq("org_id", c.orgId).eq("status", "approved").order("due_date"),
    c.db.from("payment_batches").select("*").eq("org_id", c.orgId).order("created_at", { ascending: false }).limit(50),
    c.db.from("payments").select("*, suppliers(name)").eq("org_id", c.orgId).order("created_at", { ascending: false }).limit(200),
  ]);
  const may = isAdmin(c.role);
  const flag = (s: any) => s.status === "blocked" ? "Blocked supplier" : !s.bank_account_last4 && !s.paypal_email && s.payment_method !== "check" ? "Missing payment details" : s.bank_changed_at && Date.now() - Date.parse(s.bank_changed_at) < 30 * 86400000 ? "Details changed recently — verify" : s.tax_form_status !== "verified" ? "Tax form not verified" : "";
  return (
    <>
      <PageHead title="Payments" intro="Batch approved bills, download the payment file, release it through your bank, then record the outcome. PayoutPilot does not move money."><a href="/app/export/payments" className="btn btn-line btn-sm">Export all payments</a></PageHead>
      <h2 className="mb-3 text-lg font-medium">Ready to pay</h2>
      {!bills.data?.length ? <Empty>No approved bills are waiting.</Empty> : (
        <ActionForm action={createBatch} className="space-y-3">
          <div className="box overflow-x-auto !p-2"><table className="tbl"><thead><tr><th /><th>Supplier</th><th>Bill</th><th>Due</th><th>Amount</th><th>Checks</th></tr></thead><tbody>
            {bills.data.map(b => <tr key={b.id}><td><input type="checkbox" name="bill" value={b.id} aria-label={`Select ${b.invoice_number}`} disabled={!may} /></td><td>{b.suppliers.name}</td><td>{b.invoice_number}</td><td>{b.due_date}</td><td className="tabular-nums">{money(b.amount, b.currency)}</td><td>{flag(b.suppliers) ? <span className="pill !bg-red-100">{flag(b.suppliers)}</span> : <span className="pill !bg-emerald-100">Clear</span>}</td></tr>)}
          </tbody></table></div>
          {may ? <div className="flex flex-wrap gap-3"><input name="name" placeholder="Batch name (optional)" maxLength={120} className="field !w-64" /><button className="btn btn-sun">Create payment batch</button></div> : <p className="text-sm text-muted">Only admins can create batches.</p>}
        </ActionForm>)}
      <h2 className="mb-3 mt-8 text-lg font-medium">Batches</h2>
      {!batches.data?.length && <Empty>No batches yet.</Empty>}
      <div className="space-y-3">{batches.data?.map(p => <div key={p.id} className="box flex flex-wrap items-center gap-4"><div className="grow"><p className="font-medium">{p.name}</p><p className="text-sm text-muted">{p.created_at.slice(0, 10)}</p></div><Status v={p.status} /><b>{money(p.total, p.currency)}</b><a href={`/app/export/batch?id=${p.id}`} className="btn btn-line btn-sm">Payment file</a>
        {may && p.status === "scheduled" && <ActionForm action={settleBatch.bind(null, p.id)} confirm="Confirm this outcome? Only mark paid after your bank has released the payments." className="flex gap-2"><button name="outcome" value="paid" className="btn btn-ink btn-sm">Mark paid</button><button name="outcome" value="canceled" className="btn btn-line btn-sm">Cancel batch</button></ActionForm>}</div>)}</div>
      <h2 className="mb-3 mt-8 text-lg font-medium">Payment history</h2>
      <Table cols={[{ key: "reference", label: "Reference" }, { key: "suppliers.name", label: "Supplier" }, { key: "method", label: "Method" }, { key: "amount", label: "Amount", money: true }, { key: "status", label: "Status" }]} rows={payments.data ?? []} href={r => `/app/bills/${r.bill_id}`} empty="No payments yet." />
    </>
  );
}

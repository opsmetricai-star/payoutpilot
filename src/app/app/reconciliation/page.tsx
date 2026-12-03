import { importStatement, runReconciliation } from "@/app/actions/app";
import { ActionForm } from "@/components/app/forms";
import { PageHead, Table } from "@/components/app/ui";
import { canWrite, ctx, isAdmin } from "@/lib/session";

export default async function Reconciliation() {
  const c = await ctx();
  const [lines, open] = await Promise.all([
    c.db.from("bank_lines").select("*, payments(reference)").eq("org_id", c.orgId).order("posted_on", { ascending: false }).limit(300),
    c.db.from("payments").select("*, suppliers(name)").eq("org_id", c.orgId).eq("status", "paid").is("reconciled_at", null),
  ]);
  const rows = (lines.data ?? []).map(l => ({ ...l, currency: c.org.base_currency, match: l.payments?.reference ?? "Unmatched" }));
  const matched = rows.filter(r => r.payment_id).length;
  return (
    <>
      <PageHead title="Reconciliation" intro={`${matched} of ${rows.length} statement lines matched · ${open.data?.length ?? 0} paid payments still unreconciled.`}>
        {isAdmin(c.role) && <ActionForm action={runReconciliation}><button className="btn btn-sun btn-sm">Run matching</button></ActionForm>}
      </PageHead>
      {canWrite(c.role) && <ActionForm action={importStatement} className="box mb-5 grid gap-3"><h2 className="font-medium">Import bank statement</h2><p className="text-sm text-muted">Columns: date (YYYY-MM-DD), description, amount (negative for money out).</p><input type="file" name="csv" accept=".csv,text/csv" className="text-sm" /><textarea name="text" className="field font-mono !text-xs" placeholder={"date,description,amount\n2026-01-15,TRANSFER PP-1A2B3C4D5E,-480.15"} /><button className="btn btn-ink btn-sm justify-self-start">Import</button></ActionForm>}
      <h2 className="mb-3 text-lg font-medium">Statement lines</h2>
      <Table cols={[{ key: "posted_on", label: "Date" }, { key: "description", label: "Description" }, { key: "amount", label: "Amount", money: true }, { key: "match", label: "Matched payment" }]} rows={rows} empty="Import a statement to begin." />
      <h2 className="mb-3 mt-8 text-lg font-medium">Unreconciled payments</h2>
      <Table cols={[{ key: "reference", label: "Reference" }, { key: "suppliers.name", label: "Supplier" }, { key: "amount", label: "Amount", money: true }]} rows={open.data ?? []} empty="All paid payments are reconciled." />
    </>
  );
}

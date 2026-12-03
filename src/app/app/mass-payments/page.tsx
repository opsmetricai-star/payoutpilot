import Link from "next/link";
import { importPayouts, submitDrafts } from "@/app/actions/app";
import { ActionForm } from "@/components/app/forms";
import { PageHead, Table } from "@/components/app/ui";
import { canWrite, ctx } from "@/lib/session";

export default async function MassPayments() {
  const c = await ctx();
  const { data } = await c.db.from("bills").select("*, suppliers!inner(name,kind)").eq("org_id", c.orgId).eq("suppliers.kind", "payee").order("created_at", { ascending: false }).limit(300);
  const Import = ({ mode, title, note, sample }: { mode: "csv" | "self_billing"; title: string; note: string; sample: string }) => (
    <ActionForm action={importPayouts.bind(null, mode)} className="box grid content-start gap-3"><h2 className="font-medium">{title}</h2><p className="text-sm text-muted">{note}</p><input type="file" name="csv" accept=".csv,text/csv" className="text-sm" /><textarea name="text" className="field font-mono !text-xs" placeholder={sample} /><button className="btn btn-ink btn-sm justify-self-start">Create drafts</button></ActionForm>
  );
  return (
    <>
      <PageHead title="Payout runs" intro="Create payouts in bulk, send them through approval, then batch them from Payments."><Link href="/app/payees" className="btn btn-line btn-sm">Manage payees</Link><Link href="/app/payments" className="btn btn-sun btn-sm">Go to payments</Link></PageHead>
      {canWrite(c.role) && <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <Import mode="csv" title="Import payouts" note="Columns: email, amount, currency, reference, description, due_date" sample={"email,amount,currency,reference\nana@studio.test,480.15,USD,ROY-2041"} />
        <Import mode="self_billing" title="Generate self-billed invoices" note="Columns: email, amount, currency, description. Invoice numbers are generated." sample={"email,amount,currency,description\nana@studio.test,480.15,USD,September revenue share"} />
      </div>}
      {canWrite(c.role) && <ActionForm action={submitDrafts.bind(null, "payouts")} className="mb-4"><button className="btn btn-sun btn-sm">Submit all imported drafts for approval</button></ActionForm>}
      <Table cols={[{ key: "invoice_number", label: "Reference" }, { key: "suppliers.name", label: "Payee" }, { key: "amount", label: "Amount", money: true }, { key: "source", label: "Source" }, { key: "status", label: "Status" }]} rows={data ?? []} href={r => `/app/bills/${r.id}`} empty="No payouts yet. Add payees, then import." />
    </>
  );
}

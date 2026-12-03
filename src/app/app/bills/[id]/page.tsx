import Link from "next/link";
import { notFound } from "next/navigation";
import { decideBill, deleteBill, saveBill, submitBill } from "@/app/actions/app";
import { BillAgents } from "@/components/app/ai";
import { ActionForm } from "@/components/app/forms";
import { Fields, PageHead, Status, Table } from "@/components/app/ui";
import { money } from "@/lib/finance";
import { refOptions } from "@/lib/options";
import { billFields } from "@/lib/resources";
import { canApprove, canWrite, ctx } from "@/lib/session";

export default async function BillPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await ctx();
  const { data: b } = await c.db.from("bills").select("*, suppliers(name,status,tax_form_status,bank_changed_at)").eq("id", id).eq("org_id", c.orgId).maybeSingle();
  if (!b) notFound();
  const [options, { data: approvals }] = await Promise.all([
    refOptions(billFields),
    c.db.from("approvals").select("*, profiles(full_name,email)").eq("bill_id", id).order("created_at"),
  ]);
  const doc = b.file_path ? (await c.db.storage.from("documents").createSignedUrl(b.file_path, 300)).data?.signedUrl : null;
  const editable = canWrite(c.role) && ["draft", "rejected"].includes(b.status);
  const s = b.suppliers;
  const risks = [s.status === "blocked" && "Supplier is blocked.", s.tax_form_status !== "verified" && `Tax form is ${s.tax_form_status}.`, s.bank_changed_at && `Supplier payment details changed on ${s.bank_changed_at.slice(0, 10)}.`, b.match_status === "exception" && "Does not match its purchase order within tolerance."].filter(Boolean) as string[];
  return (
    <>
      <PageHead title={`${s.name} · ${b.invoice_number}`} intro={`${money(b.amount, b.currency)} due ${b.due_date} · source: ${b.source.replaceAll("_", " ")}`}>
        <Link href="/app/bills" className="btn btn-line btn-sm">Back</Link>{doc && <a href={doc} target="_blank" rel="noreferrer" className="btn btn-ink btn-sm">View document</a>}
      </PageHead>
      <div className="space-y-5">
        <p className="flex flex-wrap gap-2"><Status v={b.status} /><Status v={b.match_status} />{b.status === "pending_approval" && <span className="pill">{approvals?.length ?? 0} of {b.approvals_required} approvals</span>}</p>
        {risks.length > 0 && <ul className="box list-disc !border-red-200 !bg-red-50 !pl-9 text-sm text-red-800">{risks.map(r => <li key={r}>{r}</li>)}</ul>}
        {b.status === "pending_approval" && canApprove(c.role) && <ActionForm action={decideBill.bind(null, id)} className="box flex flex-wrap gap-3"><input name="comment" placeholder="Comment (optional)" maxLength={500} className="field !w-auto grow" /><button name="decision" value="approved" className="btn btn-sun">Approve</button><button name="decision" value="rejected" className="btn btn-line">Reject</button></ActionForm>}
        {editable && <ActionForm action={submitBill.bind(null, id)}><button className="btn btn-sun">Submit for approval</button></ActionForm>}
        {canWrite(c.role) && ["draft", "rejected", "pending_approval"].includes(b.status) && <BillAgents billId={id} canPo={!b.po_id} />}
        {editable ? <ActionForm action={saveBill.bind(null, id)} className="box grid gap-4 sm:grid-cols-2"><Fields fields={billFields} values={b} options={options} /><label className="sm:col-span-2"><span className="label">Replace document</span><input type="file" name="file" accept="application/pdf,image/*" className="text-sm" /></label><button className="btn btn-ink sm:col-span-2">Save changes</button></ActionForm>
          : <dl className="box grid gap-4 sm:grid-cols-3">{billFields.map(f => <div key={f.name}><dt className="text-xs text-muted">{f.label}</dt><dd>{f.ref ? options[f.ref]?.find(o => o.value === b[f.name])?.label ?? "—" : String(b[f.name] ?? "—")}</dd></div>)}</dl>}
        {b.lines?.length > 0 && <><h2 className="text-lg font-medium">Line items</h2><Table cols={[{ key: "description", label: "Description" }, { key: "quantity", label: "Qty" }, { key: "amount", label: "Amount", money: true }]} rows={b.lines.map((l: any, i: number) => ({ ...l, id: i, currency: b.currency }))} /></>}
        <h2 className="text-lg font-medium">Approval history</h2>
        <Table cols={[{ key: "who", label: "Person" }, { key: "decision", label: "Decision" }, { key: "comment", label: "Comment" }, { key: "at", label: "When" }]} rows={(approvals ?? []).map((a: any) => ({ ...a, who: a.profiles?.full_name || a.profiles?.email, at: a.created_at.slice(0, 16).replace("T", " ") }))} empty="No decisions yet." />
        {editable && <ActionForm action={deleteBill.bind(null, id)} confirm="Delete this bill? This cannot be undone."><button className="btn btn-line btn-sm text-red-700">Delete bill</button></ActionForm>}
      </div>
    </>
  );
}

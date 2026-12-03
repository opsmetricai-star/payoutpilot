import Link from "next/link";
import { notFound } from "next/navigation";
import { addCardTransaction, deleteRecord, orderFromRequest, saveRecord } from "@/app/actions/app";
import { ActionForm } from "@/components/app/forms";
import { Fields, PageHead, Status, Table } from "@/components/app/ui";
import { money, sum } from "@/lib/finance";
import { refOptions } from "@/lib/options";
import { resources } from "@/lib/resources";
import { canWrite, ctx, isAdmin } from "@/lib/session";

export default async function RecordPage({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource: key, id } = await params;
  if (!Object.hasOwn(resources, key) || !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const res = resources[key];
  const c = await ctx();
  const { data: row } = await c.db.from(res.table).select("*").eq("id", id).eq("org_id", c.orgId).maybeSingle();
  if (!row) notFound();
  const options = await refOptions(res.fields);
  const may = res.adminOnly ? isAdmin(c.role) : canWrite(c.role);
  const locked = (key === "expenses" && row.status !== "submitted") || (key === "procurement" && row.status !== "pending");
  const doc = row.file_path ? (await c.db.storage.from("documents").createSignedUrl(row.file_path, 300)).data?.signedUrl : null;

  let extra: React.ReactNode = null;
  if (res.table === "suppliers") {
    const [{ data: bills }, { data: forms }] = await Promise.all([
      c.db.from("bills").select("*").eq("supplier_id", id).order("created_at", { ascending: false }).limit(50),
      c.db.from("tax_forms").select("*").eq("supplier_id", id),
    ]);
    const link = `${process.env.NEXT_PUBLIC_SITE_URL || ""}/portal/${row.portal_token}`;
    extra = <>
      <div className="box"><h2 className="font-medium">Self-service portal link</h2><p className="mt-1 text-sm text-muted">Send this private link only to {row.name}. Anyone holding it can update their details.</p><code className="mt-2 block select-all break-all rounded-lg bg-page p-3 text-xs">{link}</code><p className="mt-2 text-sm">Tax form: <Status v={row.tax_form_status} /> · {forms?.length ?? 0} on file</p>{row.bank_changed_at && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">Payment details changed on {row.bank_changed_at.slice(0, 10)}. Verify through a known phone number before paying.</p>}</div>
      <h2 className="text-lg font-medium">Bills</h2><Table cols={[{ key: "invoice_number", label: "Number" }, { key: "due_date", label: "Due" }, { key: "amount", label: "Amount", money: true }, { key: "status", label: "Status" }]} rows={bills ?? []} href={r => `/app/bills/${r.id}`} />
    </>;
  }
  if (key === "cards") {
    const { data: tx } = await c.db.from("card_transactions").select("*").eq("card_id", id).order("spent_on", { ascending: false }).limit(200);
    const month = new Date().toISOString().slice(0, 7);
    const spent = sum((tx ?? []).filter(t => t.spent_on.startsWith(month)).map(t => t.amount));
    const pct = Math.min(100, (spent / Number(row.monthly_limit)) * 100);
    extra = <>
      <div className="box"><p className="text-sm">This month: <b>{money(spent, row.currency)}</b> of {money(row.monthly_limit, row.currency)}</p><div className="mt-2 h-3 rounded-full bg-mist"><div className={`h-3 rounded-full ${spent > row.monthly_limit ? "bg-red-500" : "bg-sun"}`} style={{ width: `${pct}%` }} /></div>{spent > row.monthly_limit && <p className="mt-2 text-sm text-red-700">Over the internal limit.</p>}</div>
      {canWrite(c.role) && <ActionForm action={addCardTransaction.bind(null, id)} className="box grid gap-3 sm:grid-cols-4"><input name="merchant" required placeholder="Merchant" className="field" /><input name="amount" type="number" step="0.01" min="0.01" required placeholder="Amount" className="field" /><input name="spent_on" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className="field" /><button className="btn btn-ink">Add transaction</button></ActionForm>}
      <Table cols={[{ key: "merchant", label: "Merchant" }, { key: "spent_on", label: "Date" }, { key: "amount", label: "Amount", money: true }]} rows={(tx ?? []).map(t => ({ ...t, currency: row.currency }))} />
    </>;
  }
  if (key === "procurement" && row.status === "approved" && isAdmin(c.role)) {
    const sup = await refOptions([{ name: "supplier_id", label: "", type: "ref", ref: "suppliers" }]);
    extra = <ActionForm action={orderFromRequest.bind(null, id)} className="box flex flex-wrap items-end gap-3"><Fields fields={[{ name: "supplier_id", label: "Supplier", type: "ref", ref: "suppliers", required: true }]} values={row} options={sup} /><button className="btn btn-sun">Create purchase order</button></ActionForm>;
  }

  return (
    <>
      <PageHead title={row.name || row.title || row.merchant || row.po_number || row.label || row.legal_name} intro={res.singular}>
        <Link href={`/app/${key}`} className="btn btn-line btn-sm">Back</Link>{doc && <a href={doc} target="_blank" rel="noreferrer" className="btn btn-ink btn-sm">View document</a>}
      </PageHead>
      <div className="space-y-5">
        {row.status && <p><Status v={row.status} /></p>}
        {may && !locked ? (
          <ActionForm action={saveRecord.bind(null, key, id)} className="box grid gap-4 sm:grid-cols-2"><Fields fields={res.fields} values={row} options={options} /><button className="btn btn-sun sm:col-span-2">Save changes</button></ActionForm>
        ) : (
          <dl className="box grid gap-4 sm:grid-cols-2">{res.fields.map(f => <div key={f.name}><dt className="text-xs text-muted">{f.label}</dt><dd>{f.type === "ref" ? options[f.ref!]?.find(o => o.value === row[f.name])?.label ?? "—" : String(row[f.name] ?? "—")}</dd></div>)}</dl>
        )}
        {extra}
        {may && !locked && <ActionForm action={deleteRecord.bind(null, key, id)} confirm={`Delete this ${res.singular}? This cannot be undone.`}><button className="btn btn-line btn-sm text-red-700">Delete {res.singular}</button></ActionForm>}
      </div>
    </>
  );
}

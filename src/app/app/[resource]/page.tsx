import { notFound } from "next/navigation";
import { importSuppliers, saveRecord } from "@/app/actions/app";
import { ReceiptScan, RequestDraft, TaxScan } from "@/components/app/ai";
import { ActionForm } from "@/components/app/forms";
import { Fields, PageHead, Table } from "@/components/app/ui";
import { refOptions } from "@/lib/options";
import { resources } from "@/lib/resources";
import { canWrite, ctx, isAdmin } from "@/lib/session";

export default async function ResourcePage({ params, searchParams }: { params: Promise<{ resource: string }>; searchParams: Promise<{ q?: string }> }) {
  const key = (await params).resource;
  if (!Object.hasOwn(resources, key)) notFound();
  const res = resources[key];
  const c = await ctx();
  const q = ((await searchParams).q ?? "").slice(0, 80);
  const join = res.columns.some(x => x.key.startsWith("suppliers.")) ? "*, suppliers(name)" : "*";
  let query = c.db.from(res.table).select(join).eq("org_id", c.orgId).order("created_at", { ascending: false }).limit(200);
  if (res.filter) query = query.match(res.filter);
  const searchCol = res.columns.find(x => !x.money && !x.key.includes(".") && !/date|on$|as_of/.test(x.key))?.key;
  if (q && searchCol) query = query.ilike(searchCol, `%${q.replace(/[%_\\]/g, "")}%`);
  const { data, error } = await query;
  const options = await refOptions(res.fields);
  const may = res.adminOnly ? isAdmin(c.role) : canWrite(c.role);
  const people = res.table === "suppliers";
  return (
    <>
      <PageHead title={res.title} intro={res.intro}><form className="flex gap-2"><input name="q" defaultValue={q} placeholder="Search" aria-label="Search" className="field !h-10 !w-48" /></form></PageHead>
      <div className="space-y-5">
        {may && key === "expenses" && <ReceiptScan />}
        {may && key === "procurement" && <RequestDraft />}
        {may && key === "tax-forms" && <TaxScan options={options} />}
        {may && (
          <details className="box"><summary className="cursor-pointer font-medium">+ New {res.singular}</summary>
            <ActionForm action={saveRecord.bind(null, key, null)} className="mt-4 grid gap-4 sm:grid-cols-2">
              <Fields fields={res.fields} options={options} values={{ currency: c.org.base_currency }} />
              {(key === "expenses" || key === "tax-forms") && <label className="sm:col-span-2"><span className="label">Document (optional)</span><input type="file" name="file" accept="application/pdf,image/*" className="text-sm" /></label>}
              <button className="btn btn-sun sm:col-span-2">Create {res.singular}</button>
            </ActionForm>
          </details>)}
        {may && people && (
          <details className="box"><summary className="cursor-pointer font-medium">Import from CSV</summary>
            <ActionForm action={importSuppliers.bind(null, key === "payees" ? "payee" : "supplier")} className="mt-4 grid gap-3">
              <p className="text-sm text-muted">Columns: name, email, country, currency.</p><input type="file" name="csv" accept=".csv,text/csv" className="text-sm" />
              <textarea name="text" className="field font-mono !text-xs" placeholder={"name,email,country,currency\nAcme Supply,ap@acme.test,US,USD"} />
              <button className="btn btn-ink btn-sm justify-self-start">Import</button>
            </ActionForm>
          </details>)}
        {error ? <p role="alert" className="text-red-700">Could not load records: {error.message}</p>
          : <Table cols={res.columns} rows={data ?? []} href={r => `/app/${key}/${r.id}`} empty={q ? "No matches." : `No ${res.title.toLowerCase()} yet.`} />}
        {key === "expenses" && <p className="text-sm text-muted">Approvals happen in the Approvals queue.</p>}
      </div>
    </>
  );
}

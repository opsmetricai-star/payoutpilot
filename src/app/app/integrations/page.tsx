import Link from "next/link";
import { createApiKey, revokeApiKey } from "@/app/actions/app";
import { SyncResolver } from "@/components/app/ai";
import { ActionForm } from "@/components/app/forms";
import { Empty, PageHead } from "@/components/app/ui";
import { layouts } from "@/lib/layouts";
import { ctx, isAdmin } from "@/lib/session";

export default async function Integrations() {
  const c = await ctx();
  const { data: keys } = await c.db.from("api_keys").select("id,name,prefix,created_at,last_used_at,revoked_at").eq("org_id", c.orgId).order("created_at", { ascending: false });
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  return (
    <>
      <PageHead title="Integrations" intro="File-based ledger exports, CSV imports and the payout API." />
      <h2 className="mb-3 text-lg font-medium">Ledger exports (approved, scheduled and paid bills)</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{Object.entries(layouts).map(([k, l]) => <a key={k} href={`/app/export/ledger?layout=${k}`} className="box hover:border-sun"><b className="font-medium">{l.name}</b><p className="text-sm text-muted">Download CSV</p></a>)}</div>
      <p className="mt-2 text-sm text-muted">Column layouts to map in your system&apos;s import tool; not certified native connectors. Import suppliers on the <Link href="/app/suppliers" className="underline">Suppliers</Link> page.</p>
      <div className="mt-6"><SyncResolver /></div>
      <h2 className="mb-3 mt-8 text-lg font-medium">API keys</h2>
      {isAdmin(c.role) ? <>
        <ActionForm action={createApiKey} className="box mb-3 flex flex-wrap gap-3"><input name="name" required maxLength={80} placeholder="Key name" className="field !w-64" /><button className="btn btn-sun">Create key</button></ActionForm>
        <div className="space-y-2">{!keys?.length && <Empty>No keys yet.</Empty>}{keys?.map(k => <div key={k.id} className="box flex flex-wrap items-center gap-4 text-sm"><b>{k.name}</b><code>{k.prefix}…</code><span className="grow text-muted">{k.revoked_at ? "Revoked" : k.last_used_at ? `Last used ${k.last_used_at.slice(0, 10)}` : "Never used"}</span>{!k.revoked_at && <ActionForm action={revokeApiKey.bind(null, k.id)} confirm="Revoke this key? Integrations using it will stop working."><button className="btn btn-line btn-sm">Revoke</button></ActionForm>}</div>)}</div>
      </> : <Empty>Only admins manage API keys.</Empty>}
      <h2 className="mb-3 mt-8 text-lg font-medium">API reference</h2>
      <pre className="overflow-x-auto rounded-2xl bg-ink p-5 text-xs leading-6 text-white">{`GET  ${site}/api/v1/payees
GET  ${site}/api/v1/payouts
POST ${site}/api/v1/payouts
Authorization: Bearer pp_live_...

{ "payee_email": "ana@studio.test", "payee_name": "Ana Silva",
  "reference": "ROY-2041", "amount": 480.15, "currency": "USD",
  "description": "Royalty share", "due_date": "2026-12-31" }

201 created · 401 bad key · 409 duplicate reference · 422 invalid body`}</pre>
    </>
  );
}

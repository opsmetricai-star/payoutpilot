import Link from "next/link";
import { notFound } from "next/navigation";
import { activatePlan } from "@/app/actions/admin";
import { ActionForm } from "@/components/app/forms";
import { Empty, PageHead, Table } from "@/components/app/ui";
import { plans } from "@/lib/plans";
import { getUser, platformAdmins } from "@/lib/session";
import { adminClient, adminConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Platform admin", robots: { index: false } };
export default async function Admin() {
  const { user } = await getUser();
  if (!user.email_confirmed_at || !platformAdmins().includes(user.email!.toLowerCase())) notFound();
  if (!adminConfigured()) return <div className="p-8"><Empty>SUPABASE_SERVICE_ROLE_KEY is required.</Empty></div>;
  const db = adminClient();
  const [orgs, leads] = await Promise.all([
    db.from("organizations").select("id,name,created_at,subscriptions(plan,status,source,current_period_end)").order("created_at", { ascending: false }).limit(200),
    db.from("leads").select("*").order("created_at", { ascending: false }).limit(200),
  ]);
  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-8">
      <PageHead title="Platform admin" intro="Manual activation is for payments you have verified in the Stripe dashboard."><Link href="/app" className="btn btn-line btn-sm">Back to app</Link></PageHead>
      <div className="space-y-2">{orgs.data?.map((o: any) => { const s = Array.isArray(o.subscriptions) ? o.subscriptions[0] : o.subscriptions; return <div key={o.id} className="box flex flex-wrap items-center gap-3"><div className="grow"><b className="font-medium">{o.name}</b><p className="text-xs text-muted">{o.id} · {s ? `${s.plan} / ${s.status} (${s.source})` : "no subscription"}</p></div>
        <ActionForm action={activatePlan.bind(null, o.id)} className="flex flex-wrap gap-2"><select name="plan" defaultValue={s?.plan ?? "starter"} className="field !h-10 !w-32">{plans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}<option value="cancel">Cancel plan</option></select><input name="months" type="number" min="1" max="36" defaultValue="1" aria-label="Months" className="field !h-10 !w-20" /><button className="btn btn-ink btn-sm">Apply</button></ActionForm></div>; })}</div>
      <h2 className="mb-3 mt-8 text-lg font-medium">Website enquiries</h2>
      <Table cols={[{ key: "at", label: "Date" }, { key: "type", label: "Type" }, { key: "name", label: "Name" }, { key: "email", label: "Email" }, { key: "company", label: "Company" }, { key: "message", label: "Message" }]} rows={(leads.data ?? []).map(l => ({ ...l, at: l.created_at.slice(0, 10) }))} empty="No enquiries yet." />
    </main>
  );
}

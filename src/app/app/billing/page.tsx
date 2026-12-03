import { PageHead } from "@/components/app/ui";
import { plans } from "@/lib/plans";
import { ctx, isAdmin } from "@/lib/session";

export default async function Billing({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const wanted = (await searchParams).plan;
  const c = await ctx();
  const month = new Date().toISOString().slice(0, 7) + "-01";
  const head = { count: "exact" as const, head: true };
  const [sub, bills, ai, users, entities] = await Promise.all([
    c.db.from("subscriptions").select("*").eq("org_id", c.orgId).maybeSingle(),
    c.db.from("bills").select("*", head).eq("org_id", c.orgId).gte("created_at", month),
    c.db.from("usage_events").select("*", head).eq("org_id", c.orgId).eq("kind", "ai").gte("created_at", month),
    c.db.from("memberships").select("*", head).eq("org_id", c.orgId),
    c.db.from("entities").select("*", head).eq("org_id", c.orgId),
  ]);
  const usage: [string, number, number][] = [["Bills this month", bills.count ?? 0, c.limits.bills], ["AI actions this month", ai.count ?? 0, c.limits.ai], ["Users", users.count ?? 0, c.limits.users], ["Entities", entities.count ?? 0, c.limits.entities]];
  const link = (base: string) => { const u = new URL(base); u.searchParams.set("client_reference_id", c.orgId); u.searchParams.set("prefilled_email", c.user.email!); return u.toString(); };
  const s = sub.data;
  return (
    <>
      <PageHead title="Billing & usage" intro={s ? `${s.plan} plan · ${s.status.replace("_", " ")} · activated by ${s.source}${s.current_period_end ? ` · period ends ${s.current_period_end.slice(0, 10)}` : ""}` : c.limits.plan === "trial" ? `Free trial until ${c.org.trial_ends_at.slice(0, 10)}` : "No active plan. Existing data stays readable; new bills and AI actions are paused."} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{usage.map(([l, n, max]) => <div key={l} className="box"><p className="text-sm text-muted">{l}</p><p className="mt-1 text-2xl font-medium">{n} <span className="text-sm text-muted">/ {max}</span></p><div className="mt-2 h-2 rounded bg-mist"><div className={`h-2 rounded ${n >= max ? "bg-red-500" : "bg-sun"}`} style={{ width: `${max ? Math.min(100, (n / max) * 100) : 100}%` }} /></div></div>)}</div>
      <h2 className="mb-3 mt-8 text-lg font-medium">Plans</h2>
      <div className="grid gap-4 lg:grid-cols-3">{plans.map(p => { const current = c.limits.plan === p.id; return <div key={p.id} className={`box flex flex-col ${wanted === p.id ? "!border-2 !border-sun" : ""}`}><h3 className="text-xl font-medium">{p.name}</h3><p className="my-2"><span className="text-4xl tracking-[-.05em]">${p.price}</span>/month</p><ul className="grow space-y-1 text-sm"><li>{p.limits.bills.toLocaleString("en-US")} bills a month</li><li>{p.limits.users} users</li><li>{p.limits.entities} entities</li><li>{p.limits.ai.toLocaleString("en-US")} AI actions a month</li></ul>
        {current ? <span className="btn btn-line mt-4">Current plan</span> : isAdmin(c.role) ? <a href={link(p.link)} target="_blank" rel="noreferrer" className="btn btn-sun mt-4">{s ? "Switch" : "Subscribe"} to {p.name}</a> : <p className="mt-4 text-sm text-muted">Ask an admin to change plans.</p>}</div>; })}</div>
      <p className="mt-4 text-sm text-muted">Payment happens on Stripe. Your plan changes only after Stripe sends a signed confirmation to our server (or a platform administrator activates it); returning from checkout does not activate anything by itself. Refresh this page after paying. When switching plans, cancel the previous Stripe subscription to avoid paying twice.{plans[0].link.includes("/test_") && " These are Stripe test-mode links: no real money is charged."}</p>
    </>
  );
}

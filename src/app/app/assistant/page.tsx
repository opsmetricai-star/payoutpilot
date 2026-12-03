import Link from "next/link";
import { Assistant } from "@/components/app/ai";
import { PageHead } from "@/components/app/ui";
import { aiConfigured } from "@/lib/ai";
import { ctx } from "@/lib/session";

const agents = [["Invoice Capture", "/app/bills/new"], ["PO Matching & Approver", "/app/bills"], ["Reporting", "/app/reports"], ["Purchase Request", "/app/procurement"], ["Tax Form Scan", "/app/tax-forms"], ["Receipt Scan", "/app/expenses"], ["Sync Resolution", "/app/integrations"]];
export default async function Page() {
  const c = await ctx();
  const { count } = await c.db.from("usage_events").select("*", { count: "exact", head: true }).eq("org_id", c.orgId).eq("kind", "ai").gte("created_at", new Date().toISOString().slice(0, 7) + "-01");
  return (
    <>
      <PageHead title="PayoutPilot AI" intro={`${count ?? 0} of ${c.limits.ai} AI actions used this month. The assistant is read-only.`} />
      {!aiConfigured() && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">AI is not configured: add GEMINI_API_KEY to the server environment.</p>}
      <Assistant />
      <h2 className="mb-3 mt-8 text-lg font-medium">Task agents</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{agents.map(([n, h]) => <Link key={n} href={h} className="box hover:border-sun"><b className="font-medium">{n} Agent</b><p className="text-sm text-muted">Open</p></Link>)}</div>
    </>
  );
}

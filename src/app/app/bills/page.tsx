import Link from "next/link";
import { PageHead, Table } from "@/components/app/ui";
import { ctx } from "@/lib/session";

const tabs = ["all", "draft", "pending_approval", "approved", "scheduled", "paid", "rejected", "overdue"];
export default async function Bills({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const status = (await searchParams).status ?? "all";
  const c = await ctx();
  let q = c.db.from("bills").select("*, suppliers(name)").eq("org_id", c.orgId).order("due_date").limit(300);
  if (status === "overdue") q = q.lt("due_date", new Date().toISOString().slice(0, 10)).not("status", "in", "(paid,rejected)");
  else if (status !== "all" && tabs.includes(status)) q = q.eq("status", status);
  const { data } = await q;
  return (
    <>
      <PageHead title="Bills" intro="Every invoice and payout, from draft to paid."><a href="/app/export/bills" className="btn btn-line btn-sm">Export CSV</a><Link href="/app/bills/new" className="btn btn-sun btn-sm">New bill</Link></PageHead>
      <nav className="no-scrollbar mb-4 flex gap-1 overflow-x-auto">{tabs.map(t => <Link key={t} href={`/app/bills?status=${t}`} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm ${status === t ? "bg-ink text-white" : "bg-white"}`}>{t.replaceAll("_", " ")}</Link>)}</nav>
      <Table cols={[{ key: "invoice_number", label: "Number" }, { key: "suppliers.name", label: "Supplier" }, { key: "due_date", label: "Due" }, { key: "amount", label: "Amount", money: true }, { key: "match_status", label: "PO match status" }, { key: "status", label: "Status" }]} rows={data ?? []} href={r => `/app/bills/${r.id}`} empty="No bills in this view." />
    </>
  );
}

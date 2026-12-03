import Link from "next/link";
import { decideBill, decideRecord } from "@/app/actions/app";
import { ActionForm } from "@/components/app/forms";
import { Empty, PageHead, Status } from "@/components/app/ui";
import { money } from "@/lib/finance";
import { canApprove, ctx } from "@/lib/session";

export default async function Approvals() {
  const c = await ctx();
  const [bills, requests, expenses] = await Promise.all([
    c.db.from("bills").select("*, suppliers(name)").eq("org_id", c.orgId).eq("status", "pending_approval").order("due_date"),
    c.db.from("purchase_requests").select("*").eq("org_id", c.orgId).eq("status", "pending"),
    c.db.from("expenses").select("*").eq("org_id", c.orgId).in("status", ["submitted", "approved"]),
  ]);
  const may = canApprove(c.role);
  const Row = ({ title, sub, amount, status, href, children }: any) => <div className="box flex flex-wrap items-center gap-4"><div className="min-w-52 grow"><Link href={href} className="font-medium hover:underline">{title}</Link><p className="text-sm text-muted">{sub}</p></div><Status v={status} /><b className="tabular-nums">{amount}</b>{may && <div className="w-full sm:w-auto">{children}</div>}</div>;
  const Btns = ({ a, b }: { a: [string, string]; b?: [string, string] }) => <><div className="flex gap-2"><button name="decision" value={a[0]} className="btn btn-sun btn-sm">{a[1]}</button>{b && <button name="decision" value={b[0]} className="btn btn-line btn-sm">{b[1]}</button>}</div></>;
  const none = !bills.data?.length && !requests.data?.length && !expenses.data?.length;
  return (
    <>
      <PageHead title="Approvals" intro={may ? "Decide what is waiting. You cannot approve your own entries when another approver exists." : "You can follow progress; deciding requires an approver role."} />
      {none && <Empty>Nothing is waiting for a decision.</Empty>}
      <div className="space-y-3">
        {bills.data?.map(b => <Row key={b.id} title={`Bill ${b.invoice_number} · ${b.suppliers.name}`} sub={`Due ${b.due_date} · needs ${b.approvals_required} approval(s) · ${b.match_status.replace("_", " ")}`} amount={money(b.amount, b.currency)} status={b.status} href={`/app/bills/${b.id}`}><ActionForm action={decideBill.bind(null, b.id)}><Btns a={["approved", "Approve"]} b={["rejected", "Reject"]} /></ActionForm></Row>)}
        {requests.data?.map(r => <Row key={r.id} title={`Request · ${r.title}`} sub={r.department || "No department"} amount={money(r.amount, r.currency)} status={r.status} href={`/app/procurement/${r.id}`}><ActionForm action={decideRecord.bind(null, "request", r.id)}><Btns a={["approved", "Approve"]} b={["rejected", "Reject"]} /></ActionForm></Row>)}
        {expenses.data?.map(e => <Row key={e.id} title={`Expense · ${e.merchant}`} sub={`${e.category} · ${e.spent_on}`} amount={money(e.amount, e.currency)} status={e.status} href={`/app/expenses/${e.id}`}><ActionForm action={decideRecord.bind(null, "expense", e.id)}>{e.status === "submitted" ? <Btns a={["approved", "Approve"]} b={["rejected", "Reject"]} /> : <Btns a={["reimbursed", "Mark reimbursed"]} />}</ActionForm></Row>)}
      </div>
    </>
  );
}

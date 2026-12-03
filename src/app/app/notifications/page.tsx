import Link from "next/link";
import { markNotificationsRead } from "@/app/actions/app";
import { ActionForm } from "@/components/app/forms";
import { Empty, PageHead } from "@/components/app/ui";
import { ctx } from "@/lib/session";

export default async function Notifications() {
  const c = await ctx();
  const { data } = await c.db.from("notifications").select("*").eq("org_id", c.orgId).order("created_at", { ascending: false }).limit(100);
  return (
    <>
      <PageHead title="Notifications"><ActionForm action={markNotificationsRead}><button className="btn btn-line btn-sm">Mark all read</button></ActionForm></PageHead>
      {!data?.length && <Empty>No notifications.</Empty>}
      <div className="space-y-2">{data?.map(n => <Link key={n.id} href={n.href || "/app"} className={`box block ${n.read_by.includes(c.user.id) ? "opacity-60" : "!border-sun"}`}><b className="font-medium">{n.title}</b><p className="text-sm text-muted">{n.body} · {n.created_at.slice(0, 10)}</p></Link>)}</div>
    </>
  );
}

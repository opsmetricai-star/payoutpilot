import { PageHead, Table } from "@/components/app/ui";
import { ctx } from "@/lib/session";

export default async function Audit() {
  const c = await ctx();
  const [{ data }, { data: members }] = await Promise.all([
    c.db.from("audit_logs").select("*").eq("org_id", c.orgId).order("created_at", { ascending: false }).limit(300),
    c.db.from("memberships").select("user_id, profiles(email)").eq("org_id", c.orgId),
  ]);
  const who = new Map((members ?? []).map((m: any) => [m.user_id, m.profiles?.email]));
  return (
    <>
      <PageHead title="Audit log" intro="Latest 300 changes to finance records. Entries are written by the database and cannot be edited." />
      <Table cols={[{ key: "at", label: "When (UTC)" }, { key: "who", label: "Who" }, { key: "table_name", label: "Record" }, { key: "action", label: "Action" }]} rows={(data ?? []).map(a => ({ ...a, at: a.created_at.slice(0, 19).replace("T", " "), who: who.get(a.user_id) ?? "system / API" }))} />
    </>
  );
}

import { invite, updateMember } from "@/app/actions/app";
import { ActionForm } from "@/components/app/forms";
import { PageHead, Table } from "@/components/app/ui";
import { ctx, isAdmin } from "@/lib/session";

const roles = ["admin", "approver", "member", "viewer"];
export default async function Team() {
  const c = await ctx();
  const [{ data: members }, { data: invites }] = await Promise.all([
    c.db.from("memberships").select("*, profiles(email,full_name)").eq("org_id", c.orgId).order("created_at"),
    c.db.from("invitations").select("*").eq("org_id", c.orgId).is("accepted_at", null).order("created_at", { ascending: false }),
  ]);
  return (
    <>
      <PageHead title="Team" intro={`${members?.length ?? 0} of ${c.limits.users} users on your plan. Owners and admins pay; approvers decide; members prepare; viewers read.`} />
      {isAdmin(c.role) && <ActionForm action={invite} className="box mb-5 grid gap-3 sm:grid-cols-[1fr_180px_auto]"><input name="email" type="email" required placeholder="colleague@company.com" className="field" /><select name="role" className="field" defaultValue="member">{roles.map(r => <option key={r}>{r}</option>)}</select><button className="btn btn-sun">Create invitation</button></ActionForm>}
      <div className="space-y-2">{members?.map((m: any) => <div key={m.user_id} className="box flex flex-wrap items-center gap-3"><div className="grow"><b className="font-medium">{m.profiles?.full_name || m.profiles?.email}</b><p className="text-sm text-muted">{m.profiles?.email}</p></div><span className="pill">{m.role}</span>{c.role === "owner" && m.user_id !== c.user.id && <ActionForm action={updateMember.bind(null, m.user_id)} className="flex gap-2"><select name="role" defaultValue={m.role} className="field !h-10 !w-36">{[...roles, "remove"].map(r => <option key={r} value={r}>{r === "remove" ? "Remove member" : r}</option>)}</select><button className="btn btn-line btn-sm">Apply</button></ActionForm>}</div>)}</div>
      <h2 className="mb-3 mt-8 text-lg font-medium">Pending invitations</h2>
      <Table cols={[{ key: "email", label: "Email" }, { key: "role", label: "Role" }, { key: "link", label: "Link" }]} rows={(invites ?? []).map(i => ({ ...i, link: isAdmin(c.role) ? `${process.env.NEXT_PUBLIC_SITE_URL || ""}/invite/${i.token}` : "hidden" }))} empty="None." />
    </>
  );
}

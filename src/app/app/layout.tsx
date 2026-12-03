import type { Metadata } from "next";
import { Shell } from "@/components/app/Shell";
import { ctx, platformAdmins } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "App", robots: { index: false } };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const c = await ctx();
  const { count } = await c.db.from("notifications").select("*", { count: "exact", head: true }).eq("org_id", c.orgId).not("read_by", "cs", `{${c.user.id}}`);
  const daysLeft = Math.max(0, Math.ceil((Date.parse(c.org.trial_ends_at) - Date.now()) / 86400000));
  return (
    <Shell org={{ id: c.orgId, name: c.org.name }} orgs={c.orgs} email={c.user.email!} role={c.role} unread={count ?? 0} plan={c.limits.plan} daysLeft={daysLeft} admin={platformAdmins().includes(c.user.email!.toLowerCase())}>
      {children}
    </Shell>
  );
}

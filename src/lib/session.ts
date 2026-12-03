import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { configured, serverClient } from "./supabase/server";

export type Role = "owner" | "admin" | "approver" | "member" | "viewer";

export const getUser = cache(async () => {
  if (!configured()) redirect("/login");
  const db = await serverClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  return { db, user };
});

/** Signed-in user plus their current workspace. Redirects to onboarding when there is none. */
export const ctx = cache(async () => {
  const { db, user } = await getUser();
  const [{ data: profile }, { data: memberships }] = await Promise.all([
    db.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    db.from("memberships").select("role, org_id, organizations(*)").eq("user_id", user.id),
  ]);
  if (!memberships?.length) redirect("/onboarding");
  const m: any = memberships.find(x => x.org_id === profile?.current_org) ?? memberships[0];
  const { data: limits } = await db.rpc("plan_limits", { o: m.org_id });
  return {
    db, user, profile, role: m.role as Role, orgId: m.org_id as string, org: m.organizations as any,
    orgs: memberships.map((x: any) => ({ id: x.org_id as string, name: x.organizations.name as string })),
    limits: (limits?.[0] ?? { plan: "none", bills: 0, users: 1, entities: 0, ai: 0 }) as { plan: string; bills: number; users: number; entities: number; ai: number },
  };
});

export const isAdmin = (r: Role) => r === "owner" || r === "admin";
export const canApprove = (r: Role) => isAdmin(r) || r === "approver";
export const canWrite = (r: Role) => r !== "viewer";
export const platformAdmins = () => (process.env.PLATFORM_ADMIN_EMAILS || "").split(",").map(s => s.trim().toLowerCase()).filter(Boolean);

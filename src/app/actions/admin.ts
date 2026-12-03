"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getUser, platformAdmins } from "@/lib/session";
import { adminClient } from "@/lib/supabase/server";
import type { State } from "./app";

export async function activatePlan(org: string, _: State, f: FormData): Promise<State> {
  const { user } = await getUser();
  if (!user.email_confirmed_at || !platformAdmins().includes(user.email!.toLowerCase())) return { error: "Not allowed." };
  const v = z.object({ plan: z.enum(["starter", "growth", "scale", "cancel"]), months: z.coerce.number().int().min(1).max(36) }).safeParse(Object.fromEntries(f));
  if (!v.success || !z.uuid().safeParse(org).success) return { error: "Invalid input." };
  const db = adminClient();
  const end = new Date(); end.setUTCMonth(end.getUTCMonth() + v.data.months);
  const r = v.data.plan === "cancel"
    ? await db.from("subscriptions").update({ status: "canceled", updated_at: new Date().toISOString() }).eq("org_id", org)
    : await db.from("subscriptions").upsert({ org_id: org, plan: v.data.plan, status: "active", source: "admin", current_period_end: end.toISOString(), updated_at: new Date().toISOString() });
  if (r.error) return { error: r.error.message };
  revalidatePath("/admin");
  return { ok: "Updated." };
}

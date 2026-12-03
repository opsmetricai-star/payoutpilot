import "server-only";
import { createHash } from "node:crypto";
import { adminClient, adminConfigured } from "./supabase/server";

/** Resolves a bearer API key to its workspace. All subsequent queries must filter by orgId. */
export async function apiAuth(req: Request) {
  if (!adminConfigured()) return { fail: Response.json({ error: "API not configured" }, { status: 503 }) };
  const key = req.headers.get("authorization")?.match(/^Bearer (pp_live_[\w-]{20,})$/)?.[1];
  if (!key) return { fail: Response.json({ error: "Missing or malformed API key" }, { status: 401 }) };
  const db = adminClient();
  const { data } = await db.from("api_keys").select("id,org_id").eq("key_hash", createHash("sha256").update(key).digest("hex")).is("revoked_at", null).maybeSingle();
  if (!data) return { fail: Response.json({ error: "Invalid API key" }, { status: 401 }) };
  await db.from("api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", data.id);
  return { db, orgId: data.org_id as string };
}

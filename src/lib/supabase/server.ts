import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export const configured = () => !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
export const adminConfigured = () => configured() && !!process.env.SUPABASE_SERVICE_ROLE_KEY;

/** Client bound to the signed-in user's cookies; every query is subject to row level security. */
export async function serverClient() {
  const jar = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: list => { try { list.forEach(c => jar.set(c.name, c.value, c.options)); } catch { /* read-only during render; proxy refreshes */ } },
    },
  });
}

/** Bypasses RLS. Only for webhooks, the token-authenticated portal, the API and platform admin. */
export function adminClient() {
  if (!adminConfigured()) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
}

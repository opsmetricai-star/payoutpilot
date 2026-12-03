"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { configured, serverClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/url";

export type AuthState = { error?: string; ok?: string } | null;
const off = { error: "Accounts are unavailable: Supabase is not configured on this deployment." };
const site = async () => process.env.NEXT_PUBLIC_SITE_URL || (await headers()).get("origin") || "";
const email = z.email("Enter a valid email address.");
const password = z.string().min(10, "Use at least 10 characters.").max(72);
const first = (e: z.ZodError) => ({ error: e.issues[0].message });

export async function signIn(_: AuthState, f: FormData): Promise<AuthState> {
  if (!configured()) return off;
  const { error } = await (await serverClient()).auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
  if (error) return { error: error.message === "Email not confirmed" ? "Confirm your email first, using the link we sent." : "Email or password is incorrect." };
  redirect(safeNext(String(f.get("next") || "/app")));
}

export async function signUp(_: AuthState, f: FormData): Promise<AuthState> {
  if (!configured()) return off;
  const v = z.object({ email, password, full_name: z.string().trim().min(1, "Enter your name.").max(120) }).safeParse(Object.fromEntries(f));
  if (!v.success) return first(v.error);
  const next = safeNext(String(f.get("next") || "/onboarding"));
  const { data, error } = await (await serverClient()).auth.signUp({ email: v.data.email, password: v.data.password, options: { data: { full_name: v.data.full_name }, emailRedirectTo: `${await site()}/auth/callback?next=${encodeURIComponent(next)}` } });
  if (error) return { error: error.message };
  if (data.session) redirect(next);
  return { ok: "Check your email and follow the confirmation link to finish creating your account." };
}

export async function requestReset(_: AuthState, f: FormData): Promise<AuthState> {
  if (!configured()) return off;
  const v = email.safeParse(f.get("email"));
  if (!v.success) return first(v.error);
  await (await serverClient()).auth.resetPasswordForEmail(v.data, { redirectTo: `${await site()}/auth/callback?next=/reset-password` });
  return { ok: "If an account exists for that address, a reset link is on its way." };
}

export async function updatePassword(_: AuthState, f: FormData): Promise<AuthState> {
  if (!configured()) return off;
  const v = password.safeParse(f.get("password"));
  if (!v.success) return first(v.error);
  if (f.get("confirm") !== v.data) return { error: "The passwords do not match." };
  const db = await serverClient();
  const { error } = await db.auth.updateUser({ password: v.data });
  if (error) return { error: error.message.includes("session") ? "Your reset link has expired. Request a new one." : error.message };
  redirect("/app");
}

export async function signOut() {
  if (configured()) await (await serverClient()).auth.signOut();
  redirect("/login");
}

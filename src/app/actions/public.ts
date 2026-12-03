"use server";
import { z } from "zod";
import { configured, serverClient } from "@/lib/supabase/server";

const Lead = z.object({
  type: z.enum(["demo", "contact", "support", "partner", "newsletter", "insider"]),
  name: z.string().trim().max(120).optional(),
  email: z.email().max(200),
  company: z.string().trim().max(160).optional(),
  message: z.string().trim().max(4000).optional(),
});

export async function submitLead(_: unknown, form: FormData): Promise<{ ok?: boolean; error?: string }> {
  if (form.get("website")) return { ok: true }; // honeypot
  const parsed = Lead.safeParse(Object.fromEntries([...form].filter(([k]) => !k.startsWith("$") && k !== "website")));
  if (!parsed.success) return { error: "Please check the fields and enter a valid email." };
  if (!configured()) return { error: "This form cannot save yet: the database is not configured on this deployment." };
  const { error } = await (await serverClient()).from("leads").insert(parsed.data);
  return error ? { error: "We could not save your message. Please try again." } : { ok: true };
}

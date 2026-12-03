"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { currencies } from "@/lib/resources";
import { adminClient, adminConfigured } from "@/lib/supabase/server";
import type { State } from "./app";

/** The unguessable portal token is the credential; every write is pinned to that one supplier row. */
async function supplierFor(token: string) {
  if (!adminConfigured()) throw new Error("The portal is not configured on this deployment.");
  if (!z.uuid().safeParse(token).success) throw new Error("Invalid link.");
  const db = adminClient();
  const { data } = await db.from("suppliers").select("*").eq("portal_token", token).maybeSingle();
  if (!data || data.status === "blocked") throw new Error("This link is not active. Contact the company that sent it.");
  return { db, s: data };
}
const wrap = async (token: string, fn: () => Promise<string>): Promise<State> => {
  try { const ok = await fn(); revalidatePath(`/portal/${token}`); return { ok }; }
  catch (e: any) { return { error: e?.code === "23505" ? "That invoice number was already submitted." : e?.issues?.[0]?.message || e.message }; }
};
const opt = (max: number) => z.string().trim().max(max).transform(v => v || null);

export async function portalProfile(token: string, _: State, f: FormData) {
  return wrap(token, async () => {
    const { db, s } = await supplierFor(token);
    const v = z.object({
      email: z.email(), country: z.string().length(2), currency: z.enum(currencies as [string, ...string[]]),
      payment_method: z.enum(["bank_transfer", "ach", "wire", "paypal", "check"]),
      bank_name: opt(120), bank_account_last4: z.string().regex(/^([0-9A-Za-z]{4})?$/, "Enter only the last 4 characters of the account number.").transform(x => x || null),
      bank_routing: opt(40), paypal_email: opt(200),
    }).parse(Object.fromEntries(f));
    const changed = s.bank_account_last4 && (v.bank_account_last4 !== s.bank_account_last4 || v.bank_routing !== s.bank_routing || v.paypal_email !== s.paypal_email);
    const { error } = await db.from("suppliers").update({ ...v, status: "active" }).eq("id", s.id);
    if (error) throw error;
    if (changed) await db.rpc("notify", { o: s.org_id, t: "Payment details changed", b: `${s.name} updated payment details. Verify before paying.`, h: `/app/${s.kind === "payee" ? "payees" : "suppliers"}/${s.id}` });
    return "Your details have been saved.";
  });
}

export async function portalTax(token: string, _: State, f: FormData) {
  return wrap(token, async () => {
    const { db, s } = await supplierFor(token);
    const v = z.object({ form_type: z.enum(["W-9", "W-8BEN", "W-8BEN-E", "VAT"]), legal_name: z.string().trim().min(2).max(200), tin_last4: z.string().regex(/^[0-9A-Za-z]{4}$/, "Enter the last 4 characters of your tax ID."), country: z.string().length(2) }).parse(Object.fromEntries(f));
    const { count } = await db.from("tax_forms").select("*", { count: "exact", head: true }).eq("supplier_id", s.id);
    if ((count ?? 0) >= 10) throw new Error("Too many submissions. Contact your payer.");
    const { error } = await db.from("tax_forms").insert({ ...v, org_id: s.org_id, supplier_id: s.id });
    if (error) throw error;
    await db.from("suppliers").update({ tax_form_status: "received" }).eq("id", s.id);
    await db.rpc("notify", { o: s.org_id, t: "Tax form received", b: s.name, h: "/app/tax-forms" });
    return "Tax details submitted.";
  });
}

export async function portalInvoice(token: string, _: State, f: FormData) {
  return wrap(token, async () => {
    const { db, s } = await supplierFor(token);
    const v = z.object({ invoice_number: z.string().trim().min(1).max(100), amount: z.coerce.number().positive().max(1e10), due_date: z.iso.date(), description: z.string().max(500) }).parse(Object.fromEntries([...f].filter(([k]) => k !== "file")));
    const { count } = await db.from("bills").select("*", { count: "exact", head: true }).eq("supplier_id", s.id).eq("status", "draft").eq("source", "portal");
    if ((count ?? 0) >= 20) throw new Error("You have many invoices awaiting review. Please wait for your payer.");
    const file = f.get("file");
    let file_path: string | null = null;
    if (file instanceof File && file.size) {
      const ext = ({ "application/pdf": "pdf", "image/png": "png", "image/jpeg": "jpg" } as Record<string, string>)[file.type];
      if (!ext || file.size > 5 * 1024 * 1024) throw new Error("Attach a PDF, PNG or JPEG up to 5 MB.");
      file_path = `${s.org_id}/${crypto.randomUUID()}.${ext}`;
      const up = await db.storage.from("documents").upload(file_path, file, { contentType: file.type });
      if (up.error) throw up.error;
    }
    const today = new Date().toISOString().slice(0, 10);
    const { error } = await db.from("bills").insert({ ...v, org_id: s.org_id, supplier_id: s.id, currency: s.currency, issue_date: today, source: "portal", file_path });
    if (error) throw error;
    await db.rpc("notify", { o: s.org_id, t: "Invoice received from portal", b: `${s.name} · ${v.invoice_number}`, h: "/app/bills?status=draft" });
    return "Invoice submitted.";
  });
}

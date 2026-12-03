"use server";
import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { parseCsv } from "@/lib/csv";
import { reconcile } from "@/lib/finance";
import { billFields, currencies, readFields, resources } from "@/lib/resources";
import { ctx, getUser, isAdmin, canWrite } from "@/lib/session";

export type State = { ok?: string; error?: string; secret?: string } | null;

const message = (e: any) => e?.code === "23505" ? "A record with that number already exists." : e?.code === "23503" ? "This record is used elsewhere and cannot be removed." : e?.code === "42501" ? "Your role does not allow this." : e?.message || "Something went wrong.";
async function run(fn: () => Promise<State | void>): Promise<State> {
  try { const r = await fn(); revalidatePath("/app", "layout"); return r ?? { ok: "Saved." }; }
  catch (e: any) { if (e?.digest?.startsWith("NEXT_")) throw e; return { error: message(e) }; }
}
const must = <T,>(r: { data: T; error: any }) => { if (r.error) throw r.error; return r.data; };
const writer = async () => { const c = await ctx(); if (!canWrite(c.role)) throw new Error("Viewers cannot make changes."); return c; };
const admin = async () => { const c = await ctx(); if (!isAdmin(c.role)) throw new Error("Only admins can do this."); return c; };

async function upload(file: FormDataEntryValue | null): Promise<string | null> {
  if (!(file instanceof File) || !file.size) return null;
  const { db, orgId } = await writer();
  if (file.size > 5 * 1024 * 1024) throw new Error("Files must be 5 MB or smaller.");
  const ext = ({ "application/pdf": "pdf", "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" } as Record<string, string>)[file.type];
  if (!ext) throw new Error("Upload a PDF, PNG, JPEG or WebP file.");
  const path = `${orgId}/${crypto.randomUUID()}.${ext}`;
  must(await db.storage.from("documents").upload(path, file, { contentType: file.type }));
  return path;
}

export async function saveRecord(key: string, id: string | null, _: State, form: FormData): Promise<State> {
  return run(async () => {
    const res = resources[key];
    if (!res) throw new Error("Unknown record type.");
    const c = res.adminOnly ? await admin() : await writer();
    const row = readFields(res.fields, form);
    const file = await upload(form.get("file"));
    if (file) row.file_path = file;
    if (id) {
      const r = must(await c.db.from(res.table).update(row).eq("id", id).eq("org_id", c.orgId).select("id"));
      if (!r?.length) throw new Error("Nothing was changed. You may not have permission.");
    } else {
      if (res.userOwned) row[res.userOwned] = c.user.id;
      must(await c.db.from(res.table).insert({ ...row, ...res.filter, org_id: c.orgId }));
    }
    if (res.table === "tax_forms") must(await c.db.from("suppliers").update({ tax_form_status: row.status }).eq("id", row.supplier_id as string));
    return { ok: id ? "Changes saved." : `New ${res.singular} created.` };
  });
}

export async function deleteRecord(key: string, id: string, _: State): Promise<State> {
  const res = resources[key];
  const out = await run(async () => {
    if (!res) throw new Error("Unknown record type.");
    const c = await writer();
    const r = must(await c.db.from(res.table).delete().eq("id", id).eq("org_id", c.orgId).select("id"));
    if (!r?.length) throw new Error("Only admins can delete this record.");
  });
  if (out?.error) return out;
  redirect(`/app/${key}`);
}

export async function saveBill(id: string | null, _: State, form: FormData): Promise<State> {
  let created = "";
  const out = await run(async () => {
    const c = await writer();
    const row = readFields(billFields, form);
    if (!(row.amount as number)) throw new Error("Amount must be greater than zero.");
    if (String(row.due_date) < String(row.issue_date)) throw new Error("Due date cannot be before the issue date.");
    const lines = String(form.get("lines") ?? "");
    if (lines) row.lines = z.array(z.object({ description: z.string().max(300), quantity: z.number(), amount: z.number() })).max(100).parse(JSON.parse(lines));
    const path = String(form.get("file_path") ?? "");
    if (path.startsWith(`${c.orgId}/`)) row.file_path = path;
    const file = await upload(form.get("file"));
    if (file) row.file_path = file;
    if (id) { const r = must(await c.db.from("bills").update(row).eq("id", id).select("id")); if (!r?.length) throw new Error("Not allowed."); }
    else created = must(await c.db.from("bills").insert({ ...row, source: path ? "ai_capture" : "manual", org_id: c.orgId }).select("id").single())!.id;
  });
  if (created) redirect(`/app/bills/${created}`);
  return out;
}

export async function deleteBill(id: string, _: State): Promise<State> {
  const out = await run(async () => { const c = await writer(); must(await c.db.from("bills").delete().eq("id", id)); });
  if (out?.error) return out;
  redirect("/app/bills");
}

export async function submitBill(id: string, _: State): Promise<State> {
  return run(async () => { const c = await writer(); must(await c.db.rpc("submit_bill", { bill: id })); return { ok: "Submitted for approval." }; });
}

export async function decideBill(id: string, _: State, form: FormData): Promise<State> {
  return run(async () => {
    const c = await ctx();
    const decision = z.enum(["approved", "rejected"]).parse(form.get("decision"));
    const r = must(await c.db.rpc("decide_bill", { bill: id, decision, note: String(form.get("comment") ?? "").slice(0, 500) || null }));
    return { ok: r === "pending_approval" ? "Recorded. A second approval is still required." : `Bill ${r}.` };
  });
}

export async function decideRecord(kind: "expense" | "request", id: string, _: State, form: FormData): Promise<State> {
  return run(async () => { const c = await ctx(); must(await c.db.rpc("decide_record", { kind, record: id, decision: String(form.get("decision")) })); return { ok: "Updated." }; });
}

export async function orderFromRequest(id: string, _: State, form: FormData): Promise<State> {
  return run(async () => {
    const c = await ctx();
    const req = must(await c.db.from("purchase_requests").select("*").eq("id", id).single())!;
    if (req.status !== "approved") throw new Error("Only approved requests can become orders.");
    const supplier = String(form.get("supplier_id") || req.supplier_id || "");
    if (!supplier) throw new Error("Choose a supplier.");
    const po = `PO-${Date.now().toString(36).toUpperCase()}`;
    must(await c.db.rpc("decide_record", { kind: "request", record: id, decision: "ordered" }));
    must(await c.db.from("purchase_orders").insert({ org_id: c.orgId, po_number: po, supplier_id: supplier, request_id: id, description: req.title, amount: req.amount, currency: req.currency }));
    return { ok: `${po} created.` };
  });
}

export async function createBatch(_: State, form: FormData): Promise<State> {
  return run(async () => {
    const c = await admin();
    const ids = z.array(z.uuid()).min(1, "Select at least one bill.").max(500).parse(form.getAll("bill"));
    must(await c.db.rpc("create_payment_batch", { bill_ids: ids, batch_name: String(form.get("name") || `Run ${new Date().toISOString().slice(0, 10)}`).slice(0, 120) }));
    return { ok: "Batch scheduled. Download the payment file, release it at your bank, then mark it paid." };
  });
}

export async function settleBatch(id: string, _: State, form: FormData): Promise<State> {
  return run(async () => { const c = await admin(); must(await c.db.rpc("settle_batch", { batch: id, outcome: String(form.get("outcome")) })); return { ok: "Batch updated." }; });
}

const csvText = async (form: FormData) => {
  const file = form.get("csv");
  const text = file instanceof File && file.size ? await file.text() : String(form.get("text") ?? "");
  if (!text.trim()) throw new Error("Choose a CSV file or paste rows.");
  if (text.length > 1_000_000) throw new Error("The file is too large.");
  const rows = parseCsv(text);
  if (!rows.length || rows.length > 1000) throw new Error("Provide a header row and between 1 and 1000 data rows.");
  return rows;
};

export async function importSuppliers(kind: "supplier" | "payee", _: State, form: FormData): Promise<State> {
  return run(async () => {
    const c = await writer();
    const rows = (await csvText(form)).map((r, i) => {
      if (!r.name) throw new Error(`Row ${i + 2}: name is required.`);
      const currency = (r.currency || "USD").toUpperCase();
      if (!currencies.includes(currency)) throw new Error(`Row ${i + 2}: unsupported currency ${currency}.`);
      return { org_id: c.orgId, kind: kind === "payee" ? "payee" : "supplier", name: r.name.slice(0, 200), email: r.email || null, country: (r.country || "US").slice(0, 2).toUpperCase(), currency };
    });
    must(await c.db.from("suppliers").insert(rows));
    return { ok: `Imported ${rows.length} records.` };
  });
}

export async function importPayouts(mode: "csv" | "self_billing", _: State, form: FormData): Promise<State> {
  return run(async () => {
    const c = await writer();
    const rows = await csvText(form);
    const { data: payees } = await c.db.from("suppliers").select("id,email").eq("org_id", c.orgId).not("email", "is", null);
    const byEmail = new Map(payees?.map(p => [p.email.toLowerCase(), p.id]));
    const today = new Date().toISOString().slice(0, 10);
    const bills = rows.map((r, i) => {
      const supplier_id = byEmail.get((r.email || "").toLowerCase());
      if (!supplier_id) throw new Error(`Row ${i + 2}: no payee with email "${r.email}". Add the payee first.`);
      const amount = Number(r.amount);
      if (!(amount > 0)) throw new Error(`Row ${i + 2}: amount must be greater than zero.`);
      const currency = (r.currency || "USD").toUpperCase();
      if (!currencies.includes(currency)) throw new Error(`Row ${i + 2}: unsupported currency ${currency}.`);
      const ref = r.reference || (mode === "self_billing" ? `SB-${today.replaceAll("-", "")}-${randomBytes(3).toString("hex").toUpperCase()}` : "");
      if (!ref) throw new Error(`Row ${i + 2}: reference is required.`);
      return { org_id: c.orgId, supplier_id, invoice_number: ref.slice(0, 100), amount, currency, issue_date: today, due_date: r.due_date || today, description: (r.description || "").slice(0, 500), source: mode };
    });
    must(await c.db.from("bills").insert(bills));
    return { ok: `Created ${bills.length} draft payouts. Submit them for approval from the list.` };
  });
}

export async function submitDrafts(source: "payouts", _: State): Promise<State> {
  return run(async () => {
    const c = await writer();
    const { data } = await c.db.from("bills").select("id").eq("org_id", c.orgId).eq("status", "draft").in("source", ["csv", "self_billing", "api"]).limit(500);
    if (!data?.length) throw new Error("There are no draft payouts.");
    for (const b of data) must(await c.db.rpc("submit_bill", { bill: b.id }));
    return { ok: `Submitted ${data.length} payouts.` };
  });
}

export async function importStatement(_: State, form: FormData): Promise<State> {
  return run(async () => {
    const c = await writer();
    const lines = (await csvText(form)).map((r, i) => {
      const amount = Number((r.amount || "").replace(/,/g, ""));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date) || !Number.isFinite(amount) || !r.description) throw new Error(`Row ${i + 2}: expected date (YYYY-MM-DD), description and amount.`);
      return { org_id: c.orgId, posted_on: r.date, description: r.description.slice(0, 300), amount };
    });
    must(await c.db.from("bank_lines").insert(lines));
    return { ok: `Imported ${lines.length} lines. Run matching next.` };
  });
}

export async function runReconciliation(_: State): Promise<State> {
  return run(async () => {
    const c = await admin();
    const [lines, pays] = await Promise.all([
      c.db.from("bank_lines").select("*").eq("org_id", c.orgId).is("payment_id", null),
      c.db.from("payments").select("id,reference,amount").eq("org_id", c.orgId).eq("status", "paid").is("reconciled_at", null),
    ]);
    const matches = reconcile((must(lines) ?? []).map(l => ({ ...l, amount: Number(l.amount) })), (must(pays) ?? []).map(p => ({ ...p, amount: Number(p.amount) })));
    for (const m of matches) {
      must(await c.db.from("bank_lines").update({ payment_id: m.payment }).eq("id", m.line));
      must(await c.db.from("payments").update({ reconciled_at: new Date().toISOString() }).eq("id", m.payment));
    }
    return { ok: `Matched ${matches.length} line(s).` };
  });
}

export async function addCardTransaction(card: string, _: State, form: FormData): Promise<State> {
  return run(async () => {
    const c = await writer();
    const v = z.object({ merchant: z.string().min(1).max(200), amount: z.coerce.number().positive(), spent_on: z.iso.date() }).parse(Object.fromEntries(form));
    must(await c.db.from("card_transactions").insert({ ...v, card_id: card, org_id: c.orgId }));
    return { ok: "Transaction recorded." };
  });
}

export async function createWorkspace(_: State, form: FormData): Promise<State> {
  const { db } = await getUser();
  const name = String(form.get("name") ?? "").trim();
  if (name.length < 2) return { error: "Enter a workspace name." };
  const { error } = await db.rpc("create_organization", { org_name: name.slice(0, 120), currency: String(form.get("currency") || "USD"), org_country: String(form.get("country") || "US").slice(0, 2).toUpperCase() });
  if (error) return { error: message(error) };
  revalidatePath("/app", "layout");
  redirect("/app");
}

export async function acceptInvite(_: State, form: FormData): Promise<State> {
  const { db } = await getUser();
  const { error } = await db.rpc("accept_invitation", { invite: String(form.get("token")) });
  if (error) return { error: message(error) };
  revalidatePath("/app", "layout");
  redirect("/app");
}

export async function switchWorkspace(form: FormData) {
  const { db, user } = await getUser();
  await db.from("profiles").update({ current_org: String(form.get("org")) }).eq("id", user.id);
  revalidatePath("/app", "layout");
  redirect("/app");
}

export async function saveSettings(_: State, form: FormData): Promise<State> {
  return run(async () => {
    const c = await ctx();
    const full_name = String(form.get("full_name") ?? "").trim().slice(0, 120);
    must(await c.db.from("profiles").update({ full_name }).eq("id", c.user.id));
    if (isAdmin(c.role)) {
      const v = z.object({ name: z.string().min(2).max(120), base_currency: z.enum(currencies as [string, ...string[]]), country: z.string().length(2), dual_approval_over: z.coerce.number().min(0), po_tolerance_pct: z.coerce.number().min(0).max(25) }).parse(Object.fromEntries(form));
      must(await c.db.from("organizations").update(v).eq("id", c.orgId));
    }
    return { ok: "Settings saved." };
  });
}

export async function invite(_: State, form: FormData): Promise<State> {
  return run(async () => {
    const c = await admin();
    const v = z.object({ email: z.email(), role: z.enum(["admin", "approver", "member", "viewer"]) }).parse(Object.fromEntries(form));
    const { count } = await c.db.from("memberships").select("*", { count: "exact", head: true }).eq("org_id", c.orgId);
    if ((count ?? 0) >= c.limits.users) throw new Error("Your plan's user limit is reached.");
    const r = must(await c.db.from("invitations").insert({ ...v, org_id: c.orgId }).select("token").single())!;
    return { ok: "Invitation created. Send this link to your colleague (email is not sent automatically):", secret: `${process.env.NEXT_PUBLIC_SITE_URL || ""}/invite/${r.token}` };
  });
}

export async function updateMember(userId: string, _: State, form: FormData): Promise<State> {
  return run(async () => {
    const c = await ctx();
    const role = String(form.get("role"));
    const q = role === "remove" ? c.db.from("memberships").delete() : c.db.from("memberships").update({ role: z.enum(["admin", "approver", "member", "viewer"]).parse(role) });
    const r = must(await q.eq("org_id", c.orgId).eq("user_id", userId).select("user_id"));
    if (!r?.length) throw new Error("Only the owner can manage other members.");
  });
}

export async function createApiKey(_: State, form: FormData): Promise<State> {
  return run(async () => {
    const c = await admin();
    const key = `pp_live_${randomBytes(24).toString("base64url")}`;
    must(await c.db.from("api_keys").insert({ org_id: c.orgId, name: String(form.get("name") || "API key").slice(0, 80), prefix: key.slice(0, 14), key_hash: createHash("sha256").update(key).digest("hex") }));
    return { ok: "Copy this key now. It is shown only once:", secret: key };
  });
}

export async function revokeApiKey(id: string, _: State): Promise<State> {
  return run(async () => { const c = await admin(); must(await c.db.from("api_keys").update({ revoked_at: new Date().toISOString() }).eq("id", id)); return { ok: "Key revoked." }; });
}

export async function markNotificationsRead(_: State): Promise<State> {
  return run(async () => {
    const c = await ctx();
    const { data } = await c.db.from("notifications").select("id,read_by").eq("org_id", c.orgId).not("read_by", "cs", `{${c.user.id}}`).limit(200);
    for (const n of data ?? []) must(await c.db.from("notifications").update({ read_by: [...n.read_by, c.user.id] }).eq("id", n.id));
    return { ok: "All caught up." };
  });
}

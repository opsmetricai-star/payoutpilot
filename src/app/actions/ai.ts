"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { aiConfigured, generate } from "@/lib/ai";
import { sum } from "@/lib/finance";
import { currencies } from "@/lib/resources";
import { canWrite, ctx } from "@/lib/session";

export type AiState<T = unknown> = { data?: T; error?: string } | null;

/** Checks configuration and role, then meters one action against the plan before calling the model. */
async function agent<T>(fn: (c: Awaited<ReturnType<typeof ctx>>) => Promise<T>): Promise<AiState<T>> {
  try {
    const c = await ctx();
    if (!canWrite(c.role)) throw new Error("Viewers cannot run AI actions.");
    if (!aiConfigured()) throw new Error("AI is not configured on this deployment (GEMINI_API_KEY is missing). You can enter details manually.");
    const data = await fn(c);
    revalidatePath("/app", "layout");
    return { data };
  } catch (e: any) { if (e?.digest?.startsWith("NEXT_")) throw e; return { error: e?.message || "The AI action failed." }; }
}
async function meter(c: Awaited<ReturnType<typeof ctx>>) {
  const { error } = await c.db.rpc("consume_ai", { o: c.orgId });
  if (error) throw new Error(error.message);
}

async function document(c: Awaited<ReturnType<typeof ctx>>, form: FormData) {
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) throw new Error("Choose a PDF or image first.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Files must be 5 MB or smaller.");
  const ext = ({ "application/pdf": "pdf", "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" } as Record<string, string>)[file.type];
  if (!ext) throw new Error("Upload a PDF, PNG, JPEG or WebP file.");
  await meter(c);
  const path = `${c.orgId}/${crypto.randomUUID()}.${ext}`;
  const up = await c.db.storage.from("documents").upload(path, file, { contentType: file.type });
  if (up.error) throw new Error(up.error.message);
  return { path, part: { inline_data: { mime_type: file.type, data: Buffer.from(await file.arrayBuffer()).toString("base64") } } };
}

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable();
const Invoice = z.object({
  supplier_name: z.string().nullable(), invoice_number: z.string().nullable(), issue_date: date, due_date: date,
  currency: z.string().length(3).nullable(), total: z.number().nonnegative().nullable(), tax: z.number().nonnegative().nullable(),
  description: z.string().max(500).nullable(), suggested_gl_code: z.string().max(20).nullable(), gl_reason: z.string().max(300).nullable(),
  lines: z.array(z.object({ description: z.string().max(300), quantity: z.number(), amount: z.number() })).max(100),
  uncertain_fields: z.array(z.string()).max(20),
});

export async function captureInvoice(_: AiState<any>, form: FormData) {
  return agent(async c => {
    const doc = await document(c, form);
    const { data: recent } = await c.db.from("bills").select("description,gl_code").eq("org_id", c.orgId).not("gl_code", "is", null).limit(30);
    const out = await generate(Invoice, `You extract supplier invoices. Use null when a value is not legible; never guess. Dates are YYYY-MM-DD. Suggest a GL code, preferring ones used before: ${JSON.stringify(recent ?? [])}`, [doc.part]);
    const { data: suppliers } = await c.db.from("suppliers").select("id,name").eq("org_id", c.orgId);
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
    const match = out.supplier_name ? suppliers?.find(s => norm(s.name) === norm(out.supplier_name!)) : undefined;
    const lineTotal = sum(out.lines.map(l => l.amount));
    const warnings = [...out.uncertain_fields.map(f => `Please check: ${f}`)];
    if (out.total != null && out.lines.length && Math.abs(lineTotal + (out.tax ?? 0) - out.total) > 0.05 && Math.abs(lineTotal - out.total) > 0.05) warnings.push(`Line items add to ${lineTotal.toFixed(2)}, which does not agree with the total.`);
    if (out.supplier_name && !match) warnings.push(`No supplier called “${out.supplier_name}” yet — add them or pick one.`);
    return { ...out, currency: currencies.includes(out.currency ?? "") ? out.currency : null, supplier_id: match?.id ?? null, file_path: doc.path, warnings };
  });
}

export async function scanReceipt(_: AiState<any>, form: FormData) {
  return agent(async c => {
    const doc = await document(c, form);
    const out = await generate(z.object({ merchant: z.string().nullable(), spent_on: date, amount: z.number().nonnegative().nullable(), currency: z.string().nullable(), category: z.enum(["Travel", "Meals", "Software", "Equipment", "Office", "Marketing", "Other"]) }), "You read expense receipts. Use null if unreadable.", [doc.part]);
    const row = { org_id: c.orgId, user_id: c.user.id, merchant: out.merchant || "Unreadable receipt", amount: out.amount || 0.01, spent_on: out.spent_on || new Date().toISOString().slice(0, 10), currency: currencies.includes(out.currency ?? "") ? out.currency : c.org.base_currency, category: out.category, file_path: doc.path, note: "Created by receipt scan — verify before approval." };
    const { data, error } = await c.db.from("expenses").insert(row).select("id").single();
    if (error) throw new Error(error.message);
    return { id: data.id, ...out };
  });
}

export async function scanTaxForm(_: AiState<any>, form: FormData) {
  return agent(async c => {
    const supplier = z.uuid("Choose a supplier.").parse(form.get("supplier_id"));
    const doc = await document(c, form);
    const out = await generate(z.object({ legal_name: z.string().nullable(), tin_last4: z.string().regex(/^\d{4}$/).nullable(), tin_looks_complete: z.boolean(), signed: z.boolean(), notes: z.string().max(500) }), "You read US W-9 forms. Return only the LAST FOUR digits of the taxpayer identification number, never the full number.", [doc.part]);
    const problems = [!out.legal_name && "legal name missing", !out.tin_looks_complete && "TIN appears incomplete", !out.signed && "signature not detected"].filter(Boolean);
    const { error } = await c.db.from("tax_forms").insert({ org_id: c.orgId, supplier_id: supplier, form_type: "W-9", legal_name: out.legal_name || "Unreadable", tin_last4: out.tin_last4, country: "US", file_path: doc.path, validation_notes: problems.length ? `Check: ${problems.join(", ")}. ${out.notes}` : out.notes });
    if (error) throw new Error(error.message);
    await c.db.from("suppliers").update({ tax_form_status: "received" }).eq("id", supplier);
    return { ...out, problems };
  });
}

export async function draftRequest(_: AiState<any>, form: FormData) {
  return agent(async c => {
    const text = z.string().trim().min(8, "Describe what you need.").max(1000).parse(form.get("text"));
    await meter(c);
    const out = await generate(z.object({ title: z.string().max(150), description: z.string().max(1000), department: z.string().max(80).nullable(), estimated_amount: z.number().nonnegative().nullable(), needed_by: date }), `You draft purchase requests. Do not invent a price: use null unless the user states one. Today is ${new Date().toISOString().slice(0, 10)}.`, [{ text }]);
    const { error } = await c.db.from("purchase_requests").insert({ org_id: c.orgId, requested_by: c.user.id, title: out.title, description: out.description, department: out.department, amount: out.estimated_amount ?? 0, currency: c.org.base_currency, needed_by: out.needed_by });
    if (error) throw new Error(error.message);
    return out;
  });
}

export async function suggestPo(billId: string, _: AiState<any>) {
  return agent(async c => {
    const { data: bill } = await c.db.from("bills").select("*").eq("id", billId).single();
    const { data: pos } = await c.db.from("purchase_orders").select("id,po_number,description,amount,received_amount").eq("supplier_id", bill.supplier_id).eq("status", "open").eq("currency", bill.currency).limit(40);
    if (!pos?.length) throw new Error("This supplier has no open purchase orders in the bill's currency.");
    await meter(c);
    const out = await generate(z.object({ po_number: z.string().nullable(), reason: z.string().max(400) }), "Pick the purchase order that best fits the bill based on descriptions and amounts, or null if none fit.", [{ text: JSON.stringify({ bill: { amount: bill.amount, description: bill.description, lines: bill.lines }, orders: pos }) }]);
    return { po: pos.find(p => p.po_number === out.po_number)?.po_number ?? null, reason: out.reason };
  });
}

export async function suggestApprover(billId: string, _: AiState<any>) {
  return agent(async c => {
    const { data: bill } = await c.db.from("bills").select("amount,currency,description,gl_code,suppliers(name)").eq("id", billId).single();
    const [{ data: members }, { data: history }] = await Promise.all([
      c.db.from("memberships").select("user_id,role,profiles(full_name,email)").eq("org_id", c.orgId).in("role", ["owner", "admin", "approver"]),
      c.db.from("approvals").select("user_id,bills(amount,gl_code,description)").eq("org_id", c.orgId).order("created_at", { ascending: false }).limit(60),
    ]);
    const people = (members ?? []).filter(m => m.user_id !== c.user.id).map((m: any) => ({ id: m.user_id, name: m.profiles?.full_name || m.profiles?.email, role: m.role }));
    if (!people.length) throw new Error("Invite another approver to get a recommendation.");
    await meter(c);
    const out = await generate(z.object({ user_id: z.string(), reason: z.string().max(400) }), "Recommend one approver for this bill from the candidates, based on role and past approvals.", [{ text: JSON.stringify({ bill, candidates: people, history }) }]);
    const who = people.find(p => p.id === out.user_id);
    if (!who) throw new Error("No reliable recommendation.");
    return { name: who.name, reason: out.reason };
  });
}

/** The model only chooses how to slice the data; all totals are computed here. */
export async function reportAgent(_: AiState<any>, form: FormData) {
  return agent(async c => {
    const q = z.string().trim().min(5).max(300).parse(form.get("q"));
    await meter(c);
    const spec = await generate(z.object({ title: z.string().max(120), group_by: z.enum(["supplier", "month", "status", "gl_code", "currency"]), statuses: z.array(z.enum(["draft", "pending_approval", "approved", "rejected", "scheduled", "paid"])), from: date, to: date }), `Translate the question into a report over supplier bills. Empty statuses means all except rejected. Today is ${new Date().toISOString().slice(0, 10)}.`, [{ text: q }]);
    let query = c.db.from("bills").select("amount,currency,status,gl_code,issue_date,suppliers(name)").eq("org_id", c.orgId).limit(5000);
    query = spec.statuses.length ? query.in("status", spec.statuses) : query.neq("status", "rejected");
    if (spec.from) query = query.gte("issue_date", spec.from);
    if (spec.to) query = query.lte("issue_date", spec.to);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    const groups = new Map<string, number[]>();
    for (const b of data as any[]) {
      const k = { supplier: b.suppliers?.name, month: b.issue_date.slice(0, 7), status: b.status, gl_code: b.gl_code || "Uncoded", currency: b.currency }[spec.group_by] as string;
      const key = spec.group_by === "currency" ? k : `${k} · ${b.currency}`;
      groups.set(key, [...(groups.get(key) ?? []), Number(b.amount)]);
    }
    return { title: spec.title, rows: [...groups].map(([label, v]) => ({ label, count: v.length, total: sum(v) })).sort((a, b) => b.total - a.total) };
  });
}

export async function askAssistant(_: AiState<{ q: string; answer: string }>, form: FormData) {
  return agent(async c => {
    const q = z.string().trim().min(3).max(500).parse(form.get("q"));
    await meter(c);
    const [bills, suppliers, expenses, accounts] = await Promise.all([
      c.db.from("bills").select("invoice_number,amount,currency,status,due_date,gl_code,suppliers(name)").eq("org_id", c.orgId).order("due_date", { ascending: false }).limit(200),
      c.db.from("suppliers").select("name,kind,status,tax_form_status,currency").eq("org_id", c.orgId).limit(200),
      c.db.from("expenses").select("merchant,category,amount,currency,status,spent_on").eq("org_id", c.orgId).limit(100),
      c.db.from("bank_accounts").select("name,balance,currency,as_of").eq("org_id", c.orgId),
    ]);
    const open = (bills.data ?? []).filter(b => !["paid", "rejected"].includes(b.status));
    const totals = Object.fromEntries([...new Set(open.map(b => b.currency))].map(k => [k, sum(open.filter(b => b.currency === k).map(b => b.amount))]));
    const out = await generate(z.object({ answer: z.string().max(2000) }), `You are a read-only finance assistant. Answer only from the workspace data. Prefer the precomputed totals; if the data cannot answer, say so. Today is ${new Date().toISOString().slice(0, 10)}.`,
      [{ text: JSON.stringify({ precomputed_open_payables_by_currency: totals, bills: bills.data, suppliers: suppliers.data, expenses: expenses.data, bank_accounts: accounts.data }) }, { text: `Question: ${q}` }]);
    return { q, answer: out.answer };
  });
}

export async function diagnoseSync(_: AiState<any>, form: FormData) {
  return agent(async c => {
    const text = z.string().trim().min(10, "Paste the error message or rejected row.").max(4000).parse(form.get("text"));
    await meter(c);
    return generate(z.object({ likely_cause: z.string().max(600), steps: z.array(z.string().max(300)).max(8) }), "You diagnose accounting-system CSV import errors. Give a likely cause and concrete fix steps. Admit uncertainty.", [{ text }]);
  });
}

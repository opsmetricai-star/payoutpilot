import { z } from "zod";
import { apiAuth } from "@/lib/api";
import { currencies } from "@/lib/resources";

const Body = z.object({
  payee_email: z.email(), payee_name: z.string().min(1).max(200).optional(), reference: z.string().min(1).max(100),
  amount: z.number().positive().max(1e10).multipleOf(0.01), currency: z.enum(currencies as [string, ...string[]]),
  description: z.string().max(500).optional(), due_date: z.iso.date().optional(),
});

export async function GET(req: Request) {
  const a = await apiAuth(req);
  if (a.fail) return a.fail;
  const { data, error } = await a.db.from("bills").select("id,reference:invoice_number,amount,currency,status,due_date,suppliers!inner(email,kind)").eq("org_id", a.orgId).eq("suppliers.kind", "payee").order("created_at", { ascending: false }).limit(500);
  return error ? Response.json({ error: "Query failed" }, { status: 500 }) : Response.json({ data });
}

export async function POST(req: Request) {
  const a = await apiAuth(req);
  if (a.fail) return a.fail;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid body", issues: parsed.error.issues.map(i => `${i.path.join(".")}: ${i.message}`) }, { status: 422 });
  const v = parsed.data;
  const email = v.payee_email.toLowerCase();
  let { data: payee } = await a.db.from("suppliers").select("id,status").eq("org_id", a.orgId).eq("kind", "payee").eq("email", email).limit(1).maybeSingle();
  if (!payee) {
    if (!v.payee_name) return Response.json({ error: "Unknown payee; include payee_name to create one" }, { status: 422 });
    const r = await a.db.from("suppliers").insert({ org_id: a.orgId, kind: "payee", name: v.payee_name, email, currency: v.currency }).select("id,status").single();
    if (r.error) return Response.json({ error: "Could not create payee" }, { status: 500 });
    payee = r.data;
  }
  if (payee!.status === "blocked") return Response.json({ error: "Payee is blocked" }, { status: 403 });
  const today = new Date().toISOString().slice(0, 10);
  const dupe = await a.db.from("bills").select("id").eq("org_id", a.orgId).eq("supplier_id", payee!.id).eq("invoice_number", v.reference).maybeSingle();
  if (dupe.data) return Response.json({ error: "Duplicate reference", id: dupe.data.id }, { status: 409 });
  const { data, error } = await a.db.from("bills").insert({ org_id: a.orgId, supplier_id: payee!.id, invoice_number: v.reference, amount: v.amount, currency: v.currency, description: v.description, issue_date: today, due_date: v.due_date ?? today, source: "api" }).select("id,status").single();
  if (error) return Response.json({ error: error.code === "23505" ? "Duplicate reference" : error.message.includes("limit") ? error.message : "Could not create payout" }, { status: error.code === "23505" ? 409 : error.message.includes("limit") ? 402 : 500 });
  return Response.json({ id: data.id, status: data.status }, { status: 201 });
}

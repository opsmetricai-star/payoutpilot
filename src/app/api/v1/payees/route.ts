import { apiAuth } from "@/lib/api";

export async function GET(req: Request) {
  const a = await apiAuth(req);
  if (a.fail) return a.fail;
  const { data, error } = await a.db.from("suppliers").select("id,name,email,country,currency,status,tax_form_status").eq("org_id", a.orgId).eq("kind", "payee").order("created_at", { ascending: false }).limit(500);
  return error ? Response.json({ error: "Query failed" }, { status: 500 }) : Response.json({ data });
}

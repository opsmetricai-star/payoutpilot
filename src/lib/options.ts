import "server-only";
import type { Options } from "@/components/app/ui";
import type { Field } from "./resources";
import { ctx } from "./session";

const label = { suppliers: "name", purchase_orders: "po_number", entities: "name", cards: "label" } as const;
export async function refOptions(fields: Field[]): Promise<Options> {
  const { db, orgId } = await ctx();
  const refs = [...new Set(fields.filter(f => f.ref).map(f => f.ref!))];
  const out: Options = {};
  await Promise.all(refs.map(async r => {
    const { data } = await db.from(r).select(`id,${label[r]}`).eq("org_id", orgId).order(label[r]).limit(1000);
    out[r] = (data ?? []).map((x: any) => ({ value: x.id, label: x[label[r]] }));
  }));
  return out;
}

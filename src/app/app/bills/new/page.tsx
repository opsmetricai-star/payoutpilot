import Link from "next/link";
import { NewBill } from "@/components/app/ai";
import { Empty, PageHead } from "@/components/app/ui";
import { refOptions } from "@/lib/options";
import { billFields } from "@/lib/resources";
import { canWrite, ctx } from "@/lib/session";

export default async function Page() {
  const c = await ctx();
  const options = await refOptions(billFields);
  return (
    <>
      <PageHead title="New bill" intro="Upload a document for AI capture, or enter the details yourself." />
      {!canWrite(c.role) ? <Empty>Viewers cannot create bills.</Empty> : !options.suppliers?.length ? <Empty>Add a <Link className="underline" href="/app/suppliers">supplier</Link> first.</Empty> : <NewBill options={options} currency={c.org.base_currency} />}
    </>
  );
}

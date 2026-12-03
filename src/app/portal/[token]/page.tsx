import { portalInvoice, portalProfile, portalTax } from "@/app/actions/portal";
import { ActionForm } from "@/components/app/forms";
import { Fields, Table } from "@/components/app/ui";
import { Logo } from "@/components/site/Logo";
import { currencies, type Field } from "@/lib/resources";
import { adminClient, adminConfigured } from "@/lib/supabase/server";

export const metadata = { title: "Supplier portal", robots: { index: false }, referrer: "no-referrer" as const };

const profile: Field[] = [
  { name: "email", label: "Email", type: "email", required: true }, { name: "country", label: "Country code", type: "text", required: true, max: 2 },
  { name: "currency", label: "Currency", type: "select", options: currencies }, { name: "payment_method", label: "Payment method", type: "select", options: ["bank_transfer", "ach", "wire", "paypal", "check"] },
  { name: "bank_name", label: "Bank name", type: "text" }, { name: "bank_account_last4", label: "Account number — last 4 only", type: "text", max: 4 },
  { name: "bank_routing", label: "Routing / SWIFT", type: "text" }, { name: "paypal_email", label: "PayPal email", type: "email" },
];

export default async function Portal({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const Shell = ({ children }: { children: React.ReactNode }) => <div className="mx-auto max-w-3xl p-4 sm:p-8"><Logo /><div className="mt-6 space-y-5">{children}</div></div>;
  if (!adminConfigured() || !/^[0-9a-f-]{36}$/.test(token)) return <Shell><p className="box">This portal link is not available.</p></Shell>;
  const db = adminClient();
  const { data: s } = await db.from("suppliers").select("*, organizations(name)").eq("portal_token", token).maybeSingle();
  if (!s || s.status === "blocked") return <Shell><p className="box">This link is not active. Contact the company that sent it.</p></Shell>;
  const { data: bills } = await db.from("bills").select("id,invoice_number,amount,currency,due_date,status").eq("supplier_id", s.id).order("created_at", { ascending: false }).limit(50);
  return (
    <Shell>
      <div className="panel-dark grid-bg relative overflow-hidden rounded-[28px] p-7"><h1 className="h-mid relative">Welcome, {s.name}</h1><p className="relative mt-2">Your payment profile with {(s as any).organizations.name}. Tax form status: {s.tax_form_status}.</p></div>
      <section className="box"><h2 className="mb-4 font-medium">Contact and payment details</h2><ActionForm action={portalProfile.bind(null, token)} className="grid gap-4 sm:grid-cols-2"><Fields fields={profile} values={s} /><button className="btn btn-sun sm:col-span-2">Save details</button></ActionForm></section>
      <section className="box"><h2 className="mb-4 font-medium">Tax information</h2><ActionForm action={portalTax.bind(null, token)} className="grid gap-4 sm:grid-cols-2"><Fields fields={[{ name: "form_type", label: "Form", type: "select", options: ["W-9", "W-8BEN", "W-8BEN-E", "VAT"] }, { name: "legal_name", label: "Legal name", type: "text", required: true }, { name: "tin_last4", label: "Tax ID — last 4", type: "text", required: true, max: 4 }, { name: "country", label: "Country code", type: "text", required: true, max: 2 }]} values={{ country: s.country }} /><button className="btn btn-ink sm:col-span-2">Submit tax details</button></ActionForm></section>
      <section className="box"><h2 className="mb-4 font-medium">Submit an invoice ({s.currency})</h2><ActionForm action={portalInvoice.bind(null, token)} className="grid gap-4 sm:grid-cols-2"><Fields fields={[{ name: "invoice_number", label: "Invoice number", type: "text", required: true }, { name: "amount", label: "Amount", type: "number", required: true }, { name: "due_date", label: "Due date", type: "date", required: true }, { name: "description", label: "Description", type: "textarea" }]} /><input type="file" name="file" accept="application/pdf,image/png,image/jpeg" className="text-sm sm:col-span-2" /><button className="btn btn-ink sm:col-span-2">Submit invoice</button></ActionForm></section>
      <section><h2 className="mb-3 font-medium">Your invoices</h2><Table cols={[{ key: "invoice_number", label: "Number" }, { key: "due_date", label: "Due" }, { key: "amount", label: "Amount", money: true }, { key: "status", label: "Status" }]} rows={bills ?? []} empty="No invoices yet." /></section>
    </Shell>
  );
}

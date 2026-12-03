// Declarative definitions for the straightforward record screens. Workflow screens live in their own routes.
export type Field = {
  name: string; label: string; type: "text" | "email" | "number" | "date" | "textarea" | "select" | "ref";
  options?: string[]; ref?: "suppliers" | "purchase_orders" | "entities" | "cards"; required?: boolean; def?: string; pattern?: string; max?: number;
};
export type Resource = {
  table: string; title: string; singular: string; intro: string; fields: Field[];
  columns: { key: string; label: string; money?: boolean }[]; filter?: Record<string, string>; adminOnly?: boolean; userOwned?: string;
};

export const currencies = ["USD", "EUR", "GBP", "CAD", "AUD", "INR", "JPY", "BRL", "MXN", "SGD", "ZAR", "NGN", "PLN", "SEK", "CHF"];
const f = (name: string, label: string, type: Field["type"] = "text", extra: Partial<Field> = {}): Field => ({ name, label, type, ...extra });
const cur = f("currency", "Currency", "select", { options: currencies, def: "USD", required: true });
const sup = f("supplier_id", "Supplier", "ref", { ref: "suppliers" });

const supplierFields = [
  f("name", "Name", "text", { required: true }), f("email", "Email", "email"), f("country", "Country code", "text", { def: "US", max: 2 }), cur,
  f("payment_method", "Payment method", "select", { options: ["bank_transfer", "ach", "wire", "paypal", "check"], def: "bank_transfer" }),
  f("bank_name", "Bank name"), f("bank_account_last4", "Account number — last 4 only", "text", { pattern: "[0-9A-Za-z]{4}", max: 4 }),
  f("bank_routing", "Routing / SWIFT"), f("paypal_email", "PayPal email", "email"),
  f("status", "Status", "select", { options: ["invited", "active", "blocked"], def: "invited" }), f("risk_note", "Risk note", "textarea"),
];
const supplierCols = [{ key: "name", label: "Name" }, { key: "email", label: "Email" }, { key: "country", label: "Country" }, { key: "currency", label: "Currency" }, { key: "tax_form_status", label: "Tax form" }, { key: "status", label: "Status" }];

export const resources: Record<string, Resource> = {
  suppliers: { table: "suppliers", title: "Suppliers", singular: "supplier", intro: "Vendors you receive bills from. Share a portal link so they keep their own details current.", fields: supplierFields, columns: supplierCols, filter: { kind: "supplier" } },
  payees: { table: "suppliers", title: "Payees", singular: "payee", intro: "Creators, partners and contractors you pay out to.", fields: supplierFields, columns: supplierCols, filter: { kind: "payee" } },
  "purchase-orders": { table: "purchase_orders", title: "Purchase orders", singular: "purchase order", intro: "Orders used for two and three-way matching. Update received value as goods arrive.",
    fields: [f("po_number", "PO number", "text", { required: true }), { ...sup, required: true }, f("description", "Description", "textarea"), f("amount", "Ordered value", "number", { required: true }), cur, f("received_amount", "Received value", "number", { def: "0" }), f("status", "Status", "select", { options: ["open", "closed", "canceled"], def: "open" })],
    columns: [{ key: "po_number", label: "PO" }, { key: "suppliers.name", label: "Supplier" }, { key: "amount", label: "Ordered", money: true }, { key: "received_amount", label: "Received", money: true }, { key: "status", label: "Status" }] },
  procurement: { table: "purchase_requests", title: "Purchase requests", singular: "request", intro: "Ask before you buy. Approvers decide from the Approvals queue.", userOwned: "requested_by",
    fields: [f("title", "Title", "text", { required: true }), f("description", "Business need", "textarea"), sup, f("amount", "Estimated amount", "number", { required: true }), cur, f("department", "Department"), f("needed_by", "Needed by", "date")],
    columns: [{ key: "title", label: "Request" }, { key: "department", label: "Department" }, { key: "amount", label: "Amount", money: true }, { key: "needed_by", label: "Needed by" }, { key: "status", label: "Status" }] },
  expenses: { table: "expenses", title: "Expenses", singular: "expense", intro: "Employee spend awaiting approval and reimbursement.",
    fields: [f("merchant", "Merchant", "text", { required: true }), f("category", "Category", "select", { options: ["Travel", "Meals", "Software", "Equipment", "Office", "Marketing", "Other"], def: "Other" }), f("amount", "Amount", "number", { required: true }), cur, f("spent_on", "Date", "date", { required: true }), f("note", "Note", "textarea")],
    columns: [{ key: "spent_on", label: "Date" }, { key: "merchant", label: "Merchant" }, { key: "category", label: "Category" }, { key: "amount", label: "Amount", money: true }, { key: "status", label: "Status" }] },
  cards: { table: "cards", title: "Cards", singular: "card", intro: "A register of cards issued by your bank, with internal monthly limits. PayoutPilot does not issue or block cards.",
    fields: [f("label", "Label", "text", { required: true }), f("holder", "Card holder", "text", { required: true }), f("kind", "Type", "select", { options: ["virtual", "physical"], def: "virtual" }), f("last4", "Last 4 digits", "text", { pattern: "[0-9]{4}", max: 4 }), f("monthly_limit", "Monthly limit", "number", { required: true }), cur, f("status", "Status", "select", { options: ["active", "frozen", "closed"], def: "active" })],
    columns: [{ key: "label", label: "Card" }, { key: "holder", label: "Holder" }, { key: "kind", label: "Type" }, { key: "monthly_limit", label: "Limit", money: true }, { key: "status", label: "Status" }] },
  entities: { table: "entities", title: "Entities", singular: "entity", intro: "Legal entities that owe bills. Your plan sets how many you can have.", adminOnly: true,
    fields: [f("name", "Legal name", "text", { required: true }), f("country", "Country code", "text", { def: "US", max: 2 }), cur, f("tax_id", "Tax / registration ID")],
    columns: [{ key: "name", label: "Entity" }, { key: "country", label: "Country" }, { key: "currency", label: "Currency" }, { key: "tax_id", label: "Tax ID" }] },
  "bank-accounts": { table: "bank_accounts", title: "Bank accounts", singular: "account", intro: "Balances you enter feed the Treasury forecast.",
    fields: [f("name", "Account name", "text", { required: true }), f("bank", "Bank"), cur, f("balance", "Balance", "number", { required: true }), f("as_of", "As of", "date", { required: true })],
    columns: [{ key: "name", label: "Account" }, { key: "bank", label: "Bank" }, { key: "balance", label: "Balance", money: true }, { key: "as_of", label: "As of" }] },
  "cash-entries": { table: "cash_entries", title: "Expected cash movements", singular: "movement", intro: "Receipts and costs that are not bills: customer income, payroll, rent.",
    fields: [f("label", "Label", "text", { required: true }), f("direction", "Direction", "select", { options: ["in", "out"], def: "in" }), f("amount", "Amount", "number", { required: true }), f("expected_on", "First date", "date", { required: true }), f("recurrence", "Repeats", "select", { options: ["once", "weekly", "monthly"], def: "once" })],
    columns: [{ key: "label", label: "Label" }, { key: "direction", label: "Direction" }, { key: "amount", label: "Amount" }, { key: "expected_on", label: "Date" }, { key: "recurrence", label: "Repeats" }] },
  "tax-forms": { table: "tax_forms", title: "Tax forms", singular: "tax form", intro: "Tax information collected from suppliers and payees. Verification is your team's responsibility.",
    fields: [{ ...sup, required: true }, f("form_type", "Form", "select", { options: ["W-9", "W-8BEN", "W-8BEN-E", "VAT"], def: "W-9" }), f("legal_name", "Legal name on form", "text", { required: true }), f("tin_last4", "Tax ID — last 4", "text", { pattern: "[0-9A-Za-z]{4}", max: 4 }), f("country", "Country code", "text", { max: 2 }), f("status", "Status", "select", { options: ["received", "verified", "invalid"], def: "received" }), f("validation_notes", "Notes", "textarea")],
    columns: [{ key: "suppliers.name", label: "Supplier" }, { key: "form_type", label: "Form" }, { key: "legal_name", label: "Legal name" }, { key: "status", label: "Status" }] },
};

export const billFields: Field[] = [
  { ...sup, required: true }, f("invoice_number", "Invoice number", "text", { required: true }), f("issue_date", "Issue date", "date", { required: true }), f("due_date", "Due date", "date", { required: true }),
  f("amount", "Total amount", "number", { required: true }), f("tax_amount", "Of which tax", "number", { def: "0" }), cur, f("gl_code", "GL code"),
  f("po_id", "Purchase order", "ref", { ref: "purchase_orders" }), f("entity_id", "Entity", "ref", { ref: "entities" }), f("description", "Description", "textarea"),
];

/** Converts submitted form data into a row using only declared fields. */
export function readFields(fields: Field[], form: FormData) {
  const row: Record<string, unknown> = {};
  for (const x of fields) {
    const raw = String(form.get(x.name) ?? "").trim();
    if (x.required && !raw) throw new Error(`${x.label} is required.`);
    if (!raw) { row[x.name] = x.type === "number" ? Number(x.def ?? 0) : x.def ?? null; continue; }
    if (raw.length > (x.type === "textarea" ? 4000 : 300) || (x.max && raw.length > x.max)) throw new Error(`${x.label} is too long.`);
    if (x.type === "number") { const n = Number(raw); if (!Number.isFinite(n) || n < 0 || n > 1e12) throw new Error(`${x.label} must be a positive number.`); row[x.name] = Math.round(n * 100) / 100; continue; }
    if (x.type === "select" && !x.options!.includes(raw)) throw new Error(`${x.label} has an unknown value.`);
    if (x.pattern && !new RegExp(`^(?:${x.pattern})$`).test(raw)) throw new Error(`${x.label} has an invalid format.`);
    row[x.name] = raw;
  }
  return row;
}

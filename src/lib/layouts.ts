type Bill = { invoice_number: string; issue_date: string; due_date: string; amount: number; tax_amount: number; currency: string; gl_code: string | null; description: string | null; status: string; vendor: string };
type Layout = { name: string; cols: [string, keyof Bill][] };
const layout = (name: string, h: string[]): Layout => ({ name, cols: (["vendor", "invoice_number", "issue_date", "due_date", "amount", "tax_amount", "currency", "gl_code", "description", "status"] as (keyof Bill)[]).map((k, i) => [h[i], k]) });

export const layouts: Record<string, Layout> = {
  netsuite: layout("Oracle NetSuite", ["Vendor", "Reference No.", "Date", "Due Date", "Amount", "Tax Amount", "Currency", "Account", "Memo", "Status"]),
  quickbooks: layout("QuickBooks", ["Vendor", "Bill No.", "Bill Date", "Due Date", "Line Amount", "Tax Amount", "Currency", "Account", "Line Description", "Status"]),
  xero: layout("Xero", ["*ContactName", "*InvoiceNumber", "*InvoiceDate", "*DueDate", "*UnitAmount", "TaxAmount", "Currency", "*AccountCode", "Description", "Status"]),
  sage: layout("Sage", ["Supplier", "Reference", "Date", "Due date", "Total", "Tax", "Currency", "Ledger account", "Details", "Status"]),
  "dynamics-bc": layout("Dynamics 365 BC", ["Vendor Name", "Vendor Invoice No.", "Posting Date", "Due Date", "Amount", "VAT Amount", "Currency Code", "G/L Account No.", "Description", "Status"]),
  "dynamics-gp": layout("Dynamics GP", ["VendorName", "DocumentNumber", "DocumentDate", "DueDate", "DocumentAmount", "TaxAmount", "CurrencyID", "Account", "Description", "Status"]),
  "sap-b1": layout("SAP Business One", ["CardName", "NumAtCard", "DocDate", "DocDueDate", "DocTotal", "VatSum", "DocCurrency", "AccountCode", "Comments", "Status"]),
};

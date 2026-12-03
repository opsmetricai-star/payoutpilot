import type { ArtKind } from "@/components/site/Art";
import { faqCommon as F } from "./shared";
import type { Block, Item, Page, QA } from "./types";

const it = (title: string, body: string, href?: string): Item => ({ title, body, href });
const rows = (x: [string, string, ArtKind][]): Block => ({ t: "rows", rows: x.map(([title, body, art]) => ({ title, body, art })) });
const rel: Block = { t: "related", links: [it("AP Automation", "From invoice to payment preparation.", "/ap-automation"), it("Mass Payments", "Payouts to a global network.", "/mass-payments"), it("ROI Calculator", "Estimate your savings.", "/ap-roi-calculator")] };

export const solutionPages: Record<string, Page> = {};

solutionPages["why"] = { title: "Why PayoutPilot", description: "Finance automation designed around the people who run it.", blocks: [
  { t: "hero", title: "Why PayoutPilot?", body: "One connected workspace that gives each finance role the clarity and control it needs.", art: "report" },
  { t: "cards", title: "Built for every role in finance", cols: 3, items: [it("Executive Leadership", "Cash, commitments and risk at a glance.", "/why/executive-leadership"), it("Controllers", "A faster, better evidenced close.", "/why/controllers"), it("Accounts Payable", "Less keying, fewer chases.", "/why/accounts-payable"), it("Procurement", "Spend agreed before it happens.", "/why/procurement"), it("Operations", "Payments that do not stall the business.", "/why/operations"), it("Developers", "A small API that behaves predictably.", "/why/developers")] },
  rows([["Simplify AP from invoice to payment", "Capture, match, approve and prepare payment in one flow.", "invoice"], ["Make global payouts manageable", "Onboard payees and run batches with checks.", "payments"], ["Control company spend", "Requests, expenses and cards sit side by side.", "expenses"], ["Plan cash with confidence", "Forecast from live obligations.", "treasury"]]),
  { t: "smarter" }, { t: "integrations" }, { t: "stories" }, { t: "steps" }, { t: "standards" }, { t: "cta" }, rel,
] };

const role = (slug: string, who: string, body: string, head: string, x: [string, string, ArtKind][]) => {
  solutionPages[`why/${slug}`] = { title: `Finance automation for ${who}`, description: body, blocks: [
    { t: "hero", title: `Finance automation built for ${who}`, body, art: x[0][2] },
    { t: "rows", title: head, rows: x.map(([title, b, art]) => ({ title, body: b, art })) },
    { t: "stories", title: "Scenarios worth exploring" }, { t: "cta" }, rel,
  ] };
};
role("executive-leadership", "leaders", "See what the business owes, what it expects and where risk sits, without waiting for month end.", "Decisions based on current numbers", [["Cash you can see", "Thirteen-week views by currency.", "treasury"], ["Commitments before invoices", "Approved requests and orders show what is coming.", "procurement"], ["Governance without drag", "Thresholds bring leaders in only when it matters.", "approvals"], ["Growth without new chaos", "Add entities and teams inside the same controls.", "entities"], ["Answers on demand", "Ask the assistant about spend and due dates.", "chat"]]);
role("controllers", "controllers", "Close sooner with evidence already attached to every transaction.", "Less grind, steadier finance operations", [["Close the books with fewer loose ends", "Reconcile throughout the month.", "reconcile"], ["From invoice to payment without gaps", "One status per bill.", "invoice"], ["Let policy do the policing", "Matching and dual approval apply automatically.", "match"], ["Manage entities cleanly", "Keep each ledger's data distinct.", "entities"], ["Be audit ready", "Logs show every change.", "cloud"], ["Report without exports gymnastics", "Spend and aging views are built in.", "report"]]);
role("accounts-payable", "AP teams", "Spend your day on exceptions and supplier relationships instead of data entry.", "A calmer payables desk", [["Capture instead of key", "AI drafts the bill.", "invoice"], ["Stop chasing approvers", "Queues show who is next.", "approvals"], ["Answer fewer status emails", "Suppliers check the portal.", "onboard"], ["Catch duplicates early", "The database refuses repeated invoice numbers.", "fraud"], ["Run payments in minutes", "Select approved bills and export.", "payments"]]);
role("procurement", "procurement teams", "Bring requests, approvals and orders into one visible process.", "Purchasing with fewer surprises", [["Easy intake", "Plain-language requests become structured forms.", "chat"], ["Approvals that move", "Decide from anywhere.", "approvals"], ["Orders tied to invoices", "Matching closes the loop.", "match"], ["Supplier data once", "One record shared with finance.", "onboard"], ["Spend insight", "See requests by department.", "report"]]);
role("operations", "operations teams", "Keep suppliers, partners and creators paid so the work keeps moving.", "Payments that support operations", [["Predictable payout runs", "Batch on your calendar.", "payments"], ["Self-service for partners", "Fewer tickets about payment details.", "onboard"], ["Quick purchasing", "Request and track what teams need.", "procurement"], ["Employee spend handled", "Receipts to reimbursement.", "expenses"]]);
role("developers", "developers", "Integrate payouts without inheriting a finance project.", "Technology that scales, controls included", [["Simple self-service integration", "Create a key and call the API.", "api"], ["Scale sensibly", "Duplicate references make retries safe.", "report"], ["Less integration complexity", "JSON in, clear errors out.", "api"], ["Controls handled for you", "Approval rules apply to API submissions.", "cloud"]]);

const industry = (slug: string, name: string, h1: string, body: string, pains: [string, string, ArtKind][], faq: QA[]) => {
  solutionPages[`industries/${slug}`] = { title: `${name} payment solutions`, description: body, blocks: [
    { t: "hero", eyebrow: name, title: h1, body, art: "payments" },
    { t: "rows", rows: pains.map(([title, b, art]) => ({ title, body: b, art })) },
    { t: "stories" }, { t: "steps" }, { t: "oneSuite" }, { t: "cta" },
    { t: "faq", title: `${name} payment FAQs`, items: [...faq, F.money, F.ai, F.start] }, rel,
  ] };
};
industry("music-royalties", "Music Royalties", "Royalty payouts that respect every contributor", "Turn statements into clear payouts for artists, labels and writers.", [["Onboard rights holders once", "Self-service details and tax forms.", "onboard"], ["Statements from your calculations", "Import amounts as self-billed invoices.", "invoice"], ["Pay in many currencies", "Group runs per currency.", "fx"], ["Reduce payment risk", "Verify detail changes.", "fraud"], ["Answer where-is-my-royalty", "Portal status for every payee.", "report"]], [["What is a royalty payout?", "Payment of earned shares to rights holders."], ["Do you calculate royalties?", "No. Import results from your royalty system."]]);
industry("healthcare-industry-solutions", "Healthcare", "Payables that keep care organisations moving", "Handle many sites, strict approvals and sensitive vendors with less paperwork.", [["Approvals across locations", "Online routing with roles.", "approvals"], ["Spend control", "Requests before orders.", "procurement"], ["Audit readiness", "Evidence on each record.", "cloud"], ["Vendor management", "Current details and forms.", "onboard"], ["Cash planning", "Forecast obligations.", "treasury"]], [["Is PayoutPilot for patient data?", "No. Do not upload protected health information; it is not offered as a HIPAA service."], ["Can sites be separated?", "Use entities, or separate workspaces for strict isolation."]]);
industry("affiliates-and-influencers-solutions", "Affiliates & Influencers", "Keep affiliates and creators paid and informed", "Onboard partners quickly and run recurring payouts without a spreadsheet marathon.", [["Fast partner onboarding", "A link is all they need.", "onboard"], ["Bulk payouts", "CSV or API.", "payments"], ["Tax details collected", "Before the first payment.", "tax"], ["Fraud awareness", "Flag changes and block bad actors.", "fraud"], ["Developer friendly", "Connect your tracking platform.", "api"]], [["Do you integrate with affiliate networks?", "Through CSV and the API; no certified network connectors yet."], ["Can payout minimums be set?", "Apply them in your source calculation."]]);
industry("adtech-industry-solutions", "AdTech", "Publisher payments built for fast-moving ad businesses", "Pay publishers accurately as their numbers multiply.", [["Happier publishers", "Predictable runs and visible status.", "report"], ["Self-service onboarding", "Publishers maintain their details.", "onboard"], ["Reduced payment risk", "Checks before every batch.", "fraud"], ["Pay across borders", "Multi-currency records.", "payments"], ["Connect critical systems", "Import revenue files or call the API.", "api"]], [["What is a publisher in AdTech?", "A site or app that sells advertising inventory."], ["Network versus exchange?", "A network aggregates inventory; an exchange runs auctions between buyers and sellers."], ["How are discrepancies handled?", "Share statements through self-billing before paying."]]);
industry("gaming-industry-solutions", "Gaming", "Creator and studio payouts for games businesses", "Support revenue shares, contractors and prize partners with one disciplined process.", [["Global contributors", "Many currencies, one list.", "payments"], ["Revenue-share statements", "Self-billing from your figures.", "invoice"], ["Identity and tax records", "Collected through the portal.", "tax"], ["Protect the programme", "Block and review.", "fraud"], ["Build it into your platform", "REST payout API.", "api"]], [["Can we pay players?", "Only where lawful; add appropriate identity and age checks yourself."], ["Is gambling supported?", "PayoutPilot is not designed for gambling payouts."]]);
industry("manufacturing-and-wholesale-solutions", "Manufacturing & Distribution", "Payables that match the pace of the production floor", "Tie invoices to orders and receipts and protect supplier relationships.", [["Three-way matching", "Pay for what arrived.", "match"], ["Procurement discipline", "Approved orders first.", "procurement"], ["Supplier self-service", "Fewer calls.", "onboard"], ["Working capital view", "See due dates ahead.", "treasury"], ["Multi-plant reporting", "Group by entity.", "entities"]], [["Are partial receipts supported?", "Yes, through received value on orders."], ["Do you manage inventory?", "No."]]);
industry("ecommerce-and-retail-solutions", "E-Commerce & Retail", "Pay suppliers and sellers as commerce scales", "Handle seasonal invoice peaks and marketplace payouts in one workspace.", [["Absorb peaks", "AI capture reduces keying.", "invoice"], ["Seller payouts", "Self-billing for marketplace sellers.", "payments"], ["Card and subscription spend", "Keep it visible.", "card"], ["Forecast the season", "Plan cash around due dates.", "treasury"], ["Close faster", "Reconcile continuously.", "reconcile"]], [["Do you connect to storefronts?", "Use CSV or the API."], ["Are refunds handled?", "Consumer refunds belong in your commerce platform."]]);

solutionPages["industries"] = { title: "Industries", description: "Finance automation across sectors.", blocks: [
  { t: "center", title: "Every Sector, Every Stage", body: "Payables and payouts look different in every sector. The controls underneath should not." },
  { t: "industries" }, { t: "oneSuite", title: "One solution for your finance operations" }, { t: "integrations" }, { t: "smarter" }, { t: "stories" }, { t: "standards" }, { t: "cta" },
  { t: "related", title: "Insights from our guides", links: [it("Choosing a payout method", "Cost, speed and reach compared.", "/blog/choosing-a-payout-method"), it("Three-way matching explained", "Where tolerance helps and hurts.", "/blog/three-way-matching"), it("Closing faster", "Habits that shorten month end.", "/blog/faster-close")] },
] };

const erp = (slug: string, name: string) => {
  solutionPages[`integrations/${slug}`] = { title: `AP automation for ${name}`, description: `File-based workflow between PayoutPilot and ${name}.`, blocks: [
    { t: "hero", light: true, title: `Accounts payable automation alongside ${name}`, body: `Run capture, approvals and payment preparation in PayoutPilot, then move clean data into ${name} with CSV files laid out for import. This is a file-based workflow, not a certified native connector.`, art: "api" },
    { t: "rows", title: `Get more from ${name} with a controlled AP front end`, rows: [
      { title: `Bring payables back to ${name}`, body: "Export approved and paid bills with supplier, invoice, GL code and reference columns.", art: "reconcile" },
      { title: "Pay suppliers in their currency", body: "Prepare single-currency batches.", art: "payments" },
      { title: "Move supplier data in", body: `Export vendors from ${name} to CSV and import them once.`, art: "onboard" },
      { title: "Fix sync errors quickly", body: "Paste a rejected row or error and the resolution agent suggests a fix.", art: "chat" },
      { title: "Strengthen financial controls", body: "Approval rules run before anything reaches the ledger.", art: "cloud" },
      { title: "Streamline invoices", body: "Capture documents instead of keying them.", art: "invoice" },
      { title: "Keep card and expense spend aligned", body: "Export expenses with categories.", art: "card" },
    ] },
    { t: "cards", title: `How PayoutPilot works with ${name}`, cols: 3, items: [it("1 · Import", "Load vendors from a CSV export."), it("2 · Process", "Capture, match, approve and batch."), it("3 · Export", `Download a file and import it into ${name}.`)] },
    { t: "industries" }, { t: "stories" }, { t: "standards" }, { t: "cta" },
    { t: "related", links: [it("All integrations", "See every option.", "/integrations"), it("Payout API", "Automate with REST.", "/mass-payments/payout-api"), it("AP Automation", "The full workflow.", "/ap-automation")] },
  ] };
};
erp("oracle-netsuite", "Oracle NetSuite"); erp("microsoft-dynamics-gp", "Microsoft Dynamics GP"); erp("microsoft-dynamics-business-central", "Dynamics 365 Business Central");
erp("sap-business-one", "SAP Business One"); erp("sage", "Sage"); erp("quickbooks", "QuickBooks");

solutionPages["integrations"] = { title: "Integrations", description: "Connect PayoutPilot to your finance stack with files and a REST API.", blocks: [
  { t: "hero", light: true, title: "Connect your finance operations without re-typing", body: "Use ledger-friendly CSV layouts and a REST API to move data in and out.", art: "api" },
  { t: "cards", title: "Elevate automation with connected data", cols: 3, items: [it("ERPs and accounting", "Layouts for common ledgers."), it("Performance to pay", "Send partner earnings through the payout API."), it("Everything else", "CSV works with almost any system.")] },
  { t: "links", title: "Connect with your ERP", groups: [
    { title: "File-based ledger layouts", items: [["Oracle NetSuite", "oracle-netsuite"], ["Sage", "sage"], ["Business Central", "microsoft-dynamics-business-central"], ["Dynamics GP", "microsoft-dynamics-gp"], ["SAP Business One", "sap-business-one"], ["QuickBooks", "quickbooks"]].map(([n, s]) => it(n, "Export layout and setup notes.", `/integrations/${s}`)) },
    { title: "Performance and marketplace platforms", items: [it("Payout API", "Create payouts from your tracking system.", "/mass-payments/payout-api"), it("CSV payout import", "Upload earnings files.", "/mass-payments"), it("Self-billing import", "Turn statements into invoices.", "/mass-payments/self-billing-invoice")] },
    { title: "Other tools", items: [it("Xero", "CSV layout available in exports."), it("Tax filing tools", "Use the year-end summary."), it("Banks and providers", "Upload the payment file.")] },
  ] },
  { t: "standards" }, { t: "stories" }, { t: "cta" },
  { t: "related", links: [it("Developers", "Built for builders.", "/why/developers"), it("Reconciliation", "Match bank lines.", "/ap-automation/automated-payment-reconciliation"), it("Cloud platform", "How data is protected.", "/accounts-payable-software/cloud")] },
] };

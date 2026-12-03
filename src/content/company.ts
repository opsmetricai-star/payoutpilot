import { faqCommon as F } from "./shared";
import type { Item, Page, QA } from "./types";

const it = (title: string, body: string, href?: string): Item => ({ title, body, href });

export const posts: { slug: string; title: string; tag: string; excerpt: string; body: [string, (string | string[])[]][] }[] = [
  { slug: "three-way-matching", tag: "Accounts Payable", title: "Three-way matching explained: where tolerance helps and where it hurts", excerpt: "Order, receipt, invoice: how to compare them without drowning in exceptions.", body: [["The three documents", ["A purchase order records what you agreed to buy. A receipt records what arrived. An invoice records what you are asked to pay. Three-way matching refuses to treat the last as true until it agrees with the first two."]], ["Choosing a tolerance", ["Zero tolerance flags every rounding difference and trains approvers to click through. A wide tolerance hides real overcharges. Start small, review exceptions after a month and adjust by evidence."]], ["Make exceptions useful", ["An exception should say what disagrees and who can resolve it.", ["Quantity not yet received", "Price above order", "Wrong supplier or currency"]]]] },
  { slug: "choosing-a-payout-method", tag: "Mass Payments", title: "Choosing a payout method: cost, speed and reach", excerpt: "A practical way to decide between local transfers, wires and wallets.", body: [["Start with the payee", ["The cheapest method is useless if the payee cannot receive it. Offer a short list per country and let them choose."]], ["Compare total cost", ["Add transfer fees, exchange spread and the cost of handling failures."]], ["Plan for returns", ["Decide who contacts the payee, how details are re-verified and when the payment is retried."]]] },
  { slug: "faster-close", tag: "Controllers", title: "A faster close starts on the first day of the month", excerpt: "Habits that move work out of the last week.", body: [["Reconcile continuously", ["Import statements weekly so the exception list never grows large."]], ["Lock down approvals", ["Chase unapproved bills mid-month, not on the last day."]], ["Keep evidence attached", ["Documents stored with the transaction remove most audit requests."]]] },
  { slug: "vendor-bank-change-fraud", tag: "Risk", title: "Stopping vendor bank-change fraud", excerpt: "The most expensive email your AP team can receive, and how to handle it.", body: [["How it works", ["An attacker impersonates a supplier and asks you to update bank details before the next run."]], ["Controls that work", [["Verify by a phone number you already hold", "Require a second person for changes", "Delay first payment to new details"]]]] },
  { slug: "ai-in-ap", tag: "Finance AI", title: "Using AI in accounts payable without losing control", excerpt: "Where models help, where they should not decide.", body: [["Good jobs for models", ["Reading documents, drafting codes and summarising questions."]], ["Jobs to keep deterministic", ["Matching arithmetic, limits, balances and permissions should be computed, not predicted."]], ["Review design", ["Show the source next to the suggestion so checking is faster than typing."]]] },
  { slug: "cash-forecast-13-weeks", tag: "Treasury", title: "Building a thirteen-week cash forecast people trust", excerpt: "Simple inputs, honest assumptions, weekly updates.", body: [["Why thirteen weeks", ["It covers a quarter, long enough to act and short enough to estimate."]], ["Inputs", [["Current balances", "Open payables by due date", "Expected receipts", "Recurring costs"]]], ["Update rhythm", ["Revisit weekly and note what moved."]]] },
];
const postItems = posts.map(p => it(p.title, p.excerpt, `/blog/${p.slug}`));

export const companyPages: Record<string, Page> = {
  resources: { title: "Resource hub", description: "Guides, stories, events and support.", blocks: [
    { t: "center", title: "Resource Hub", body: "Practical material for finance teams and the people they pay." },
    { t: "links", title: "Browse", groups: [{ title: "Learn", items: [it("Blog", "Articles on payables, payouts and cash.", "/blog"), it("Learning Center", "Guides and comparisons.", "/resources/learn"), it("Use-Case Stories", "Illustrative scenarios by industry.", "/resources/customer-stories")] }, { title: "Connect", items: [it("Webinars", "Sessions and walkthroughs.", "/resources/events"), it("Support and FAQs", "Get help.", "/resources/support"), it("Partners", "Work with us.", "/resources/partners")] }, { title: "Featured resources", items: postItems }] },
    { t: "cta" },
  ] },
  "resources/customer-stories": { title: "Use-case stories", description: "Illustrative finance scenarios.", blocks: [
    { t: "center", title: "Finance teams we build for", body: "These stories are illustrative scenarios that show how the product is used. They are not real customers or endorsements." },
    { t: "stories", title: "Featured scenarios" }, { t: "storyGrid" },
    { t: "form", kind: "newsletter", title: "Let’s get more productive", body: "Get new guides by email." },
  ] },
  "company/reviews": { title: "Ratings and reviews", description: "Our approach to awards and reviews.", blocks: [
    { t: "center", title: "Reviews earned, not invented", body: "PayoutPilot is new. We will publish awards and ratings only when independent organisations actually give them." },
    { t: "cards", title: "What we want to be rated on", cols: 3, items: [it("Time to first approved bill", "Setup should take minutes."), it("Accuracy of capture", "Drafts should need little correction."), it("Clarity of controls", "Anyone should understand who can pay."), it("Payee experience", "Self-service that works on a phone."), it("Support quality", "Useful answers."), it("Honest documentation", "Limits stated plainly.")] },
    { t: "standards" }, { t: "stories" },
    { t: "faq", title: "Still have questions?", items: [F.data, ["Is PayoutPilot a bank?", "No."], ["What differentiates PayoutPilot?", "A connected workflow with controls enforced in the database and AI that drafts rather than decides."], ["What plans exist?", "Starter, Growth and Scale, billed monthly."], ["What support is offered?", "Submit a request from the support page."], F.start] },
    { t: "cta" },
  ] },
  "resources/insiders-program": { title: "Insiders program", description: "A community for finance operators.", blocks: [
    { t: "center", title: "Become a PayoutPilot Insider", body: "A community built for finance people who want to shape what we build next." },
    { t: "cards", title: "How to join", cols: 3, items: [it("Register interest", "Use the form below."), it("Tell us your workflow", "A short conversation."), it("Try early features", "Share what works.")] },
    { t: "cards", title: "Your benefits", cols: 4, tone: "dark", items: [it("Early access", "Preview releases."), it("Roadmap input", "Influence priorities."), it("Peer exchange", "Compare notes."), it("Recognition", "Optional contributor credit.")] },
    { t: "form", kind: "insider", title: "Join the community", body: "We will reply by email." },
  ] },
  "resources/partners": { title: "Partners", description: "Partner with PayoutPilot.", blocks: [
    { t: "center", title: "Partner with PayoutPilot", body: "Help your clients run calmer finance operations.", cta: { label: "Become a Partner", href: "#partner-form" } },
    { t: "cards", title: "Partnership types", cols: 3, items: [it("Technology", "Connect your product through the API."), it("Consulting", "Implement for clients."), it("Private equity & venture", "Standardise controls across a portfolio.")] },
    { t: "rows", title: "Why partner with us?", rows: [{ title: "A workflow clients grasp quickly", body: "Short setup and clear roles.", art: "approvals" }, { title: "Room to add value", body: "Advise on policy, matching and tax data.", art: "report" }, { title: "Open interfaces", body: "REST and CSV.", art: "api" }] },
    { t: "form", kind: "partner", title: "Become a Partner", body: "Tell us about your practice or product." },
    { t: "related", links: [it("Integrations", "How data moves.", "/integrations"), it("Developers", "API overview.", "/why/developers"), it("Company", "Who we are.", "/company")] },
  ] },
  "resources/learn": { title: "Learning center", description: "Guides for finance teams.", blocks: [
    { t: "center", title: "Learning Center", body: "Clear explanations of payables, payouts and cash management." },
    { t: "links", title: "Explore", groups: [{ title: "Guides", items: postItems }, { title: "Tools", items: [it("AP ROI Calculator", "Estimate savings.", "/ap-roi-calculator"), it("Payee FAQs", "For people receiving payments.", "/resources/support/payee-faqs"), it("API overview", "Create payouts programmatically.", "/mass-payments/payout-api")] }] },
    { t: "cta" },
  ] },
  "resources/events": { title: "Webinars and events", description: "Sessions about finance operations.", blocks: [
    { t: "center", title: "PayoutPilot Webinars", body: "No public sessions are scheduled yet. Leave your email and we will tell you when the first walkthrough is announced." },
    { t: "cards", title: "Planned topics", cols: 3, items: [it("From inbox to approved bill", "A live capture and matching walkthrough."), it("Designing a payout run", "Onboarding, checks and reconciliation."), it("Thirteen weeks of cash", "Building a forecast.")] },
    { t: "form", kind: "newsletter", title: "Get event invitations", body: "Occasional email only." }, { t: "cta" },
  ] },
  "resources/support": { title: "Support", description: "Get help with PayoutPilot.", blocks: [
    { t: "center", title: "Get helpful answers from PayoutPilot Support", body: "Send a request and we will follow up by email." },
    { t: "cards", title: "Receiving payments through PayoutPilot?", cols: 2, items: [it("Payee FAQs", "Profile setup, timing and changes.", "/resources/support/payee-faqs"), it("Contact your payer", "Questions about amounts belong with the company paying you.")] },
    { t: "cards", title: "Typical requests", cols: 3, items: [it("Account access", "Password reset and invitations.", "/forgot-password"), it("Billing", "Plans and activation.", "/pricing"), it("Imports", "CSV layouts and errors."), it("Capture", "Document formats and limits."), it("Approvals", "Roles and thresholds."), it("API", "Keys and responses.", "/mass-payments/payout-api")] },
    { t: "form", kind: "support", title: "Open a support request", body: "Include what you expected and what happened." }, { t: "cta" },
  ] },
  "contact-us": { title: "Contact us", description: "Talk to PayoutPilot.", blocks: [
    { t: "center", title: "Contact us", body: "Ask a question or request a walkthrough." },
    { t: "form", kind: "demo", title: "Request a demo", body: "Tell us about your payables or payout volume." },
    { t: "cards", title: "Other ways to reach the right place", cols: 3, items: [it("Support", "For existing users.", "/resources/support"), it("Learning Center", "Self-serve guides.", "/resources/learn"), it("Newsroom", "Announcements.", "/company/press")] },
  ] },
  company: { title: "About PayoutPilot", description: "Why we build finance operations software.", blocks: [
    { t: "hero", title: "Built for teams who want finance to move without losing control", body: "PayoutPilot brings payables, payouts, procurement, expenses and cash planning into one workspace.", art: "entities" },
    { t: "rows", rows: [{ title: "It starts with a familiar problem", body: "Businesses grow faster than their payment processes. Spreadsheets and inboxes become the system of record, and every month end proves it. We build the missing system.", art: "report" }] },
    { t: "cards", title: "Our principles", intro: "How we decide what to build.", cols: 3, items: [it("Controls belong in the foundation", "Not in a policy PDF."), it("AI drafts, people decide", "Especially where money is involved."), it("Say what the product cannot do", "Limits are documented.")] },
    { t: "cards", title: "What sets us apart", cols: 3, tone: "dark", items: [it("Who we are", "Builders focused on finance operations."), it("What we do", "Connect request, invoice, approval, payment and forecast."), it("Why we are different", "A suite you can start small with.")] },
    { t: "stories", title: "Who we build for" }, { t: "cta" },
  ] },
  "company/careers": { title: "Careers", description: "Working at PayoutPilot.", blocks: [
    { t: "center", title: "Join Team PayoutPilot", body: "There are no open roles listed right now. Introduce yourself if our principles sound like yours.", cta: { label: "Introduce yourself", href: "/contact-us" } },
    { t: "cards", title: "What we stand for", cols: 4, items: [it("Clarity", "Plain words."), it("Care", "Money matters to people."), it("Craft", "Details count."), it("Candour", "Honest trade-offs.")] },
    { t: "rows", title: "Why join us?", rows: [{ title: "Win as one", body: "Small teams, shared outcomes.", art: "approvals" }, { title: "Work on real problems", body: "Finance operations touch every business.", art: "invoice" }, { title: "Grow", body: "Broad ownership early.", art: "report" }, { title: "Build connections", body: "Close to users.", art: "chat" }] },
    { t: "cards", title: "How we intend to work", cols: 3, items: [it("Flexible work", "Focus over presence."), it("Fair process", "Clear expectations at each hiring step."), it("Learning", "Time to get better.")] }, { t: "cta" },
  ] },
  "company/press": { title: "Newsroom", description: "News and articles.", blocks: [
    { t: "center", title: "Newsroom", body: "Product notes and writing from PayoutPilot. Press enquiries can use the contact form." },
    { t: "links", title: "Latest", groups: [{ title: "From the blog", items: postItems }, { title: "Press releases", items: [it("None published yet", "Announcements will appear here.")] }, { title: "Media contact", items: [it("Contact us", "Send a press enquiry.", "/contact-us")] }] }, { t: "cta" },
  ] },
  blog: { title: "Blog", description: "Finance automation writing.", blocks: [
    { t: "center", crumb: "Resources / Blog", title: "Finance Automation Blog", body: "Practical notes on payables, payouts, controls and cash." },
    { t: "links", title: "Recent articles", groups: [{ title: "", items: postItems }] },
    { t: "form", kind: "newsletter", title: "Subscribe", body: "New articles by email." }, { t: "cta" },
  ] },
};

const payee: QA[] = [["How do I set up my payment profile?", "Open the private link sent by the company paying you and complete each section."], ["What information do I need?", "Contact details, preferred method, bank name and account ending or PayPal address, and tax details."], ["How do I change my payment method?", "Return to your link and save the new choice. Your payer may verify the change before paying."], ["How do I update tax information?", "Submit the tax section again."], ["How long does payment take?", "Your payer releases funds through their bank; timing depends on method and country."], ["Where is my payment?", "Your portal shows whether each invoice is waiting, approved, scheduled or paid."], ["Who do I contact about an amount?", "The company paying you."]];
companyPages["resources/support/payee-faqs"] = { title: "Payee FAQs", description: "Help for people receiving payments.", blocks: [{ t: "center", title: "Receiving payments through PayoutPilot", body: "Answers about your payee profile and payment status." }, { t: "faq", title: "Setting up and getting paid", items: payee }, { t: "form", kind: "support", title: "Need more help?", body: "Send us a message." }] };

for (const p of posts) companyPages[`blog/${p.slug}`] = { title: p.title, description: p.excerpt, blocks: [{ t: "center", crumb: `Blog / ${p.tag}`, title: p.title, body: p.excerpt }, { t: "prose", html: p.body }, { t: "related", links: postItems.filter(i => i.href !== `/blog/${p.slug}`).slice(0, 3) }, { t: "cta" }] };

const legal = (slug: string, title: string, sections: [string, (string | string[])[]][]) => {
  companyPages[slug] = { title, description: title, blocks: [{ t: "center", title, body: "Plain-language draft for this deployment." }, { t: "prose", note: "Draft template. Have qualified counsel review and complete it (legal entity, address, jurisdiction) before relying on it.", html: sections }] };
};
legal("legal", "Legal Agreements", [["For all customers", ["These documents describe the terms for using the service.", ["Website Terms", "Privacy notice", "Cookies declaration", "Customer assistance policy"]]], ["Product schedules", ["AI features send task content to a third-party model provider. Payment features record and export instructions only."]], ["Subscriptions", ["Plans renew monthly through Stripe until cancelled."]], ["Notices", ["Send legal notices through the contact page."]]]);
legal("privacy", "Privacy Notice", [["What we collect", ["Account details, workspace records you enter, uploaded documents and basic technical logs."]], ["How we use it", ["To provide the service, secure it and answer requests."]], ["Processors", [["Supabase: database, authentication, storage", "Vercel or your host: application delivery", "Stripe: subscription payments", "Google: AI processing when you use AI features"]]], ["Your choices", ["Ask for access, correction, export or deletion through the contact page."]], ["Retention", ["Workspace data is kept while the workspace exists."]]]);
legal("privacy/cookies-declaration", "Cookies Declaration", [["Essential cookies", ["Sign-in sessions use essential cookies set by our authentication provider."]], ["Analytics and advertising", ["This site sets no analytics or advertising cookies."]]]);
legal("privacy/payer-sender-rights", "Payer and Sender Rights", [["Your records", ["Payers control the data they enter about payees."]], ["Payments", ["PayoutPilot does not transmit money, so payment disputes are handled by your bank or provider."]], ["Requests", ["Contact us to exercise data rights."]]]);
legal("legal/customer-assistance-policy", "Customer Assistance Policy", [["How to get help", ["Use the support form and describe the issue."]], ["Complaints", ["Mark your message as a complaint and include dates and references."]], ["Response", ["No response-time guarantee is offered unless agreed in writing."]]]);
legal("legal/website-terms", "Website Terms", [["Acceptable use", ["Do not misuse the site, attempt unauthorised access or upload unlawful content."]], ["No advice", ["Content is general information, not financial, tax or legal advice."]], ["Third-party names", ["Third-party product names belong to their owners."]], ["Changes", ["Terms may be updated; the current version is on this page."]]]);

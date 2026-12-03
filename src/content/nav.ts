export type L = { label: string; href: string };

export const productColumns = [
  { icon: "FileText", title: "Accounts Payable", sub: "End-to-end payables with AI assistance", overview: { label: "AP Overview", href: "/ap-automation" }, links: [
    { label: "Supplier Management", href: "/ap-automation/supplier-management" },
    { label: "Invoice Processing", href: "/ap-automation/invoice-management" },
    { label: "Global Payments", href: "/ap-automation/global-payments" },
    { label: "Tax Compliance", href: "/ap-automation/automated-tax-compliance" },
    { label: "Automated Payment Reconciliation", href: "/ap-automation/automated-payment-reconciliation" },
    { label: "PO Matching", href: "/ap-automation/po-matching" },
  ] },
  { icon: "Globe", title: "Mass Payments", sub: "Payout operations built to scale with your network", overview: { label: "MP Overview", href: "/mass-payments" }, links: [
    { label: "Self-Service Payee Experience", href: "/mass-payments/self-service-onboarding" },
    { label: "Tax Compliance & Risk Protection", href: "/mass-payments/automated-tax-compliance" },
    { label: "Self-Billing & Invoicing", href: "/mass-payments/self-billing-invoice" },
    { label: "Developer APIs & Integrations", href: "/mass-payments/payout-api" },
    { label: "Foreign Exchange Payments", href: "/mass-payments/multi-fx" },
  ] },
  { icon: "PieChart", title: "Connected Suite", sub: "Extend what your finance team can do", overview: { label: "Suite Overview", href: "/accounts-payable-software" }, links: [
    { label: "Procurement", href: "/procurement" },
    { label: "Expense Management", href: "/expense-management" },
    { label: "Virtual & Physical Card", href: "/ap-automation/card" },
    { label: "Treasury", href: "/treasury-management" },
  ] },
];

export const roles: L[] = [
  { label: "CEO / CFO / Founder", href: "/why/executive-leadership" }, { label: "Controllers", href: "/why/controllers" },
  { label: "AP Team", href: "/why/accounts-payable" }, { label: "Procurement", href: "/why/procurement" },
  { label: "Operations", href: "/why/operations" }, { label: "Developers & IT", href: "/why/developers" },
];
export const erps: L[] = [
  { label: "Oracle NetSuite", href: "/integrations/oracle-netsuite" }, { label: "Microsoft Dynamics GP", href: "/integrations/microsoft-dynamics-gp" },
  { label: "Microsoft Dynamics BC", href: "/integrations/microsoft-dynamics-business-central" }, { label: "SAP Business One", href: "/integrations/sap-business-one" },
  { label: "Sage", href: "/integrations/sage" }, { label: "Intuit QuickBooks", href: "/integrations/quickbooks" },
];
export const industries: L[] = [
  { label: "Music Royalties", href: "/industries/music-royalties" }, { label: "Healthcare", href: "/industries/healthcare-industry-solutions" },
  { label: "Affiliates & Influencers", href: "/industries/affiliates-and-influencers-solutions" }, { label: "Adtech", href: "/industries/adtech-industry-solutions" },
  { label: "Gaming", href: "/industries/gaming-industry-solutions" }, { label: "Manufacturing & Distribution", href: "/industries/manufacturing-and-wholesale-solutions" },
  { label: "E-Commerce & Retail", href: "/industries/ecommerce-and-retail-solutions" },
];

export const solutionsMenu = [
  { title: "By Role", sub: "Support every role in your organization", href: "/why", links: roles, more: undefined },
  { title: "By Integrations", sub: "Move data in step with your ERP", href: "/integrations", links: erps, more: { label: "Explore All Integrations", href: "/integrations" } },
  { title: "By Industries", sub: "Built to flex across sectors", href: "/industries", links: industries, more: { label: "Explore All Industries", href: "/industries" } },
];
export const resourcesMenu = [
  { title: "Our Customers", sub: "See how teams put PayoutPilot to work", href: "/resources/customer-stories", links: [
    { label: "Use-Case Stories", href: "/resources/customer-stories" }, { label: "Ratings & Reviews", href: "/company/reviews" }, { label: "PayoutPilot Insiders Program", href: "/resources/insiders-program" }], more: undefined },
  { title: "For Partners", sub: "Bring automation to your clients", href: "/resources/partners", links: [
    { label: "Become a Partner", href: "/resources/partners" }, { label: "Partner Sign In", href: "/login" }], more: undefined },
  { title: "Learning Center", sub: "Guides and tools to sharpen your practice", href: "/resources/learn", links: [
    { label: "Blog", href: "/blog" }, { label: "Resources & Guides", href: "/resources/learn" }, { label: "Webinars & Events", href: "/resources/events" }, { label: "Payee FAQs", href: "/resources/support/payee-faqs" }], more: undefined },
];
export const companyMenu = [
  { title: "Company Overview", sub: "Our mission, principles and news", href: "/company", links: [
    { label: "Careers", href: "/company/careers" }, { label: "Newsroom", href: "/company/press" }], more: undefined },
  { title: "Customer Support", sub: "Help when you need it", href: "/resources/support", links: [
    { label: "Contact us", href: "/contact-us" }, { label: "Payee FAQs", href: "/resources/support/payee-faqs" }], more: undefined },
];

export const footerColumns: { title: string; links: L[] }[][] = [
  [{ title: "Products", links: [{ label: "AP Automation", href: "/ap-automation" }, { label: "Mass Payments", href: "/mass-payments" }, { label: "Procurement", href: "/procurement" }, { label: "Expense Management", href: "/expense-management" }, { label: "Connected Suite", href: "/accounts-payable-software" }] },
   { title: "Platform", links: [{ label: "Finance AI", href: "/accounts-payable-software/finance-ai" }, { label: "Global", href: "/accounts-payable-software/global" }, { label: "Payment Fraud Detection", href: "/accounts-payable-software/payment-fraud-detection" }, { label: "Controls and Compliance", href: "/accounts-payable-software/financial-compliance" }, { label: "Money Movement Model", href: "/accounts-payable-software/money-services-business-msb" }, { label: "Secure Cloud Infrastructure", href: "/accounts-payable-software/cloud" }] }],
  [{ title: "Capabilities", links: [{ label: "Overview", href: "/ap-automation" }, { label: "Supplier Management", href: "/ap-automation/supplier-management" }, { label: "Invoice Management", href: "/ap-automation/invoice-management" }, { label: "PO Matching", href: "/ap-automation/po-matching" }, { label: "Self-Billing Invoices", href: "/mass-payments/self-billing-invoice" }, { label: "Payment Reconciliation", href: "/ap-automation/automated-payment-reconciliation" }, { label: "Global Payments", href: "/ap-automation/global-payments" }, { label: "Multi-Entity", href: "/ap-automation/multi-entity" }, { label: "Integrations", href: "/integrations" }] },
   { title: "Why PayoutPilot", links: [{ label: "Overview", href: "/why" }, { label: "Benefits by Industry", href: "/industries" }, { label: "Benefits by Role", href: "/why" }, { label: "Ratings and Reviews", href: "/company/reviews" }, { label: "Use-Case Stories", href: "/resources/customer-stories" }] }],
  [{ title: "Resources", links: [{ label: "Learning Center", href: "/resources/learn" }, { label: "Blog", href: "/blog" }, { label: "For Partners", href: "/resources/partners" }, { label: "Support", href: "/resources/support" }, { label: "ROI Calculator", href: "/ap-roi-calculator" }] },
   { title: "Pricing", links: [{ label: "Plans", href: "/pricing" }] },
   { title: "Company", links: [{ label: "Overview", href: "/company" }, { label: "Careers", href: "/company/careers" }, { label: "Newsroom", href: "/company/press" }] }],
];
export const legalLinks: L[] = [
  { label: "Legal Agreements", href: "/legal" }, { label: "Privacy", href: "/privacy" }, { label: "Cookies Declaration", href: "/privacy/cookies-declaration" },
  { label: "Payer / Sender Rights", href: "/privacy/payer-sender-rights" }, { label: "Customer Assistance Policy", href: "/legal/customer-assistance-policy" }, { label: "Website Terms", href: "/legal/website-terms" },
];

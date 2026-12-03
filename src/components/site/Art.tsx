// Original product illustrations built from HTML/CSS: floating interface fragments in the site's visual language.
import { ArrowDown, ArrowLeft, ArrowRight, Car, Check, Clock, Headphones, Landmark, Sparkles, Wifi } from "lucide-react";

const Avatar = ({ n, c = "#ffbd01" }: { n: string; c?: string }) => (
  <span className="grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-ink" style={{ background: c }}>{n}</span>
);
const Bar = ({ w }: { w: string }) => <i className="mt-1 block h-1.5 rounded bg-neutral-300/70" style={{ width: w }} />;
const Row = ({ a, b, ok }: { a: string; b: string; ok?: boolean }) => (
  <div className="flex items-center justify-between gap-3 border-b border-neutral-100 py-2"><span>{a}</span><span className="flex items-center gap-1 text-neutral-500">{b}{ok && <Check size={13} className="text-emerald-600" />}</span></div>
);
const Donut = ({ label }: { label: string }) => (
  <div className="grid size-20 place-items-center rounded-full" style={{ background: "conic-gradient(#ffecbc 0 55%, #8d846b 55% 80%, #4a4a4a 80%)" }}>
    <span className="grid size-14 place-items-center rounded-full bg-[#1c1c1e] text-[11px]">{label}</span>
  </div>
);

export function HeroArt() {
  return (
    <div className="relative h-[270px] w-full min-w-0 sm:h-[440px] lg:max-xl:h-[360px]" aria-hidden>
    <div className="absolute left-1/2 top-0 h-[440px] w-[560px] origin-top -translate-x-1/2 scale-[.57] sm:scale-100 lg:max-xl:scale-[.8]">
      <div className="tile-dark float absolute right-6 top-4 flex gap-3 p-3"><Donut label="$91,250" /><ul className="space-y-1 pt-2 text-[10px]"><li>● Invoices</li><li className="opacity-60">● POs</li><li className="opacity-40">● Payments</li></ul></div>
      <div className="absolute left-2 top-[68px]"><span className="tile mb-1 inline-block !bg-sky px-3 py-1 !text-[10px]">Select payment method</span>
        <div className="tile w-44 space-y-2 !bg-neutral-200 p-3">{["Local bank transfer", "ACH file", "Wire transfer", "PayPal"].map(m => <div key={m} className="flex items-center gap-2"><Landmark size={15} className="rounded bg-ink p-0.5 text-white" />{m}</div>)}</div></div>
      <div className="tile-dark float-b absolute left-48 top-[104px] p-3">Funds<br /><b>+$12,174</b></div>
      <div className="tile absolute right-0 top-[90px] w-40 space-y-3 !bg-neutral-200 p-3">{[["PR", "Procurement", "Invoice created", true], ["AC", "Accounting", "Pending review", false], ["MG", "Management", "Pending review", false]].map(([i, a, b, d]) => (
        <div key={a as string} className="flex items-center gap-2"><Avatar n={i as string} /><span><b className="font-medium">{a}</b><br /><span className="text-[9px] text-neutral-500">{b}</span></span>{d ? <Check size={13} className="ml-auto rounded bg-teal-700 text-white" /> : <Clock size={13} className="ml-auto text-sun" />}</div>))}</div>
      <div className="absolute left-[128px] top-[185px] z-10 flex items-center gap-3 rounded-full bg-white px-6 py-4 text-2xl font-semibold text-ink shadow-[0_0_60px_18px_rgb(128_120_255/.55)]"><Sparkles className="text-indigo-500" size={30} />PayoutPilot AI</div>
      <div className="tile-dark absolute bottom-24 left-0 h-28 w-36 p-3">Purchases<div className="mt-3 flex h-16 items-end gap-3">{[40, 62, 90, 52, 70].map((h, i) => <i key={i} className="w-1.5 rounded bg-white/70" style={{ height: `${h}%`, background: i === 2 ? "#cfe0ff" : undefined }} />)}</div></div>
      <div className="tile float absolute bottom-6 left-24 z-10 w-44 p-3"><div className="flex gap-2"><Avatar n="EP" /><span className="grow">Elena Park<Bar w="80%" /></span></div><Row a="Amount" b="$480.15" /><Row a="Method" b="Bank deposit" /><div className="mt-2 rounded bg-ink py-1 text-center text-[10px] text-white">Pay Now</div></div>
      <div className="absolute bottom-24 right-0 h-28 w-44 rounded-lg bg-gradient-to-br from-neutral-600 to-neutral-900 p-3 font-mono text-[11px] text-white/80"><p className="mt-10 tracking-widest">•••• •••• •••• 5560</p><p className="mt-3 text-[9px]">ELENA PARK</p></div>
      <div className="tile-dark float-b absolute bottom-0 right-16 w-48 p-3">Payments<p className="text-xl">$8,500 <small>USD</small></p><div className="mt-2 h-3 rounded bg-white/10"><div className="h-3 w-3/4 rounded bg-sage" /></div></div>
    </div></div>
  );
}

const Frame = ({ children, tint = "#f4f4f6" }: { children: React.ReactNode; tint?: string }) => (
  <div className="relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-[28px] p-6 sm:p-10" style={{ background: tint }} aria-hidden>
    <div className="dots-light absolute inset-0 [mask-image:linear-gradient(135deg,#000,transparent_55%)]" />
    <div className="relative w-full max-w-sm text-ink">{children}</div>
  </div>
);
const Panel = ({ title, tag, children }: { title: string; tag?: string; children: React.ReactNode }) => (
  <div className="tile !rounded-2xl p-5 !text-[13px]"><div className="mb-2 flex items-center justify-between"><b className="text-[15px] font-semibold">{title}</b>{tag && <span className="pill !bg-sun-soft">{tag}</span>}</div>{children}</div>
);
const Chip = ({ children, i = 0 }: { children: React.ReactNode; i?: number }) => (
  <div className={`tile flex items-center gap-2 px-4 py-3 ${i % 2 ? "ml-auto float-b" : "mr-auto float"} mb-3 w-fit !text-[13px]`}>{children}</div>
);

export type ArtKind = "invoice" | "payments" | "procurement" | "expenses" | "treasury" | "onboard" | "match" | "approvals" | "reconcile" | "tax" | "fraud" | "fx" | "api" | "entities" | "report" | "card" | "chat" | "cloud";

export function Art({ kind, tint }: { kind: ArtKind; tint?: string }) {
  const body: Record<ArtKind, React.ReactNode> = {
    invoice: <Panel title="Invoice INV-9356" tag="AI captured"><Row a="Wireless mouse × 5" b="$145.00" ok /><Row a="Laptop dock × 10" b="$1,290.00" ok /><Row a="24″ monitor × 10" b="$2,150.00" ok /><Row a="GL 6420 · IT hardware" b="Suggested" /><Row a="Total" b="$3,585.00" /></Panel>,
    payments: <>{[["BR", "R$ 8,901"], ["US", "$ 15,890"], ["DE", "€ 24,850"], ["GB", "£ 12,500"], ["JP", "¥ 310,250"]].map(([c, v], i) => <Chip key={c} i={i}><ArrowDown size={26} className="rounded-lg bg-ink p-1 text-white" /><span>Payout · {c}<br /><span className="text-neutral-500">{v}</span></span></Chip>)}</>,
    procurement: <>{[["Procurement", "Eleni Perry"], ["IT", "Alberto Wong"], ["Legal", "Kathryn Moss"], ["Finance", "Sam Okafor"]].map(([a, b], i) => <div key={a} className="tile relative mb-4 w-52 px-4 py-3" style={{ marginLeft: i * 46 }}>{a}<br /><span className="text-neutral-500">{b}</span><Check size={20} className="absolute -right-2 -top-2 rounded-md bg-ink p-0.5 text-white" /></div>)}</>,
    expenses: <div className="mx-auto w-64 rounded-[34px] border-[6px] border-ink bg-white p-4 text-[13px]"><div className="mb-3 flex justify-between"><b>Expenses</b><span className="pill">Submit</span></div>{[[Wifi, "$120"], [Headphones, "$92"], [Car, "$25"]].map(([I, v], i) => { const Icon = I as typeof Wifi; return <div key={i} className="mb-3 flex items-center gap-3"><Icon size={30} className="rounded-lg bg-ink p-1.5 text-white" /><span className="grow">{v as string}<Bar w="70%" /></span><i className="h-3 w-8 rounded-full bg-ink" /></div>; })}</div>,
    treasury: <Panel title="Cash position"><p className="text-2xl font-semibold">$482,310</p><Chip><ArrowLeft size={24} className="rounded-lg bg-ink p-1 text-white" />Money In · $91,200</Chip><Chip i={1}><ArrowRight size={24} className="rounded-lg bg-ink p-1 text-white" />Money Out · $64,780</Chip><div className="flex h-20 items-end gap-1.5">{[52, 58, 49, 63, 70, 61, 74, 68, 80, 77, 86, 83, 92].map((h, i) => <i key={i} className="flex-1 rounded-t bg-sage" style={{ height: `${h}%` }} />)}</div></Panel>,
    onboard: <Panel title="Welcome, Harbor Pantry" tag="Supplier Hub">{["Contact details", "Bank details", "Tax form", "Payment method"].map((s, i) => <div key={s} className={`mb-2 flex items-center gap-3 rounded-lg px-3 py-3 ${i < 2 ? "bg-sun-soft" : "bg-neutral-100"}`}><span className={`size-4 rounded-full ${i < 2 ? "bg-teal-700" : "border border-neutral-400"}`} />{s}</div>)}</Panel>,
    match: <Panel title="3-way match" tag="2% tolerance"><Row a="Purchase order PO-204" b="$12,000" ok /><Row a="Goods received" b="$12,000" ok /><Row a="Invoice INV-881" b="$12,180" ok /><Row a="Variance" b="+1.5% within policy" /></Panel>,
    approvals: <Panel title="Approval route">{[["JD", "Department lead", "Approved"], ["FC", "Controller", "Approved"], ["CF", "CFO · over limit", "Waiting"]].map(([i, a, s]) => <div key={a} className="flex items-center gap-3 border-b border-neutral-100 py-3"><Avatar n={i} /><span className="grow">{a}</span><span className="pill">{s}</span></div>)}</Panel>,
    reconcile: <Panel title="Reconciliation" tag="96% matched"><Row a="PP-8F21A0 · Northwind" b="$2,480" ok /><Row a="PP-11C9D2 · Blue Fern" b="$915" ok /><Row a="PP-77AE04 · Kestrel" b="$6,200" ok /><Row a="Bank fee" b="Review" /></Panel>,
    tax: <Panel title="Select your tax form" tag="Validated">{["W-9", "W-8BEN", "W-8BEN-E", "VAT registration"].map((f, i) => <div key={f} className="flex items-center gap-3 py-2"><span className={`size-4 rounded-full border-4 ${i ? "border-neutral-200" : "border-ink"}`} />{f}</div>)}</Panel>,
    fraud: <Panel title="Risk checks" tag="1 flag"><Row a="Duplicate invoice scan" b="Clear" ok /><Row a="Blocked supplier list" b="Clear" ok /><Row a="Separation of duties" b="Enforced" ok /><div className="mt-2 rounded-lg bg-red-50 p-3 text-red-800">Bank details changed 2 days ago — verify by phone before paying.</div></Panel>,
    fx: <Panel title="Currency converter" tag="Reference rate">{[["USD", "10,000.00"], ["EUR", "≈ 9,210.40"], ["GBP", "≈ 7,884.10"], ["INR", "≈ 842,300"]].map(([c, v]) => <Row key={c} a={c} b={v} />)}</Panel>,
    api: <div className="tile-dark !rounded-2xl p-5 font-mono !text-[12px] leading-6"><p className="text-mint">POST /api/v1/payouts</p><pre className="whitespace-pre-wrap">{`Authorization: Bearer pp_live_•••\n{\n  "payee_email": "ana@studio.test",\n  "reference": "ROY-2041",\n  "amount": 480.15,\n  "currency": "USD"\n}`}</pre><p className="mt-2 text-sun">201 Created</p></div>,
    entities: <Panel title="Entities" tag="Consolidated"><Row a="Acme US Inc." b="USD · 142 bills" /><Row a="Acme UK Ltd." b="GBP · 61 bills" /><Row a="Acme GmbH" b="EUR · 38 bills" /><Row a="Acme Canada" b="CAD · 17 bills" /></Panel>,
    report: <Panel title="Spend by category" tag="Q3"><div className="flex h-36 items-end gap-3">{[80, 55, 96, 40, 68, 30].map((h, i) => <i key={i} className="flex-1 rounded-t-lg" style={{ height: `${h}%`, background: i % 2 ? "#ffecbc" : "#ffbd01" }} />)}</div><Row a="Software" b="$48,200" /></Panel>,
    card: <><div className="float h-48 rounded-2xl bg-gradient-to-br from-neutral-600 via-neutral-800 to-black p-6 font-mono text-white shadow-2xl"><p className="text-sm">payoutpilot · virtual</p><p className="mt-14 text-lg tracking-[.25em]">•••• •••• •••• 4821</p></div><Chip i={1}>Monthly limit · $5,000</Chip></>,
    chat: <Panel title="Ask PayoutPilot AI"><div className="mb-2 rounded-xl bg-neutral-100 p-3">Which bills are due in the next 7 days?</div><div className="rounded-xl bg-sun-soft p-3">Four bills totalling $18,420. The largest is Northwind (INV-2201), due Friday.</div></Panel>,
    cloud: <Panel title="Access & audit"><Row a="Row-level data isolation" b="On" ok /><Row a="Role-based permissions" b="5 roles" ok /><Row a="Private document storage" b="On" ok /><Row a="Change audit trail" b="Every write" ok /></Panel>,
  };
  return <Frame tint={tint}>{body[kind]}</Frame>;
}

export function SuiteArt({ kind }: { kind: "invoice" | "payments" | "procurement" | "expenses" | "treasury" }) {
  const T = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => <div className={`tile mb-3 px-3 py-2 ${className}`}>{children}</div>;
  if (kind === "invoice") return <div className="ml-10 border-l-8 border-ink bg-neutral-100 p-4 text-[11px]"><b className="text-base font-medium">Invoice</b><Bar w="40%" />{[["9356", "Wireless mouse", 5], ["3415", "Laptop dock", 10], ["1462", "24″ monitor", 10], ["7781", "USB-C hub", 4]].map(([a, b, c]) => <Row key={a} a={`${a}  ${b}`} b={`${c}`} />)}</div>;
  if (kind === "payments") return <div className="pt-3">{["$653", "€497", "£820"].map((v, i) => <T key={v} className={`flex w-40 items-center gap-2 ${i % 2 ? "" : "ml-auto"}`}><ArrowDown size={30} className="rounded-lg bg-ink p-1.5 text-white" /><span>Payment<br /><span className="text-neutral-500">{v}</span></span></T>)}</div>;
  if (kind === "procurement") return <div>{[["Procurement", "Eleni Perry"], ["IT", "Alberto Wong"], ["Legal", "Kathryn Moss"]].map(([a, b], i) => <div key={a} className="tile relative mb-4 w-32 px-3 py-2" style={{ marginLeft: i * 38 }}>{a}<br /><span className="text-[10px] text-neutral-500">{b}</span><Check size={18} className="absolute -right-2 -top-2 rounded bg-ink p-0.5 text-white" /></div>)}</div>;
  if (kind === "expenses") return <div className="mx-auto w-44 rounded-t-[28px] border-[5px] border-b-0 border-ink bg-white p-3 text-[11px]"><div className="mb-3 flex justify-between"><b>Expenses</b><span className="pill !text-[9px]">Submit</span></div>{[[Wifi, "$120"], [Headphones, "$92"], [Car, "$25"]].map(([I, v], i) => { const Icon = I as typeof Wifi; return <div key={i} className="mb-3 flex items-center gap-2"><Icon size={26} className="rounded-md bg-ink p-1.5 text-white" /><span className="grow">{v as string}<Bar w="70%" /></span><i className="h-2.5 w-6 rounded-full bg-ink" /></div>; })}</div>;
  return <div className="ml-10 border-l-8 border-ink bg-neutral-100 p-4 text-[11px]"><b className="font-medium">Account Balance</b><Bar w="45%" /><T className="mt-3 flex items-center gap-2"><ArrowLeft size={26} className="rounded-md bg-ink p-1 text-white" />Money In</T><T className="flex items-center gap-2"><ArrowRight size={26} className="rounded-md bg-ink p-1 text-white" />Money Out</T></div>;
}

import type { Metadata } from "next";
import Link from "next/link";
import { Check, FileCog, Globe, Layers, Plus } from "lucide-react";
import { Cta, Head, Stories, renderBlock } from "@/components/site/Blocks";
import { plans } from "@/lib/plans";

export const metadata: Metadata = { title: "Pricing and plans", description: "PayoutPilot plans from $47 per month." };
const icons = [FileCog, Globe, Layers];
const features: [string, string[]][] = [
  ["End-to-end invoice management", ["AI invoice capture and GL suggestions", "2 and 3-way PO matching", "Duplicate invoice blocking"]],
  ["AI-assisted workflows", ["Assistant for workspace questions", "Reporting, approver and tax-scan agents", "Monthly AI action allowance"]],
  ["Complete supplier management", ["Private self-service portal", "Tax form records", "CSV import"]],
  ["Ledger-ready integrations", ["NetSuite, QuickBooks, Xero layouts", "Sage, Dynamics, SAP B1 layouts", "REST payout API"]],
  ["Multi-entity support", ["Entity-level currency and tax ID", "Consolidated dashboard", "Limits by plan"]],
  ["Global payment preparation", ["Multi-currency records", "Single-currency batches", "Reference FX estimates"]],
  ["Compliance and controls", ["Five roles", "Dual approval thresholds", "Audit trail"]],
  ["Included modules", ["Procurement", "Expenses and card register", "Treasury forecast"]],
];

export default function Pricing() {
  return (
    <>
      <section className="px-6 pb-12 pt-12 text-center"><h1 className="h-hero">PayoutPilot Pricing &amp; Costs</h1><p className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed sm:text-[22px]">Pricing built around how you operate. Start with the capacity you need today and move up as your business grows.</p><Link href="/contact-us" className="btn btn-sun mt-8">Request a Quote</Link></section>
      <section className="panel panel-ink grid-bg p-3 sm:p-10 lg:p-14">
        <div className="relative grid divide-neutral-200 rounded-[34px] bg-white text-ink max-lg:divide-y lg:grid-cols-3 lg:divide-x">
          {plans.map((p, i) => { const I = icons[i]; return (
            <div key={p.id} className="flex flex-col p-7 lg:p-9">
              <div className="flex items-center gap-4"><span className="grid size-12 place-items-center rounded-xl bg-sun-soft"><I size={26} strokeWidth={1.5} /></span><h2 className="text-2xl font-medium">PayoutPilot {p.name}</h2></div>
              <p className="mt-4 min-h-[76px] leading-relaxed">{p.blurb}</p><p className="mt-4 min-h-[48px] leading-relaxed">{p.ideal}</p>
              <div className="mt-6 rounded-3xl border border-neutral-300 p-6"><p className="text-sm">Plan price</p><p className="my-2"><span className="text-6xl tracking-[-.06em]">${p.price}</span>/month</p><p className="text-sm leading-relaxed">{p.limits.users} users · {p.limits.bills.toLocaleString("en-US")} bills a month · {p.limits.entities} {p.limits.entities > 1 ? "entities" : "entity"}</p></div>
              <p className="mt-7">What’s included:</p>
              <ul className="mt-3 grow space-y-2 text-sm leading-relaxed">{[`${p.limits.ai.toLocaleString("en-US")} AI actions each month`, "Payables, payouts, procurement, expenses and treasury", "Supplier and payee portal", "Your bank or provider fees are separate"].map(f => <li key={f} className="flex gap-2"><Plus size={17} className="mt-0.5 shrink-0" />{f}</li>)}</ul>
              <Link href={`/app/billing?plan=${p.id}`} className="btn btn-sun mt-8">Choose {p.name}</Link>
              <p className="mt-3 text-xs text-muted">Sign in first so the payment is linked to your workspace. Need more capacity? <Link href="/contact-us" className="underline">Talk to us</Link>.</p>
            </div>); })}
        </div>
      </section>
      <section className="sec"><div className="wrap"><Head eyebrow="Key Platform Features" title="One AI-assisted platform that grows with your business" intro="Start with a single local entity and add complexity only when the business does." />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{features.map(([t, l]) => <div key={t} className="card p-6"><span className="grid size-11 place-items-center rounded-xl bg-sun-soft"><Layers size={20} /></span><h3 className="mt-5 font-semibold">{t}</h3><ul className="mt-3 space-y-2 text-sm">{l.map(x => <li key={x} className="flex gap-2"><Check size={16} className="shrink-0" />{x}</li>)}</ul></div>)}</div></div></section>
      <section className="wrap"><div className="grid gap-8 rounded-[40px] bg-sun-soft p-9 lg:grid-cols-2 lg:p-14"><div><h2 className="h-mid">Automation should pay for itself. Check the numbers.</h2><p className="lead mt-4">Estimate hours and cost recovered using your own invoice volume.</p><Link href="/ap-roi-calculator" className="btn btn-ink mt-7">Calculate Your ROI</Link></div><div><h3 className="h-card">What you get with PayoutPilot</h3><ul className="mt-4 space-y-3">{["A 14-day trial workspace", "Every module on every plan", "Controls enforced in the database", "Export your data as CSV at any time"].map(x => <li key={x} className="flex gap-3"><Check />{x}</li>)}</ul></div></div></section>
      {renderBlock({ t: "standards" }, 1)}
      <Stories />
      {renderBlock({ t: "faq", title: "PayoutPilot pricing and cost FAQs", items: [
        ["Is pricing subscription based?", "Yes, monthly through Stripe."], ["What determines the price?", "The plan's capacity: users, monthly bills, entities and AI actions."],
        ["Do you offer custom pricing?", "Contact us if you need more than Scale."], ["Which modules can I add?", "All modules are included in every plan."],
        ["Can I start small?", "Yes. Upgrade when you reach a limit."], ["Are there implementation costs?", "The product is self-service. No implementation fee is charged through these plans."],
        ["Is there an integration fee?", "No. CSV layouts and the API are included."], ["What do payments cost?", "Your bank or provider sets payment and exchange fees; PayoutPilot does not process funds."],
        ["Is there a per-approver fee?", "No, within your plan's user limit."], ["Is there a free version?", "There is a 14-day trial with reduced limits, not a permanent free tier."],
        ["When is my plan activated?", "After Stripe confirms payment to our server. A redirect alone never activates a plan."],
      ] }, 2)}
      <Cta />
    </>
  );
}

import Link from "next/link";
import { ArrowRight, Bot, Building2, Check, FileCog, Globe, ShieldCheck } from "lucide-react";
import { industries as industryLinks } from "@/content/nav";
import { capabilityChips, integrationNames, stories } from "@/content/shared";
import type { Block, Item } from "@/content/types";
import { Art, HeroArt, SuiteArt } from "./Art";
import { Accordion, Carousel, Faq, LeadForm, Tabs } from "./Interactive";

export const Head = ({ eyebrow, title, intro, center }: { eyebrow?: string; title: string; intro?: string; center?: boolean }) => (
  <div className={center ? "mx-auto max-w-4xl text-center" : "max-w-3xl"}>
    {eyebrow && <span className="eyebrow">{eyebrow}</span>}
    <h2 className="h-sec">{title}</h2>
    {intro && <p className="lead mt-5">{intro}</p>}
  </div>
);
const More = ({ href, label = "Learn More", className = "" }: { href: string; label?: string; className?: string }) => (
  <Link href={href} className={`btn btn-line ${className}`}>{label} <ArrowRight size={17} /></Link>
);

export function HomeHero() {
  return (
    <section className="panel panel-dark grid-bg halo">
      <div className="relative grid grid-cols-1 items-center gap-8 px-6 py-12 sm:px-10 lg:min-h-[560px] lg:grid-cols-[1.08fr_1fr] lg:py-16">
        <div className="rise relative z-10">
          <h1 className="h-hero"><span className="glow-text">Practical AI for finance,</span> without giving up control</h1>
          <p className="lead mt-6 max-w-[660px]">PayoutPilot turns finance operations into an advantage across accounts payable, mass payments, procurement, expenses and treasury in one connected suite.</p>
          <div className="mt-9 grid max-w-[670px] gap-5 sm:grid-cols-2">
            {[{ t: "AP Automation", b: "Accounts payable reworked with assisted AI", h: "/ap-automation", c: "#7adcb4", I: FileCog }, { t: "Mass Payments", b: "Deliver clear, compliant payout experiences worldwide", h: "/mass-payments", c: "#cb59ff", I: Globe }].map(({ t, b, h, c, I }) => (
              <Link key={t} href={h} className="group rounded-[30px] border p-6 transition-transform hover:-translate-y-1" style={{ borderColor: c, background: `color-mix(in srgb, ${c} 15%, transparent)` }}>
                <p className="arrow-link text-xl">{t} <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" /></p>
                <div className="mt-4 flex items-center gap-3" style={{ color: c }}><I size={42} strokeWidth={1.1} className="shrink-0" /><p className="leading-normal">{b}</p></div>
              </Link>
            ))}
          </div>
        </div>
        <HeroArt />
      </div>
    </section>
  );
}

export function Marquee() {
  return (
    <section aria-label="Capabilities" className="overflow-hidden py-7">
      <div className="marquee flex gap-14">{[...capabilityChips, ...capabilityChips].map((c, i) => <span key={i} className="flex items-center gap-2 whitespace-nowrap text-xl font-semibold uppercase tracking-tight text-neutral-500"><span className="size-2.5 rotate-45 bg-sun" />{c}</span>)}</div>
    </section>
  );
}

const agents: [string, string, Parameters<typeof Art>[0]["kind"]][] = [
  ["Invoice Capture Agent", "Cut manual keying by reading invoice data from uploads and filling the fields for review.", "invoice"],
  ["PO Matching Agent", "Let AI read descriptions and suggest which open order each bill belongs to.", "match"],
  ["Reporting Agent", "Build spend views from plain-language questions, with totals computed from your records.", "chat"],
  ["Bill Approvers Agent", "Keep approvals moving with a recommendation for the right reviewer and why.", "approvals"],
  ["Purchase Request Agent", "Draft a complete purchase request from a short employee description.", "procurement"],
  ["Tax Form Scan Agent", "Pre-fill supplier tax records from an uploaded W-9 and speed up onboarding.", "tax"],
  ["Sync Resolution Agent", "Understand why a ledger import failed and what to change.", "api"],
  ["Receipt Scan Agent", "Pull merchant, date and amount from receipts so claims go in faster.", "expenses"],
];

export function Agents() {
  return (
    <section className="sec">
      <div className="wrap"><Head eyebrow="PayoutPilot AI" title="AI with the guardrails and controls finance needs" intro="From invoice capture and coding to approvals, ledger exports and live questions, PayoutPilot’s assistant and agents take on routine AP work and help your team find answers sooner." /></div>
      <div className="mt-8"><Carousel footer={<div className="mt-9 text-center"><Link href="/accounts-payable-software/finance-ai" className="btn btn-ink">See all AI Agents</Link></div>}>
        {agents.map(([t, b, a]) => (
          <article key={t} className="card w-[290px] shrink-0 snap-start overflow-hidden sm:w-[340px]">
            <div className="relative h-60 overflow-hidden bg-[linear-gradient(#e9e9ec_1px,transparent_1px),linear-gradient(90deg,#e9e9ec_1px,transparent_1px)] bg-[size:28px_28px]"><div className="pointer-events-none absolute left-1/2 top-0 w-[440px] origin-top -translate-x-1/2 scale-[.65] [&>div]:!bg-transparent"><Art kind={a} tint="transparent" /></div></div>
            <div className="p-6"><h3 className="text-2xl font-medium tracking-tight">{t}</h3><p className="mt-3 leading-relaxed">{b}</p></div>
          </article>
        ))}
      </Carousel></div>
    </section>
  );
}

export function ScaleCards() {
  const cards = [
    { t: "Global payments, organised", b: "Keep suppliers and payees across countries and currencies in one place, with batches your bank or provider can process.", h: "/ap-automation/global-payments", a: <div className="flex flex-col gap-3 py-6">{[["🇧🇷 R$8,901", "🇹🇷 ₺31,250", "🇯🇵 ¥90k"], ["VISA $15,890", "$12,500", "$9,260"], ["🇺🇸 $50,432", "🇩🇪 €24,850", "🇬🇧 £7,2k"]].map((r, i) => <div key={i} className="flex gap-2 whitespace-nowrap text-xs" style={{ marginLeft: [60, -10, 80][i] }}>{r.map(v => <span key={v} className="rounded-full bg-mist px-4 py-2.5">{v}</span>)}</div>)}</div> },
    { t: "Ready for multiple entities", b: "Run payables across subsidiaries, currencies and locations from one workspace, with shared controls and central visibility.", h: "/ap-automation/multi-entity", a: <div className="flex gap-3 px-8 pt-6 text-sm"><div className="tile w-40 border-l-4 border-ink p-4"><b className="text-base">Funds Required</b><p className="mt-3 text-neutral-500">Payee</p><p className="mt-2">Acme USD</p><p className="mt-4 font-semibold">Bills</p></div><div className="tile space-y-2 p-4">Payer Entity{["All", "Acme US", "Acme UK"].map(e => <p key={e} className="flex items-center gap-2"><Check size={16} className="rounded bg-emerald-200" />{e}</p>)}</div></div> },
    { t: "Controls and compliance", b: "Role permissions, dual approval, tax records and payment checks designed for the way finance teams are actually audited.", h: "/accounts-payable-software/financial-compliance", a: <div className="space-y-3 px-8 pt-8">{["Tax form verified", "Second approver required", "Bank change flagged"].map((x, i) => <div key={x} className="tile flex items-center gap-3 p-3" style={{ marginLeft: i * 22 }}><ShieldCheck size={22} className="text-emerald-700" />{x}</div>)}</div> },
  ];
  return (
    <section className="sec !pt-0">
      <div className="wrap"><Head title="Scale without piling on complexity" intro="Work across entities, countries and currencies, with reporting and controls built in. Extend the workflow with the API and ledger-ready files." /></div>
      <div className="wrap mt-12 grid gap-6 lg:grid-cols-3">{cards.map(c => (
        <article key={c.t} className="card flex flex-col overflow-hidden"><div className="h-56 overflow-hidden" aria-hidden>{c.a}</div>
          <div className="flex grow flex-col p-8"><h3 className="h-mid">{c.t}</h3><p className="mt-4 grow leading-relaxed">{c.b}</p><More href={c.h} className="mt-8 self-start max-lg:self-stretch" /></div></article>
      ))}</div>
    </section>
  );
}

export function IntegrationsDark({ compact }: { compact?: boolean }) {
  return (
    <section className={compact ? "sec" : ""}>
      <div className="panel panel-ink px-6 py-14 sm:px-16 lg:px-24 lg:py-16">
        <span className="eyebrow">Integrations &amp; APIs</span>
        <h2 className="h-sec max-w-3xl">Ledger files and APIs shaped around your workflows</h2>
        <p className="lead mt-5 max-w-2xl">Extend your process with export layouts for popular accounting systems, CSV imports and a REST payout API.</p>
        <More href="/integrations" label="See All Integrations" className="mt-8" />
        <ul className="mt-14 grid grid-cols-2 items-center gap-8 text-center text-2xl font-semibold text-neutral-500 sm:grid-cols-3 lg:grid-cols-6">{integrationNames.map(n => <li key={n}>{n}</li>)}</ul>
        <p className="mt-8 text-xs text-neutral-500">File-based layouts. Not certified connectors or endorsements by these vendors.</p>
      </div>
    </section>
  );
}

export function Stories({ title = "Real finance problems, worked through", ids }: { title?: string; ids?: string[] }) {
  const list = ids ? stories.filter(s => ids.includes(s.id)) : stories;
  return (
    <section className="sec">
      <div className="wrap"><Head eyebrow="Use-Case Stories" title={title} intro="Illustrative scenarios, not customer testimonials." /></div>
      <div className="mt-8"><Carousel footer={<div className="mt-9 text-center"><Link href="/resources/customer-stories" className="btn btn-ink">Explore all Stories</Link></div>}>
        {list.map(s => (
          <article key={s.id} className="card grid w-[85vw] max-w-[1050px] shrink-0 snap-center overflow-hidden md:grid-cols-[1fr_1.1fr]">
            <div className="relative flex min-h-[300px] flex-col justify-end overflow-hidden p-8 text-white md:min-h-[430px]" style={{ background: `linear-gradient(160deg, ${s.tint}, #0d0d0d)` }}>
              <svg viewBox="0 0 200 200" className="absolute right-0 top-4 w-3/4 opacity-25" aria-hidden><circle cx="120" cy="70" r="34" fill="#fff" /><path d="M55 200c4-60 30-85 66-85s62 25 66 85z" fill="#fff" /><circle cx="40" cy="40" r="60" fill="none" stroke="#ffbd01" /></svg>
              <h3 className="h-mid relative">{s.headline}</h3>
            </div>
            <div className="flex flex-col justify-center p-8 lg:p-12"><p className="text-xl font-bold">{s.org}</p><p className="mt-1 text-xs uppercase text-muted">Example · {s.industry}</p><blockquote className="mt-6 text-lg leading-relaxed">“{s.quote}”</blockquote><p className="mt-6 text-sm"><b>{s.person}</b><br />{s.role}</p><Link href={`/resources/customer-stories/${s.id}`} className="arrow-link mt-6">Read Story <ArrowRight size={17} /></Link></div>
          </article>
        ))}
      </Carousel></div>
    </section>
  );
}

export function Stats({ title, stats, note }: { title: string; stats: [string, string][]; note?: string }) {
  return (
    <section className="sec"><div className="wrap text-center"><h2 className="h-sec">{title}</h2>
      <div className="mt-12 grid gap-6 md:grid-cols-3">{stats.map(([v, l]) => <div key={l} className="card p-10"><p className="text-6xl font-medium tracking-[-.06em] lg:text-7xl">{v}</p><p className="lead mx-auto mt-4 max-w-[240px]">{l}</p></div>)}</div>
      {note && <p className="mt-6 text-sm text-muted">{note}</p>}</div></section>
  );
}

export function PricingTeaser() {
  return (
    <section className="wrap"><div className="flex flex-col items-start justify-between gap-6 rounded-[40px] bg-sage p-9 md:flex-row md:items-center md:p-14">
      <div><span className="eyebrow">Pricing</span><h2 className="h-mid">Plans shaped around how you operate</h2><p className="lead mt-3">Start with what you need and move up as the business grows. From $47 a month.</p></div>
      <Link href="/pricing" className="btn btn-ink">See Pricing</Link></div></section>
  );
}

export function Cta({ title = "Ready to win back time and budget?", body = "Take control of your finance operations with PayoutPilot." }: { title?: string; body?: string }) {
  return (
    <section className="sec"><div className="panel panel-dark grid min-h-[420px] place-items-center bg-[radial-gradient(ellipse_at_70%_80%,#6b5a45,transparent_60%),radial-gradient(ellipse_at_15%_20%,#33352f,#0b0b0b_65%)] px-6 py-16 text-center">
      <div className="tile-dark float absolute left-[5%] top-14 hidden gap-4 !rounded-2xl !bg-white/10 p-5 backdrop-blur lg:flex"><div className="size-20 rounded-full border-[14px] border-sun-soft border-b-white/30" /><span className="self-center">$27,456 · Domestic</span></div>
      <div className="tile-dark float-b absolute bottom-10 left-[12%] hidden w-64 !rounded-2xl !bg-white/10 p-5 lg:block">Overall<svg viewBox="0 0 200 60" aria-hidden><path d="M0 50 C40 50 40 20 80 30 S130 55 160 25 200 10 200 10" fill="none" stroke="#ffecbc" strokeWidth="2" /></svg></div>
      <div className="tile-dark float absolute bottom-20 right-[7%] hidden !rounded-2xl !bg-white/10 p-5 lg:block">● Invoices<br />● Payments<br />● Approvals</div>
      <div className="relative max-w-xl"><h2 className="h-sec">{title}</h2><p className="lead mt-6">Start your trial today.<br />{body}</p><Link href="/signup" className="btn btn-sun mt-8">Get Started</Link></div>
    </div></section>
  );
}

function Suite() {
  const s = [["Accounts Payable", "/ap-automation", "bg-sage", "invoice"], ["Mass Payments", "/mass-payments", "bg-lav", "payments"], ["Procurement", "/procurement", "bg-sun-soft", "procurement"], ["Expenses & Cards", "/expense-management", "bg-sky", "expenses"], ["Treasury", "/treasury-management", "bg-clay", "treasury"]] as const;
  return (
    <section className="px-5 pb-10"><div className="no-scrollbar mx-auto flex max-w-[1500px] snap-x gap-6 overflow-x-auto py-3">{s.map(([t, h, bg, k]) => (
      <Link key={t} href={h} className={`${bg} h-[340px] w-[250px] shrink-0 grow snap-start lg:w-0 lg:shrink lg:basis-0 overflow-hidden rounded-[28px] shadow-md transition-transform hover:-translate-y-1.5`}>
        <p className="mx-5 border-b-2 border-white py-5 font-semibold">{t}</p><div className="mt-4" aria-hidden><SuiteArt kind={k} /></div></Link>))}</div></section>
  );
}

function Cards({ items, cols = 3, tone }: { items: Item[]; cols?: number; tone?: "white" | "dark" }) {
  const grid = cols === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : cols === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <div className={`mt-10 grid gap-5 ${grid}`}>{items.map(i => {
      const inner = <><span className={`mb-6 grid size-12 place-items-center rounded-xl ${tone === "dark" ? "bg-white/10 text-sun" : "bg-sun-soft"}`}><Check size={22} /></span><h3 className="h-card">{i.title}</h3><p className={`mt-2 leading-relaxed ${tone === "dark" ? "text-neutral-300" : "text-neutral-700"}`}>{i.body}</p>{i.href && <span className="arrow-link mt-5">Learn More <ArrowRight size={16} /></span>}</>;
      const cls = tone === "dark" ? "rounded-[28px] border border-white/10 bg-white/5 p-7" : "card p-7";
      return i.href ? <Link key={i.title} href={i.href} className={`${cls} transition-transform hover:-translate-y-1`}>{inner}</Link> : <div key={i.title} className={cls}>{inner}</div>;
    })}</div>
  );
}

function Smarter() {
  const c = [[Bot, "AI", "Capture invoices, draft purchase requests and route approvals with assistance you can check.", "/accounts-payable-software/finance-ai"], [Globe, "Global", "Handle multiple currencies and entities while giving payees a consistent experience.", "/accounts-payable-software/global"], [ShieldCheck, "Payment Fraud Protection", "Duplicate blocking, change warnings and separation of duties before release.", "/accounts-payable-software/payment-fraud-detection"], [Building2, "Controls and Compliance", "Roles, tax records and audit history built into everyday work.", "/accounts-payable-software/financial-compliance"]] as const;
  return (
    <section className="sec"><div className="wrap"><Head center title="Less busywork, better judgement" />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{c.map(([I, t, b, h]) => <Link key={t} href={h} className="card p-7 transition-transform hover:-translate-y-1"><I size={36} strokeWidth={1.3} /><h3 className="h-card mt-6">{t}</h3><p className="mt-3 leading-relaxed">{b}</p><span className="arrow-link mt-6">Learn More <ArrowRight size={16} /></span></Link>)}</div></div></section>
  );
}

function Standards() {
  return (
    <section className="sec !pt-4"><div className="wrap text-center"><h2 className="h-mid">Standards we hold ourselves to</h2>
      <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">{[["Isolated", "Workspace data separated by database policy"], ["Traceable", "Finance record changes written to an audit log"], ["Reviewed", "AI drafts checked by people before saving"], ["Honest", "No borrowed badges, awards or claims"]].map(([a, b]) => <div key={a} className="rounded-[28px] border border-neutral-200 bg-white p-7"><div className="mx-auto mb-4 grid size-16 place-items-center rounded-full border-4 border-sun-soft"><ShieldCheck /></div><p className="h-card">{a}</p><p className="mt-2 text-sm text-neutral-600">{b}</p></div>)}</div></div></section>
  );
}

export function renderBlock(b: Block, i: number) {
  switch (b.t) {
    case "hero": return (
      <section key={i} className={b.light ? "sec !pt-10" : "pb-4"}>
        <div className={b.light ? "wrap grid grid-cols-1 items-center gap-10 lg:grid-cols-2" : "panel panel-dark grid-bg halo grid grid-cols-1 items-center gap-8 px-6 py-12 sm:px-14 lg:min-h-[540px] lg:grid-cols-2 lg:px-24"}>
          <div className="rise relative z-10">{b.eyebrow && <span className="eyebrow">{b.eyebrow}</span>}<h1 className="h-hero">{b.title}</h1><p className="lead mt-6 max-w-xl">{b.body}</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link href={b.cta?.href ?? "/signup"} className="btn btn-sun">{b.cta?.label ?? "Get Started"}</Link>{!b.light && <Link href="/pricing" className="btn btn-line">See Pricing</Link>}</div></div>
          <div className="relative z-10 min-w-0"><Art kind={b.art} tint={b.light ? "#f1f1f5" : "rgb(255 255 255 / .05)"} /></div>
        </div>
      </section>);
    case "center": return (
      <section key={i} className="px-6 pb-14 pt-12 text-center sm:pt-16">{b.crumb && <p className="mb-5 text-sm text-muted">{b.crumb}</p>}<h1 className="h-hero mx-auto max-w-5xl">{b.title}</h1><p className="mx-auto mt-7 max-w-[1180px] text-lg leading-relaxed sm:text-[22px]">{b.body}</p>{b.cta && <Link href={b.cta.href} className="btn btn-sun mt-8">{b.cta.label}</Link>}</section>);
    case "rows": return (
      <section key={i} className="sec"><div className="wrap">{b.title && <div className="mb-16"><Head center title={b.title} intro={b.intro} /></div>}
        <div className="space-y-16 lg:space-y-28">{b.rows.map((r, n) => (
          <div key={r.title} className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-20">
            <div className={n % 2 ? "lg:order-2" : ""}>{r.eyebrow && <span className="eyebrow">{r.eyebrow}</span>}<h2 className="h-mid">{r.title}</h2><p className="lead mt-5">{r.body}</p>
              {!!r.bullets?.length && <ul className="mt-6 space-y-3">{r.bullets.map(x => <li key={x} className="flex gap-3"><Check size={20} className="mt-0.5 shrink-0 rounded-md bg-sun-soft p-0.5" />{x}</li>)}</ul>}
              {r.href && <More href={r.href} className="mt-8" />}</div>
            <Art kind={r.art} tint={["#f1f1f5", "#f7f0e2", "#e9f0ea", "#f0e9f8"][n % 4]} />
          </div>))}</div></div></section>);
    case "tabs": return <section key={i} className="sec"><div className="wrap"><Head center title={b.title} intro={b.intro} /><Tabs tabs={b.tabs} /></div></section>;
    case "accordion": return <section key={i} className="sec"><div className="wrap"><Head center eyebrow={b.eyebrow} title={b.title} intro={b.intro} /><Accordion items={b.items} art={b.art} /></div></section>;
    case "cards": return b.tone === "dark"
      ? <section key={i} className="sec"><div className="panel panel-ink px-6 py-16 sm:px-12 lg:px-20"><Head eyebrow={b.eyebrow} title={b.title} intro={b.intro} /><Cards items={b.items} cols={b.cols} tone="dark" /></div></section>
      : <section key={i} className="sec"><div className="wrap"><Head eyebrow={b.eyebrow} title={b.title} intro={b.intro} /><Cards items={b.items} cols={b.cols} /></div></section>;
    case "integrations": return <IntegrationsDark key={i} compact />;
    case "stories": return <Stories key={i} title={b.title} ids={b.ids} />;
    case "storyGrid": return <section key={i} className="sec"><div className="wrap"><h2 className="h-mid">Explore scenarios</h2><div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{stories.map(s => <Link href={`/resources/customer-stories/${s.id}`} key={s.id} className="card overflow-hidden"><div className="h-36 p-6 text-2xl font-bold text-white" style={{ background: s.tint }}>{s.org}</div><div className="p-6"><p className="text-xs uppercase text-muted">{s.industry}</p><p className="h-card mt-2">{s.headline}</p></div></Link>)}</div></div></section>;
    case "stats": return <Stats key={i} {...b} />;
    case "smarter": return <Smarter key={i} />;
    case "standards": return <Standards key={i} />;
    case "suite": return <Suite key={i} />;
    case "industries": return <section key={i} className="sec"><div className="wrap"><Head title="Sector knowledge, shaped to your needs" /><Cards cols={4} items={[...industryLinks.map(l => ({ title: l.label, body: `How payables and payouts work for ${l.label.toLowerCase()} teams.`, href: l.href })), { title: "Any other sector", body: "Tell us how you pay and get paid.", href: "/contact-us" }]} /></div></section>;
    case "oneSuite": return <section key={i} className="sec"><div className="wrap"><Head center title={b.title ?? "One suite for your finance operations"} /><Cards cols={4} items={[{ title: "Accounts Payable", body: "Invoices to payment preparation.", href: "/ap-automation" }, { title: "Mass Payments", body: "Payee onboarding and payout runs.", href: "/mass-payments" }, { title: "Procurement", body: "Requests and purchase orders.", href: "/procurement" }, { title: "Expenses & Cards", body: "Receipts, claims and card limits.", href: "/expense-management" }]} /></div></section>;
    case "steps": return <section key={i} className="sec"><div className="wrap"><Head center title="A clear path to getting live" intro="Setup effort depends on your data and policies. These are the stages." /><ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">{[["Plan", "Agree owners, entities and approval rules."], ["Configure", "Create the workspace, invite the team and import suppliers."], ["Deploy", "Run a small real batch end to end."], ["Adopt", "Move the rest of the volume and share the payee portal."], ["Optimise", "Tune tolerances and review exceptions."]].map(([t, d], n) => <li key={t} className="card p-6"><span className="grid size-10 place-items-center rounded-full bg-sun font-semibold">{n + 1}</span><h3 className="h-card mt-5">{t}</h3><p className="mt-2 text-sm leading-relaxed">{d}</p></li>)}</ol></div></section>;
    case "cta": return <Cta key={i} title={b.title} body={b.body} />;
    case "faq": return <section key={i} className="sec"><div className="wrap !max-w-[960px]"><h2 className="h-mid mb-8 text-center">{b.title}</h2><Faq items={b.items} /></div></section>;
    case "related": return <section key={i} className="sec !pt-4"><div className="wrap"><h2 className="h-mid">{b.title ?? "Keep exploring"}</h2><Cards items={b.links} /></div></section>;
    case "form": return <section key={i} id={`${b.kind}-form`} className="sec scroll-mt-28"><div className="panel panel-ink grid gap-10 px-6 py-14 sm:px-16 lg:grid-cols-2"><div><h2 className="h-mid">{b.title}</h2><p className="lead mt-4">{b.body}</p></div><div className="rounded-3xl bg-white p-6 text-ink"><LeadForm kind={b.kind} /></div></div></section>;
    case "links": return <section key={i} className="sec !pt-6"><div className="wrap"><h2 className="h-mid">{b.title}</h2>{b.groups.map(g => <div key={g.title} className="mt-10">{g.title && <h3 className="text-xl font-medium">{g.title}</h3>}<div className="[&>div]:!mt-5"><Cards items={g.items} /></div></div>)}</div></section>;
    case "prose": return <article key={i} className="prose-pp wrap !max-w-[820px] pb-10">{b.note && <p className="rounded-2xl bg-sun-soft p-4 !text-sm">{b.note}</p>}{b.html.map(([h, parts]) => <section key={h}><h2>{h}</h2>{parts.map((p, n) => Array.isArray(p) ? <ul key={n}>{p.map(x => <li key={x}>{x}</li>)}</ul> : <p key={n}>{p}</p>)}</section>)}</article>;
  }
}

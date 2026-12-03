"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Calculator, ChevronDown, FileText, Globe, PieChart, Search, Sparkles, X } from "lucide-react";
import { companyMenu, productColumns, resourcesMenu, solutionsMenu } from "@/content/nav";
import { searchIndex } from "@/content/search";
import { Logo } from "./Logo";

const icons = { FileText, Globe, PieChart } as const;
const items = ["Products", "Solutions", "Resources", "Pricing", "Company"] as const;
const hrefs: Record<string, string> = { Products: "/accounts-payable-software", Solutions: "/industries", Resources: "/resources", Pricing: "/pricing", Company: "/company" };
const groups: Record<string, typeof solutionsMenu> = { Solutions: solutionsMenu, Resources: resourcesMenu, Company: companyMenu };

const Arrow = ({ href, label }: { href: string; label: string }) => <Link href={href} className="arrow-link mt-4">{label} <ArrowRight size={17} /></Link>;

function Products() {
  return (
    <div className="grid grid-cols-[1fr_1fr_1fr_300px]">
      {productColumns.map((c, i) => {
        const I = icons[c.icon as keyof typeof icons];
        return (
          <div key={c.title} className={`flex flex-col ${i < 2 ? "border-r border-neutral-300" : ""}`}>
            <div className="min-h-[100px] border-b border-neutral-300 px-6 pb-4">
              <Link href={c.overview.href} className="flex items-center gap-3 text-lg"><span className="grid size-8 place-items-center rounded-lg border border-neutral-300 bg-neutral-50"><I size={17} /></span>{c.title}</Link>
              <p className="mt-2 text-sm leading-snug">{c.sub}</p>
            </div>
            <ul className="grow px-6 pt-5 text-sm">{c.links.map(l => <li key={l.href}><Link className="block py-2 hover:underline" href={l.href}>{l.label}</Link></li>)}</ul>
            <div className="px-6"><Arrow {...c.overview} /></div>
          </div>
        );
      })}
      <div className="space-y-6 pl-8">
        <div className="rounded-3xl bg-sun-soft p-6">
          <p className="flex items-center gap-3 text-lg"><Sparkles /> PayoutPilot AI</p>
          <p className="my-3 leading-normal">Give your finance team AI agents that draft the work and leave the decisions to you.</p>
          <Arrow href="/accounts-payable-software/finance-ai" label="Learn More" />
        </div>
        <div className="rounded-3xl bg-mist p-6">
          <p className="flex gap-3 leading-snug"><Calculator className="shrink-0" /> Try the AP automation ROI calculator</p>
          <p className="my-3 leading-normal">Estimate potential savings and see what automating payables could return to your business.</p>
          <Arrow href="/ap-roi-calculator" label="Calculate Your ROI" />
        </div>
      </div>
    </div>
  );
}

function Groups({ data }: { data: typeof solutionsMenu }) {
  return (
    <div className="grid grid-cols-3">
      {data.map((g, i) => (
        <div key={g.title} className={i < data.length - 1 ? "border-r border-neutral-300" : ""}>
          <div className="min-h-[84px] border-b border-neutral-300 px-6 pb-4"><Link href={g.href} className="text-lg">{g.title}</Link><p className="mt-1 text-sm">{g.sub}</p></div>
          <div className="px-6 pt-4 text-sm">{g.links.map(l => <Link key={l.label} className="block py-2 hover:underline" href={l.href}>{l.label}</Link>)}{g.more && <Arrow {...g.more} />}</div>
        </div>
      ))}
    </div>
  );
}

export function Header() {
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [sub, setSub] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  const path = usePathname();
  const router = useRouter();
  useEffect(() => { setOpen(null); setMobile(false); setSearch(false); setQ(""); }, [path]);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 10);
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); setSearch(false); setMobile(false); } };
    f(); addEventListener("scroll", f, { passive: true }); addEventListener("keydown", k);
    return () => { removeEventListener("scroll", f); removeEventListener("keydown", k); };
  }, []);
  useEffect(() => { document.body.style.overflow = mobile ? "hidden" : ""; }, [mobile]);
  const results = q.length > 1 ? searchIndex.filter(r => (r.title + " " + r.text).toLowerCase().includes(q.toLowerCase())).slice(0, 8) : [];

  return (
    <header onMouseLeave={() => setOpen(null)} className="fixed inset-x-0 top-0 z-50">
      <div className={`relative transition-all ${open || scrolled || mobile ? "rounded-b-[20px] bg-white shadow-[0_6px_24px_rgb(0_0_0/.07)]" : "bg-page"} ${open ? "!shadow-none !rounded-none" : ""}`}>
        <div className="flex h-[78px] items-center justify-between px-4 lg:h-[95px] lg:px-7">
          <Link href="/" onMouseEnter={() => setOpen(null)}><Logo /></Link>
          <nav className="flex items-center gap-2 lg:gap-9">
            <ul className="hidden items-center gap-9 lg:flex">
              {items.map(n => (
                <li key={n} onMouseEnter={() => setOpen(n === "Pricing" ? null : n)}>
                  <Link href={hrefs[n]} onFocus={() => setOpen(n === "Pricing" ? null : n)} className={`border-b pb-1 ${open === n ? "border-neutral-400" : "border-transparent"}`}>{n}</Link>
                </li>
              ))}
            </ul>
            <button aria-label="Search" className="hidden lg:block" onClick={() => { setSearch(!search); setOpen(null); }}><Search size={22} /></button>
            <div className="flex items-center gap-2">
              <Link href="/login" className="btn btn-ink hidden lg:inline-flex">Log In</Link>
              <Link href="/signup" className="btn btn-sun max-lg:!h-12">Get Started</Link>
              <button className="ml-1 grid size-11 place-items-center lg:hidden" aria-label="Menu" aria-expanded={mobile} onClick={() => setMobile(!mobile)}>
                {mobile ? <X /> : <span className="space-y-3"><i className="block h-0.5 w-7 bg-ink" /><i className="block h-0.5 w-7 bg-ink" /></span>}
              </button>
            </div>
          </nav>
        </div>

        {open && (
          <div className="absolute inset-x-0 top-full hidden rounded-b-[28px] bg-white px-3 pb-12 shadow-[0_30px_40px_rgb(0_0_0/.08)] lg:block">
            <div className="mx-auto max-w-[1320px]">{open === "Products" ? <Products /> : <Groups data={groups[open]} />}</div>
          </div>
        )}

        {search && (
          <div className="absolute inset-x-0 top-full rounded-b-[28px] bg-white p-6 shadow-xl">
            <form className="mx-auto max-w-2xl" onSubmit={e => { e.preventDefault(); if (results[0]) router.push(results[0].href); }}>
              <input autoFocus className="field !h-14" placeholder="Search PayoutPilot…" value={q} onChange={e => setQ(e.target.value)} />
              <div className="mt-3">{results.map(r => <Link key={r.href} href={r.href} className="block rounded-xl px-3 py-2 hover:bg-mist"><b className="font-medium">{r.title}</b><span className="block truncate text-sm text-muted">{r.text}</span></Link>)}
                {q.length > 1 && !results.length && <p className="px-3 py-2 text-muted">No matching pages.</p>}</div>
            </form>
          </div>
        )}
      </div>

      {mobile && (
        <div className="h-[calc(100dvh-78px)] overflow-y-auto bg-white px-6 pb-24 lg:hidden">
          {items.map(n => n === "Pricing" ? <Link key={n} href="/pricing" className="block border-b py-5 text-xl">Pricing</Link> : (
            <div key={n} className="border-b">
              <button className="flex w-full items-center justify-between py-5 text-xl" aria-expanded={sub === n} onClick={() => setSub(sub === n ? null : n)}>{n}<ChevronDown className={sub === n ? "rotate-180" : ""} /></button>
              {sub === n && <div className="pb-4">
                {(n === "Products" ? productColumns.map(c => ({ title: c.title, links: [...c.links, c.overview] })) : groups[n]).map(g => (
                  <div key={g.title} className="mb-4"><p className="mb-1 font-semibold">{g.title}</p>{g.links.map(l => <Link key={l.label} href={l.href} className="block py-2 text-neutral-700">{l.label}</Link>)}</div>
                ))}
              </div>}
            </div>
          ))}
          <Link href="/login" className="btn btn-ink mt-6 w-full">Log In</Link>
          <Link href="/ap-roi-calculator" className="btn btn-line mt-3 w-full">ROI Calculator</Link>
        </div>
      )}
    </header>
  );
}

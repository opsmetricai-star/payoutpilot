"use client";
import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Minus, Plus } from "lucide-react";
import { submitLead } from "@/app/actions/public";
import type { Row, Item, QA } from "@/content/types";
import { Art, type ArtKind } from "./Art";

export function Carousel({ children, footer }: { children: React.ReactNode; footer?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const go = (d: number) => ref.current?.scrollBy({ left: d * Math.min(ref.current.clientWidth * 0.8, 700), behavior: "smooth" });
  return (
    <div>
      <div ref={ref} onScroll={e => { const t = e.currentTarget; setP(t.scrollLeft / Math.max(1, t.scrollWidth - t.clientWidth)); }} className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-[max(24px,calc((100vw-1192px)/2))] py-5">{children}</div>
      <div className="mt-3 flex items-center justify-center gap-3">
        <button onClick={() => go(-1)} aria-label="Previous" className="grid size-11 place-items-center rounded-xl bg-mist"><ArrowLeft size={18} /></button>
        <div className="relative h-11 w-52 rounded-xl bg-mist"><div className="absolute inset-x-4 top-[19px] h-1.5 rounded bg-neutral-300"><i className="absolute h-full w-1/3 rounded bg-ink transition-all" style={{ left: `${p * 66}%` }} /></div></div>
        <button onClick={() => go(1)} aria-label="Next" className="grid size-11 place-items-center rounded-xl bg-mist"><ArrowRight size={18} /></button>
      </div>
      {footer}
    </div>
  );
}

export function Tabs({ tabs }: { tabs: (Row & { label: string })[] }) {
  const [i, setI] = useState(0);
  const t = tabs[i];
  return (
    <>
      <div role="tablist" className="no-scrollbar mx-auto mt-8 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-white p-1.5 shadow-sm">
        {tabs.map((x, n) => <button role="tab" aria-selected={n === i} key={x.label} onClick={() => setI(n)} className={`whitespace-nowrap rounded-full px-4 py-2.5 text-sm ${n === i ? "bg-ink text-white" : "hover:bg-mist"}`}>{x.label}</button>)}
      </div>
      <div key={i} className="card rise mt-10 grid items-center gap-8 p-5 lg:grid-cols-2 lg:p-8">
        <Art kind={t.art} />
        <div className="lg:px-6"><span className="eyebrow">{t.label}</span><h3 className="h-mid">{t.title}</h3><p className="lead mt-4">{t.body}</p>
          {!!t.bullets?.length && <ul className="mt-5 list-disc space-y-2 pl-5">{t.bullets.map(b => <li key={b}>{b}</li>)}</ul>}</div>
      </div>
    </>
  );
}

export function Accordion({ items, art }: { items: Item[]; art: ArtKind }) {
  const [i, setI] = useState(0);
  const arts: ArtKind[] = [art, "match", "entities"];
  return (
    <div className="mt-12 grid items-start gap-10 lg:grid-cols-2">
      <div>{items.map((x, n) => (
        <div key={x.title} className="border-b border-neutral-300">
          <button onClick={() => setI(n)} aria-expanded={n === i} className="h-card w-full py-6 text-left">{x.title}</button>
          {n === i && <div className="rise pb-7"><p className="mb-5 leading-relaxed">{x.body}</p><Link href="/contact-us" className="btn btn-sun">Request a Demo</Link></div>}
        </div>))}
      </div>
      <div key={i} className="rise"><Art kind={arts[i % arts.length]} /></div>
    </div>
  );
}

export function Faq({ items }: { items: QA[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div>{items.map(([q, a], i) => (
      <div key={q} className="border-b border-neutral-300">
        <button className="flex w-full items-center justify-between gap-6 py-6 text-left" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
          <h3 className="h-card">{q}</h3>{open === i ? <Minus className="shrink-0" /> : <Plus className="shrink-0" />}
        </button>
        <div className={open === i ? "rise pb-6 leading-relaxed text-neutral-700" : "hidden"}>{a}</div>
      </div>))}
    </div>
  );
}

export function LeadForm({ kind, dark }: { kind: string; dark?: boolean }) {
  const [state, action, pending] = useActionState(submitLead, null);
  const short = kind === "newsletter";
  if (state?.ok) return <p role="status" className="rounded-2xl bg-sun-soft p-6 text-ink">Thank you. Your message has been saved and we will be in touch.</p>;
  return (
    <form action={action} className={`grid gap-4 ${dark ? "text-white" : ""} sm:grid-cols-2`}>
      <input type="hidden" name="type" value={kind} />
      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />
      {!short && <><label><span className="label">Full name</span><input name="name" required maxLength={120} className="field" /></label></>}
      <label className={short ? "sm:col-span-2" : ""}><span className="label">Work email</span><input name="email" type="email" required maxLength={200} className="field" /></label>
      {!short && <><label className="sm:col-span-2"><span className="label">Company</span><input name="company" maxLength={160} className="field" /></label>
        <label className="sm:col-span-2"><span className="label">How can we help?</span><textarea name="message" required={kind === "support"} maxLength={4000} className="field" /></label></>}
      {state?.error && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{state.error}</p>}
      <button className="btn btn-sun sm:col-span-2" disabled={pending}>{pending ? "Sending…" : short ? "Subscribe" : "Send"}</button>
    </form>
  );
}

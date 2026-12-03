"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { MessageCircle, Minus } from "lucide-react";
import { askSales } from "@/app/actions/chat";

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [log, action, pending] = useActionState(askSales, [] as { q: string; a: string }[]);
  if (!open) return (
    <button onClick={() => setOpen(true)} aria-label="Ask a question" className="fixed bottom-5 right-5 z-40 grid size-16 place-items-center rounded-full border-4 border-sun bg-white shadow-xl">
      <MessageCircle /><i className="absolute bottom-0 right-0 size-4 rounded-full border-2 border-white bg-emerald-500" />
    </button>
  );
  return (
    <div role="dialog" aria-label="Product assistant" className="fixed bottom-3 right-3 z-50 flex h-[520px] max-h-[80dvh] w-[360px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-2xl border bg-white shadow-2xl">
      <div className="flex items-center justify-between border-b px-4 py-3"><div><b>Pilot</b><p className="text-[10px] uppercase tracking-wide text-muted">PayoutPilot AI product assistant</p></div><button aria-label="Close" onClick={() => setOpen(false)}><Minus /></button></div>
      <div className="grow space-y-3 overflow-y-auto bg-page p-4 text-sm">
        <p className="rounded-xl border bg-white p-3">I’m Pilot, an automated assistant. Ask about PayoutPilot, or <Link className="underline" href="/contact-us">leave a message for a person</Link>.</p>
        {log.map((m, i) => <div key={i} className="space-y-2"><p className="ml-10 rounded-xl bg-sun-soft p-3">{m.q}</p><p className="mr-6 rounded-xl border bg-white p-3">{m.a}</p></div>)}
        {pending && <p className="text-muted">Thinking…</p>}
      </div>
      <form action={action} className="border-t p-3"><input name="q" required maxLength={300} className="field" placeholder="Ask a question…" disabled={pending} /><p className="mt-2 text-center text-[10px] text-muted">AI-generated content may be incomplete or inaccurate.</p></form>
    </div>
  );
}

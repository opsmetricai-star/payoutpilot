"use client";
import { useActionState } from "react";
import type { State } from "@/app/actions/app";

export function ActionForm({ action, children, className, confirm }: { action: (s: State, f: FormData) => Promise<State>; children: React.ReactNode; className?: string; confirm?: string }) {
  const [state, run, pending] = useActionState(action, null);
  return (
    <form action={run} className={className} onSubmit={e => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}>
      <fieldset disabled={pending} className="contents">{children}</fieldset>
      {pending && <p role="status" className="col-span-full text-sm text-muted">Working…</p>}
      {state?.error && <p role="alert" className="col-span-full rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      {state?.ok && <p role="status" className="col-span-full rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{state.ok}{state.secret && <code className="mt-1 block select-all break-all rounded bg-white p-2">{state.secret}</code>}</p>}
    </form>
  );
}

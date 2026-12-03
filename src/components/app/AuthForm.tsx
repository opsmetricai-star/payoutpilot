"use client";
import { useActionState } from "react";
import type { AuthState } from "@/app/actions/auth";

export function AuthForm({ action, fields, submit, hidden }: { action: (s: AuthState, f: FormData) => Promise<AuthState>; fields: { name: string; label: string; type: string; auto?: string }[]; submit: string; hidden?: Record<string, string> }) {
  const [s, run, p] = useActionState(action, null);
  if (s?.ok) return <p role="status" className="rounded-2xl bg-sun-soft p-5">{s.ok}</p>;
  return (
    <form action={run} className="space-y-4">
      {Object.entries(hidden ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {fields.map(f => <label key={f.name} className="block"><span className="label">{f.label}</span><input name={f.name} type={f.type} autoComplete={f.auto} required className="field" /></label>)}
      {s?.error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{s.error}</p>}
      <button className="btn btn-sun w-full" disabled={p}>{p ? "Please wait…" : submit}</button>
    </form>
  );
}

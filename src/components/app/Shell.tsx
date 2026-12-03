"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, Bell, Building2, CheckSquare, CreditCard, FileText, Globe, Home, Landmark, LogOut, Menu, Plug, Receipt, RefreshCw, ScrollText, Settings, ShoppingCart, Sparkles, UserCheck, Users, Wallet, X, FileCheck, ArrowLeftRight, ClipboardList, Shield } from "lucide-react";
import { switchWorkspace } from "@/app/actions/app";
import { signOut } from "@/app/actions/auth";
import { Logo } from "@/components/site/Logo";

const nav = [
  ["", [["/app", "Dashboard", Home], ["/app/assistant", "PayoutPilot AI", Sparkles], ["/app/approvals", "Approvals", CheckSquare]]],
  ["Payables", [["/app/bills", "Bills", FileText], ["/app/suppliers", "Suppliers", Building2], ["/app/payments", "Payments", Wallet], ["/app/reconciliation", "Reconciliation", RefreshCw]]],
  ["Mass payments", [["/app/payees", "Payees", UserCheck], ["/app/mass-payments", "Payout runs", Globe], ["/app/fx", "FX rates", ArrowLeftRight], ["/app/tax-forms", "Tax forms", FileCheck]]],
  ["Spend", [["/app/procurement", "Requests", ShoppingCart], ["/app/purchase-orders", "Purchase orders", ClipboardList], ["/app/expenses", "Expenses", Receipt], ["/app/cards", "Cards", CreditCard]]],
  ["Insight", [["/app/treasury", "Treasury", Landmark], ["/app/reports", "Reports", BarChart3], ["/app/integrations", "Integrations", Plug], ["/app/audit", "Audit log", ScrollText]]],
  ["Workspace", [["/app/entities", "Entities", Building2], ["/app/team", "Team", Users], ["/app/billing", "Billing & usage", CreditCard], ["/app/settings", "Settings", Settings]]],
] as const;

export function Shell({ children, org, orgs, email, role, unread, plan, daysLeft, admin }: { children: React.ReactNode; org: { id: string; name: string }; orgs: { id: string; name: string }[]; email: string; role: string; unread: number; plan: string; daysLeft: number; admin: boolean }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const active = (h: string) => h === "/app" ? path === h : path.startsWith(h);
  return (
    <div className="min-h-dvh lg:pl-64">
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-y-auto bg-ink text-white transition-transform lg:translate-x-0 ${open ? "" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-5 py-5"><Link href="/app"><Logo light /></Link><button className="lg:hidden" aria-label="Close menu" onClick={() => setOpen(false)}><X /></button></div>
        <nav className="grow px-3 pb-4">{nav.map(([group, links]) => <div key={group} className="mb-4">{group && <p className="px-3 pb-1 text-[11px] uppercase tracking-wider text-neutral-500">{group}</p>}{links.map(([h, l, I]) => <Link key={h} href={h} aria-current={active(h) ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm ${active(h) ? "bg-sun font-medium text-ink" : "text-neutral-300 hover:bg-white/10"}`}><I size={17} />{l}</Link>)}</div>)}
          {admin && <Link href="/admin" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-sun"><Shield size={17} />Platform admin</Link>}</nav>
        <div className="border-t border-white/10 p-4 text-xs"><p className="truncate">{email}</p><p className="text-neutral-400">{role}</p><form action={signOut}><button className="mt-3 flex items-center gap-2 text-sm hover:text-sun"><LogOut size={16} />Log out</button></form></div>
      </aside>
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-neutral-200 bg-white/95 px-4 backdrop-blur sm:px-8">
        <button className="lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></button>
        {orgs.length > 1 ? <form action={switchWorkspace}><select name="org" defaultValue={org.id} onChange={e => e.currentTarget.form!.requestSubmit()} className="field !h-9 !w-44">{orgs.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}</select></form> : <p className="truncate font-medium">{org.name}</p>}
        <span className="grow" />
        <Link href="/app/billing" className={`pill hidden sm:inline-block ${plan === "none" ? "!bg-red-100" : "!bg-sun-soft"}`}>{plan === "trial" ? `Trial · ${daysLeft} days left` : plan === "none" ? "Trial ended — choose a plan" : `${plan} plan`}</Link>
        <Link href="/app/notifications" aria-label={`Notifications, ${unread} unread`} className="relative grid size-10 place-items-center"><Bell size={20} />{unread > 0 && <span className="absolute right-0 top-0 grid min-w-5 place-items-center rounded-full bg-sun px-1 text-[11px] font-semibold">{unread > 99 ? "99+" : unread}</span>}</Link>
        <Link href="/app/bills/new" className="btn btn-sun btn-sm">New bill</Link>
      </header>
      <main className="mx-auto max-w-[1200px] p-4 sm:p-8">{children}</main>
    </div>
  );
}

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { footerColumns, legalLinks } from "@/content/nav";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-page pt-16">
      <div className="wrap grid gap-12 lg:grid-cols-[1.4fr_2.6fr]">
        <div>
          <Logo />
          <p className="h-mid mt-5 max-w-xs">Practical AI, built for finance</p>
          <div className="mt-7 flex gap-3"><Link href="/signup" className="btn btn-sun">Get Started</Link><Link href="/login" className="btn btn-ink">Log In</Link></div>
          <Link href="/contact-us" className="arrow-link mt-8 !font-normal">Contact Us <ArrowRight size={16} /></Link><br />
          <Link href="/resources/support" className="arrow-link mt-3 !font-normal underline">Support Request <ArrowUpRight size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-8 md:grid-cols-3">
          {footerColumns.map((col, i) => (
            <div key={i} className="space-y-10">{col.map(g => (
              <div key={g.title}><h3 className="mb-4 text-lg font-medium">{g.title}</h3>
                <ul className="space-y-3 text-sm">{g.links.map(l => <li key={l.label}><Link href={l.href} className="hover:underline">{l.label}</Link></li>)}</ul></div>
            ))}</div>
          ))}
        </div>
      </div>
      <div className="wrap mt-14 flex flex-wrap gap-x-7 gap-y-2 border-t border-neutral-200 py-7 text-xs text-muted">
        <span>© {new Date().getFullYear()} PayoutPilot</span>
        {legalLinks.map(l => <Link key={l.href} href={l.href} className="hover:underline">{l.label}</Link>)}
        <span className="basis-full">PayoutPilot is workflow software. It is not a bank or money transmitter and does not hold or move funds. Product names of third parties belong to their owners and imply no endorsement.</span>
      </div>
    </footer>
  );
}

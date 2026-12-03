import Link from "next/link";
import { Art } from "@/components/site/Art";
import { Logo } from "@/components/site/Logo";
import { configured } from "@/lib/supabase/server";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col p-6 sm:p-10"><Link href="/"><Logo /></Link>
        <main className="m-auto w-full max-w-md py-10">{!configured() && <p className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-800">Supabase is not configured, so accounts cannot be used yet. See the README for setup.</p>}{children}</main></div>
      <div className="panel panel-dark grid-bg halo m-3 hidden !rounded-[40px] lg:flex lg:flex-col lg:justify-center lg:p-14"><h2 className="h-mid relative"><span className="glow-text">Practical AI for finance,</span> without giving up control</h2><div className="relative mt-10"><Art kind="approvals" tint="rgb(255 255 255 / .05)" /></div></div>
    </div>
  );
}

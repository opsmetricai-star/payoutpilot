import Link from "next/link";
import { signUp } from "@/app/actions/auth";
import { AuthForm } from "@/components/app/AuthForm";

export const metadata = { title: "Get started" };
export default async function Signup({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = (await searchParams).next;
  return (
    <>
      <h1 className="h-mid">Get started</h1><p className="mb-6 mt-2 text-muted">14-day trial. No card required.</p>
      <AuthForm action={signUp} hidden={{ next: next ?? "/onboarding" }} submit="Create account" fields={[{ name: "full_name", label: "Full name", type: "text", auto: "name" }, { name: "email", label: "Work email", type: "email", auto: "email" }, { name: "password", label: "Password (10+ characters)", type: "password", auto: "new-password" }]} />
      <p className="mt-5 text-sm">By continuing you accept the <Link className="underline" href="/legal/website-terms">terms</Link> and <Link className="underline" href="/privacy">privacy notice</Link>. Already registered? <Link className="underline" href="/login">Log in</Link></p>
    </>
  );
}

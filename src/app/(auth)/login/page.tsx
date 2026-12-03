import Link from "next/link";
import { signIn } from "@/app/actions/auth";
import { AuthForm } from "@/components/app/AuthForm";

export const metadata = { title: "Log in" };
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const p = await searchParams;
  return (
    <>
      <h1 className="h-mid mb-6">Log in</h1>
      {p.error && <p role="alert" className="mb-4 text-sm text-red-700">That link is invalid or has expired.</p>}
      <AuthForm action={signIn} hidden={{ next: p.next ?? "/app" }} submit="Log In" fields={[{ name: "email", label: "Email", type: "email", auto: "email" }, { name: "password", label: "Password", type: "password", auto: "current-password" }]} />
      <p className="mt-5 flex justify-between text-sm"><Link className="underline" href="/forgot-password">Forgot password?</Link><Link className="underline" href={`/signup${p.next ? `?next=${encodeURIComponent(p.next)}` : ""}`}>Create an account</Link></p>
    </>
  );
}

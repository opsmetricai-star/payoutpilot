import Link from "next/link";
import { requestReset } from "@/app/actions/auth";
import { AuthForm } from "@/components/app/AuthForm";

export const metadata = { title: "Reset password" };
export default function Forgot() {
  return <><h1 className="h-mid mb-6">Reset your password</h1><AuthForm action={requestReset} submit="Send reset link" fields={[{ name: "email", label: "Email", type: "email", auto: "email" }]} /><p className="mt-5 text-sm"><Link className="underline" href="/login">Back to log in</Link></p></>;
}

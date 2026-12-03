import Link from "next/link";
import { acceptInvite } from "@/app/actions/app";
import { ActionForm } from "@/components/app/forms";
import { configured, serverClient } from "@/lib/supabase/server";

export const metadata = { title: "Invitation", robots: { index: false } };
export default async function Invite({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const user = configured() ? (await (await serverClient()).auth.getUser()).data.user : null;
  const next = encodeURIComponent(`/invite/${token}`);
  return (
    <>
      <h1 className="h-mid mb-4">You’re invited</h1>
      {user ? <ActionForm action={acceptInvite}><input type="hidden" name="token" value={token} /><p className="mb-4">Signed in as {user.email}.</p><button className="btn btn-sun w-full">Join workspace</button></ActionForm>
        : <><p className="mb-5">Sign in or create an account with the invited email address.</p><div className="flex gap-3"><Link className="btn btn-sun" href={`/signup?next=${next}`}>Create account</Link><Link className="btn btn-ink" href={`/login?next=${next}`}>Log in</Link></div></>}
    </>
  );
}

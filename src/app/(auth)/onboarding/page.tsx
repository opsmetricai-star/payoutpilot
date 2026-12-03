import { createWorkspace } from "@/app/actions/app";
import { ActionForm } from "@/components/app/forms";
import { currencies } from "@/lib/resources";
import { getUser } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Create workspace" };
export default async function Onboarding() {
  await getUser();
  return (
    <>
      <h1 className="h-mid">Set up your workspace</h1><p className="mb-6 mt-2 text-muted">You can change these later in Settings.</p>
      <ActionForm action={createWorkspace} className="space-y-4">
        <label className="block"><span className="label">Company name</span><input name="name" required minLength={2} maxLength={120} className="field" /></label>
        <label className="block"><span className="label">Base currency</span><select name="currency" className="field">{currencies.map(c => <option key={c}>{c}</option>)}</select></label>
        <label className="block"><span className="label">Country code</span><input name="country" defaultValue="US" maxLength={2} required className="field" /></label>
        <button className="btn btn-sun w-full">Create workspace</button>
      </ActionForm>
    </>
  );
}

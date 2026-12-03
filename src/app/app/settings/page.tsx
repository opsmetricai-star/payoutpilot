import Link from "next/link";
import { saveSettings } from "@/app/actions/app";
import { ActionForm } from "@/components/app/forms";
import { PageHead } from "@/components/app/ui";
import { currencies } from "@/lib/resources";
import { ctx, isAdmin } from "@/lib/session";

export default async function Settings() {
  const c = await ctx();
  const ro = !isAdmin(c.role);
  return (
    <>
      <PageHead title="Settings" intro="Your account, workspace and control policy."><Link href="/reset-password" className="btn btn-line btn-sm">Change password</Link></PageHead>
      <ActionForm action={saveSettings} className="box grid gap-4 sm:grid-cols-2">
        <h2 className="font-medium sm:col-span-2">Account</h2>
        <label><span className="label">Your name</span><input name="full_name" defaultValue={c.profile?.full_name ?? ""} maxLength={120} className="field" /></label>
        <label><span className="label">Email</span><input value={c.user.email} disabled className="field bg-mist" readOnly /></label>
        <h2 className="mt-3 font-medium sm:col-span-2">Workspace and controls {ro && <span className="text-sm text-muted">(admins only)</span>}</h2>
        <label><span className="label">Workspace name</span><input name="name" defaultValue={c.org.name} disabled={ro} required className="field" /></label>
        <label><span className="label">Base currency</span><select name="base_currency" defaultValue={c.org.base_currency} disabled={ro} className="field">{currencies.map(x => <option key={x}>{x}</option>)}</select></label>
        <label><span className="label">Country code</span><input name="country" defaultValue={c.org.country} disabled={ro} maxLength={2} className="field" /></label>
        <label><span className="label">Require two approvals from amount</span><input name="dual_approval_over" type="number" min="0" step="0.01" defaultValue={c.org.dual_approval_over} disabled={ro} className="field" /></label>
        <label><span className="label">PO matching tolerance (%)</span><input name="po_tolerance_pct" type="number" min="0" max="25" step="0.1" defaultValue={c.org.po_tolerance_pct} disabled={ro} className="field" /></label>
        <button className="btn btn-sun sm:col-span-2">Save settings</button>
      </ActionForm>
    </>
  );
}

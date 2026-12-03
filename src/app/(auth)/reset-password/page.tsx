import { updatePassword } from "@/app/actions/auth";
import { AuthForm } from "@/components/app/AuthForm";

export const metadata = { title: "New password" };
export default function Reset() {
  return <><h1 className="h-mid mb-6">Choose a new password</h1><AuthForm action={updatePassword} submit="Update password" fields={[{ name: "password", label: "New password", type: "password", auto: "new-password" }, { name: "confirm", label: "Repeat password", type: "password", auto: "new-password" }]} /></>;
}

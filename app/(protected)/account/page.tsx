import type { Metadata } from "next";
import { requireAccess } from "@/lib/access";
import { ChangePasswordForm } from "./change-password-form";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await requireAccess();

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-xl font-semibold">Account</h1>
        <p className="text-sm break-words text-muted-foreground">
          Signed in as {user.email}
        </p>
      </div>
      <section className="grid gap-4">
        <h2 className="font-medium">Change password</h2>
        <ChangePasswordForm />
      </section>
    </div>
  );
}

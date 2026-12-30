import type { Metadata } from "next";
import { SignOutButton } from "@/components/sign-out-button";

export const metadata: Metadata = { title: "Access denied" };

export default function AccessDeniedPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col items-start justify-center gap-4 p-4">
      <h1 className="text-lg font-medium">
        Your account no longer has access
      </h1>
      <p className="text-sm text-muted-foreground">
        If you think this is a mistake, contact a Kanopy team member.
      </p>
      <SignOutButton />
    </main>
  );
}

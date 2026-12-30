"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changePassword } from "./actions";

export function ChangePasswordForm() {
  const [result, formAction, isPending] = useActionState(changePassword, null);

  return (
    <form action={formAction} className="grid max-w-sm gap-4">
      <div className="grid gap-2">
        <Label htmlFor="currentPassword">Current password</Label>
        <Input
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="newPassword">New password</Label>
        <Input
          id="newPassword"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          aria-describedby="newPasswordHint"
          required
        />
        <p id="newPasswordHint" className="text-sm text-muted-foreground">
          8 to 128 characters
        </p>
      </div>
      <p
        role="status"
        className={
          result?.ok
            ? "text-sm empty:hidden"
            : "text-sm text-destructive empty:hidden"
        }
      >
        {result?.message}
      </p>
      <Button type="submit" disabled={isPending} className="justify-self-start">
        {isPending ? "Changing…" : "Change password"}
      </Button>
    </form>
  );
}

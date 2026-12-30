"use client";

import { type SubmitEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { signInErrorMessage } from "@/lib/login";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setIsPending(true);

    const status = await signIn(
      String(form.get("email")),
      String(form.get("password")),
    );
    if (status === 200) {
      // A full page load, so nothing cached before sign-in is reused.
      window.location.assign(nextPath);
      return;
    }
    setError(signInErrorMessage(status));
    setIsPending(false);
  }

  return (
    // "post" keeps the password out of the URL if JavaScript has not loaded.
    <form method="post" onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      <p role="alert" className="text-sm text-destructive empty:hidden">
        {error}
      </p>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}

/** Resolves to the HTTP status, or 0 if the request did not get through. */
async function signIn(email: string, password: string): Promise<number> {
  try {
    const { error } = await authClient.signIn.email({ email, password });
    return error ? error.status : 200;
  } catch {
    return 0;
  }
}

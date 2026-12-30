"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const [hasFailed, setHasFailed] = useState(false);

  async function handleClick() {
    setHasFailed(false);
    try {
      const { error } = await authClient.signOut();
      if (error) throw error;
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full page load drops signed-in pages from memory
      window.location.assign("/login");
    } catch {
      setHasFailed(true);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <p role="alert" className="text-sm text-destructive empty:hidden">
        {hasFailed ? "Sign out failed. Try again." : ""}
      </p>
      <Button variant="outline" onClick={handleClick}>
        Sign out
      </Button>
    </div>
  );
}

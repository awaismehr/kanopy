"use server";

import { isAPIError } from "better-auth/api";
import { headers } from "next/headers";
import { requireAccess } from "@/lib/access";
import { getAuth } from "@/lib/auth";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/lib/create-auth";
import { describeError } from "@/lib/safe-error";

type Result = { ok: boolean; message: string };

export async function changePassword(
  _previous: Result | null,
  form: FormData,
): Promise<Result> {
  await requireAccess();

  const currentPassword = String(form.get("currentPassword") ?? "");
  const newPassword = String(form.get("newPassword") ?? "");
  if (
    newPassword.length < MIN_PASSWORD_LENGTH ||
    newPassword.length > MAX_PASSWORD_LENGTH
  ) {
    return {
      ok: false,
      message: `New password must be ${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters`,
    };
  }

  try {
    await getAuth().api.changePassword({
      body: { currentPassword, newPassword, revokeOtherSessions: true },
      headers: await headers(),
    });
  } catch (error) {
    if (isAPIError(error) && error.body?.code === "INVALID_PASSWORD") {
      return { ok: false, message: "Current password is incorrect" };
    }
    // A new error, because Next.js would log the original with its password hash.
    throw new Error(`Password change failed: ${describeError(error)}`);
  }
  return {
    ok: true,
    message: "Password changed. Other sessions were signed out.",
  };
}

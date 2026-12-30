import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { isAllowedEmail, parseAllowedEmails } from "./allowlist";
import { getAuth } from "./auth";

type Access = "allowed" | "unauthenticated" | "denied";

export function evaluateAccess(
  session: { user: { email: string } } | null,
  allowedEmails: readonly string[],
): Access {
  if (!session) return "unauthenticated";
  return isAllowedEmail(session.user.email, allowedEmails)
    ? "allowed"
    : "denied";
}

/**
 * Call this in every protected page, Server Action and data function. Cached
 * per request, so calling it more than once costs one session lookup.
 */
export const requireAccess = cache(async () => {
  const session = await getAuth().api.getSession({ headers: await headers() });
  const access = evaluateAccess(
    session,
    parseAllowedEmails(process.env.ALLOWED_EMAILS),
  );

  if (!session || access === "unauthenticated") redirect("/login");
  if (access === "denied") redirect("/access-denied");
  return session.user;
});

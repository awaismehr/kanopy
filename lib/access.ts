import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { isAllowedEmail, parseAllowedEmails } from "./allowlist";
import { getAuth } from "./auth";
import { describeError } from "./safe-error";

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

async function getSession() {
  // cookies(), not headers(): after a Server Action replaces the session, only
  // cookies() has the new one while the page re-renders.
  const cookie = (await cookies()).toString();
  try {
    return await getAuth().api.getSession({ headers: new Headers({ cookie }) });
  } catch (error) {
    // A new error, because Next.js would log the original with its token.
    throw new Error(`Session lookup failed: ${describeError(error)}`);
  }
}

/**
 * Call this in every protected page, Server Action and data function. Cached
 * per request, so calling it more than once costs one session lookup.
 */
export const requireAccess = cache(async () => {
  const session = await getSession();
  const access = evaluateAccess(
    session,
    parseAllowedEmails(process.env.ALLOWED_EMAILS),
  );

  if (!session || access === "unauthenticated") redirect("/login");
  if (access === "denied") redirect("/access-denied");
  return session.user;
});

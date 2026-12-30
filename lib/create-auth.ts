import { betterAuth, type BetterAuthOptions } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { isAllowedEmail, parseAllowedEmails } from "./allowlist";
import { describeError } from "./safe-error";

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;

function isSignInAllowed(body: Record<string, unknown> | undefined): boolean {
  const { email, password, ...otherFields } = body ?? {};
  return (
    typeof email === "string" &&
    email === email.trim() &&
    typeof password === "string" &&
    password.length <= MAX_PASSWORD_LENGTH &&
    Object.keys(otherFields).length === 0 &&
    isAllowedEmail(email, parseAllowedEmails(process.env.ALLOWED_EMAILS))
  );
}

/**
 * Refuses unlisted emails exactly as a wrong password is refused. Malformed
 * requests get the same answer, because Better Auth's own validation errors
 * would only appear for listed emails and so reveal who is listed.
 */
const checkSignIn = createAuthMiddleware(async (ctx) => {
  if (ctx.path !== "/sign-in/email" || isSignInAllowed(ctx.body)) return;
  // Hash as Better Auth does for unknown users, so timing stays similar.
  await ctx.context.password.hash(String(ctx.body?.password));
  throw new APIError("UNAUTHORIZED", {
    message: "Invalid email or password",
    code: "INVALID_EMAIL_OR_PASSWORD",
  });
});

/** Takes its database so that tests can use an in-memory one. */
export function createAuth(database: BetterAuthOptions["database"]) {
  return betterAuth({
    database,
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      maxPasswordLength: MAX_PASSWORD_LENGTH,
    },
    // Memory is not shared between serverless instances.
    rateLimit: { storage: "database" },
    advanced: {
      // Vercel sets this header itself, so clients cannot fake it.
      ipAddress: { ipAddressHeaders: ["x-vercel-forwarded-for"] },
    },
    hooks: { before: checkSignIn },
    logger: {
      log: (level, message, ...details: unknown[]) => {
        const errors = details.filter((detail) => detail instanceof Error);
        console[level](
          ["[Better Auth]", message, ...errors.map(describeError)].join(" "),
        );
      },
    },
    plugins: [
      // Only the seed script uses this, to create accounts while sign-up is off.
      admin(),
      // Sets cookies from Server Actions. Must be last.
      nextCookies(),
    ],
  });
}

import { hashPassword } from "better-auth/crypto";
import { and, eq } from "drizzle-orm";
import type { NeonDatabase } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

/**
 * Sets a new password and ends every session. Better Auth's own reset needs an
 * admin session, which a script does not have.
 */
export async function resetPassword(
  db: NeonDatabase<typeof schema>,
  email: string,
  password: string,
): Promise<boolean> {
  const { user, account, session } = schema;
  const hash = await hashPassword(password);

  return db.transaction(async (tx) => {
    const [found] = await tx
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, email));
    if (!found) return false;

    const updated = await tx
      .update(account)
      .set({ password: hash })
      .where(
        and(
          eq(account.userId, found.id),
          eq(account.providerId, "credential"),
        ),
      )
      .returning({ id: account.id });
    await tx.delete(session).where(eq(session.userId, found.id));
    return updated.length > 0;
  });
}

import { parseArgs } from "node:util";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { createAuth } from "@/lib/create-auth";
import { resetPassword } from "@/lib/db/reset-password";
import * as schema from "@/lib/db/schema";
import { requireEnv } from "@/lib/env";
import { describeError } from "@/lib/safe-error";
import { resetAccount, seedAccounts, validateSettings } from "@/lib/seed";

async function main() {
  const { values } = parseArgs({ options: { reset: { type: "string" } } });
  const settings = validateSettings(
    process.env.ALLOWED_EMAILS,
    process.env.SEED_PASSWORD,
  );

  // The WebSocket driver, because the HTTP one has no interactive transactions.
  const pool = new Pool({ connectionString: requireEnv("DATABASE_URL") });
  const db = drizzle(pool, { schema });
  try {
    if (values.reset !== undefined) {
      await resetAccount(
        {
          resetPassword: (email, password) =>
            resetPassword(db, email, password),
        },
        values.reset,
        settings,
      );
      console.log("Password reset and sessions ended.");
      return;
    }

    const auth = createAuth(
      drizzleAdapter(db, { provider: "pg", schema, transaction: true }),
    );
    const created = await seedAccounts(auth, settings.emails, settings.password);
    console.log(
      `Created ${created.length} of ${settings.emails.length} allowed accounts.`,
    );
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error(describeError(error));
  process.exitCode = 1;
});

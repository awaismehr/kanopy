import "server-only";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { drizzle } from "drizzle-orm/neon-http";
import { createAuth } from "./create-auth";
import * as schema from "./db/schema";
import { requireEnv } from "./env";

let auth: ReturnType<typeof createAuth> | undefined;

/** Created on first use, so a build does not need database settings. */
export function getAuth() {
  auth ??= createAuth(
    drizzleAdapter(drizzle(requireEnv("DATABASE_URL")), {
      provider: "pg",
      schema,
    }),
  );
  return auth;
}

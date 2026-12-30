import { memoryAdapter } from "better-auth/adapters/memory";
import { createAuth } from "@/lib/create-auth";

export const PASSWORD = "correct-password-1";

/** The real auth config on an in-memory database. */
export function createTestAuth() {
  const db: Record<string, Record<string, unknown>[]> = {
    user: [],
    session: [],
    account: [],
    verification: [],
    rateLimit: [],
  };
  const auth = createAuth(memoryAdapter(db));

  return {
    auth,
    db,
    addUser: (email: string) =>
      auth.api.createUser({ body: { email, password: PASSWORD, name: email } }),
  };
}

export function authRequest(
  path: string,
  body: unknown,
  headers: Record<string, string> = {},
) {
  return new Request(`http://localhost:3000/api/auth${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "http://localhost:3000",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

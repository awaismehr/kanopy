import { expect, test, vi } from "vitest";

// Better Auth reads NODE_ENV when it loads, so this must run before imports.
vi.hoisted(() => {
  vi.stubEnv("NODE_ENV", "production");
});

const { getAuth } = vi.hoisted(() => ({ getAuth: vi.fn() }));
vi.mock("@/lib/auth", () => ({ getAuth }));

import { authRequest, createTestAuth, PASSWORD } from "@/test/auth";
import { POST } from "@/app/api/auth/[...all]/route";

test("AUTH-14 a fourth sign-in within 10 seconds is refused, per client IP", async () => {
  vi.stubEnv("ALLOWED_EMAILS", "listed@example.com");
  const { auth, db } = createTestAuth();
  getAuth.mockReturnValue(auth);

  const attempt = async (ip: string) => {
    const response = await POST(
      authRequest(
        "/sign-in/email",
        { email: "listed@example.com", password: PASSWORD },
        { "x-vercel-forwarded-for": ip },
      ),
    );
    return response.status;
  };

  expect(await attempt("203.0.113.1")).toBe(401);
  expect(await attempt("203.0.113.1")).toBe(401);
  expect(await attempt("203.0.113.1")).toBe(401);
  expect(await attempt("203.0.113.1")).toBe(429);
  expect(await attempt("203.0.113.2")).toBe(401);
  expect(db.rateLimit).toHaveLength(2);
});

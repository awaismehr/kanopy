import { inspect } from "node:util";
import { DrizzleQueryError } from "drizzle-orm";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { authRequest, createTestAuth, PASSWORD } from "@/test/auth";
import { evaluateAccess, requireAccess } from "@/lib/access";

const { getAuth, headers, cookies } = vi.hoisted(() => ({
  getAuth: vi.fn(),
  headers: vi.fn(),
  cookies: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ getAuth }));
vi.mock("next/headers", () => ({ headers, cookies }));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
}));

describe("AUTH-6 evaluateAccess", () => {
  const session = { user: { email: "Listed@Example.com" } };

  test("no session is unauthenticated", () => {
    expect(evaluateAccess(null, ["listed@example.com"])).toBe(
      "unauthenticated",
    );
  });

  test("a listed user is allowed", () => {
    expect(evaluateAccess(session, ["listed@example.com"])).toBe("allowed");
  });

  test("an unlisted user, or an empty allowlist, is denied", () => {
    expect(evaluateAccess(session, ["other@example.com"])).toBe("denied");
    expect(evaluateAccess(session, [])).toBe("denied");
  });
});

describe("requireAccess", () => {
  function sendCookie(cookie: string) {
    const request = new NextRequest("http://localhost", {
      headers: { cookie },
    });
    cookies.mockResolvedValue(request.cookies);
  }

  beforeEach(() => {
    vi.stubEnv("ALLOWED_EMAILS", "listed@example.com");
    headers.mockResolvedValue(new Headers());
    sendCookie("");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  async function signIn() {
    const { auth, addUser } = createTestAuth();
    getAuth.mockReturnValue(auth);
    await addUser("listed@example.com");
    const response = await auth.handler(
      authRequest("/sign-in/email", {
        email: "listed@example.com",
        password: PASSWORD,
      }),
    );
    sendCookie(response.headers.get("set-cookie")!.split(";")[0]);
  }

  test("AUTH-6 returns the signed-in, listed user", async () => {
    await signIn();
    expect(await requireAccess()).toMatchObject({
      email: "listed@example.com",
    });
  });

  test("AUTH-11 uses the cookie a Server Action has just replaced", async () => {
    await signIn();
    // Next.js keeps the old value in headers() while it re-renders the page.
    headers.mockResolvedValue(
      new Headers({ cookie: "better-auth.session_token=revoked" }),
    );
    await expect(requireAccess()).resolves.toBeDefined();
  });

  test("AUTH-6 sends a visitor with no session to /login", async () => {
    getAuth.mockReturnValue(createTestAuth().auth);
    await expect(requireAccess()).rejects.toThrow("redirect:/login");
  });

  test("AUTH-8 blocks an existing session once the email is removed", async () => {
    await signIn();
    await expect(requireAccess()).resolves.toBeDefined();
    vi.stubEnv("ALLOWED_EMAILS", "someone-else@example.com");
    await expect(requireAccess()).rejects.toThrow("redirect:/access-denied");
  });

  test("AUTH-6 throws, and grants nothing, when the session lookup fails", async () => {
    getAuth.mockReturnValue({
      api: { getSession: () => Promise.reject(new Error("database down")) },
    });
    await expect(requireAccess()).rejects.toThrow("database down");
  });

  test("a failed lookup throws an error that hides the session token", async () => {
    const cause = new DrizzleQueryError("select", ["secret-token"]);
    getAuth.mockReturnValue({
      api: {
        getSession: () => Promise.reject(new Error("failed", { cause })),
      },
    });
    const error: unknown = await requireAccess().catch((thrown) => thrown);
    expect(error).toBeInstanceOf(Error);
    // Next.js logs thrown errors in full, including their cause.
    expect(inspect(error, { depth: 10 })).not.toContain("secret-token");
  });
});

import { beforeEach, describe, expect, test, vi, afterEach } from "vitest";
import { authRequest, createTestAuth, PASSWORD } from "@/test/auth";
import { evaluateAccess, requireAccess } from "./access";

const { getAuth, headers } = vi.hoisted(() => ({
  getAuth: vi.fn(),
  headers: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ getAuth }));
vi.mock("next/headers", () => ({ headers }));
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
  beforeEach(() => {
    vi.stubEnv("ALLOWED_EMAILS", "listed@example.com");
    headers.mockResolvedValue(new Headers());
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
    const cookie = response.headers.get("set-cookie")!.split(";")[0];
    headers.mockResolvedValue(new Headers({ cookie }));
  }

  test("AUTH-6 returns the signed-in, listed user", async () => {
    await signIn();
    expect(await requireAccess()).toMatchObject({
      email: "listed@example.com",
    });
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
});
